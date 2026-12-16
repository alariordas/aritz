// ==========================================
// 1. PERSISTENCIA (LocalStorage)
// ==========================================
const STORAGE_KEYS = {
  USER: "user",
  PASSWORD: "password",
  BEST_SCORE: "bestScore",
  LAST_SCORE: "lastScore"
};

function getStoredCredentials() {
  return {
    user: localStorage.getItem(STORAGE_KEYS.USER),
    password: localStorage.getItem(STORAGE_KEYS.PASSWORD)
  };
}

function saveCredentials(user, password) {
  localStorage.setItem(STORAGE_KEYS.USER, user);
  localStorage.setItem(STORAGE_KEYS.PASSWORD, password);
}

function getScores() {
  return {
    bestScore: Number(localStorage.getItem(STORAGE_KEYS.BEST_SCORE)) || 0,
    lastScore: Number(localStorage.getItem(STORAGE_KEYS.LAST_SCORE)) || 0
  };
}

function saveGameScores(finalScore) {
  const bestScore = getScores().bestScore;
  const isNewRecord = finalScore > bestScore;
  let updatedBest = bestScore;
  if (isNewRecord) {
    updatedBest = finalScore;
  }

  localStorage.setItem(STORAGE_KEYS.LAST_SCORE, String(finalScore));
  localStorage.setItem(STORAGE_KEYS.BEST_SCORE, String(updatedBest));

  return { isNewRecord: isNewRecord, bestScore: updatedBest };
}

// ==========================================
// 2. UTILIDADES
// ==========================================
const SIGNAL_PREFIXES = ["AX", "VR", "KL", "NZ", "TM", "OR", "RX", "DF"];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateSignalCode() {
  const prefix = SIGNAL_PREFIXES[randomInt(0, SIGNAL_PREFIXES.length - 1)];
  const num = randomInt(10, 99);
  return `${prefix}-${num}`;
}

function showSection(sectionId) {
  const sections = ["authSection", "lobbySection", "gameSection", "gameOverSection"];
  for (let i = 0; i < sections.length; i++) {
    const id = sections[i];
    document.getElementById(id).classList.toggle("hidden", id !== sectionId);
  }
}

// ==========================================
// 3. REFERENCIAS DEL DOM Y ESTADO
// ==========================================
const dom = {
  userBadge: document.getElementById("userBadge"),
  currentUserLabel: document.getElementById("currentUserLabel"),
  logoutBtn: document.getElementById("logoutBtn"),

  authTitle: document.getElementById("authTitle"),
  authDescription: document.getElementById("authDescription"),
  authForm: document.getElementById("authForm"),
  usernameInput: document.getElementById("usernameInput"),
  passwordInput: document.getElementById("passwordInput"),
  usernameError: document.getElementById("usernameError"),
  passwordError: document.getElementById("passwordError"),
  authSubmitBtn: document.getElementById("authSubmitBtn"),

  lobbyBestScore: document.getElementById("lobbyBestScore"),
  lobbyLastScore: document.getElementById("lobbyLastScore"),
  startGameBtn: document.getElementById("startGameBtn"),

  scoreValue: document.getElementById("scoreValue"),
  livesValue: document.getElementById("livesValue"),
  hitsValue: document.getElementById("hitsValue"),
  missesValue: document.getElementById("missesValue"),
  hudBestScore: document.getElementById("hudBestScore"),
  radarArena: document.getElementById("radarArena"),
  commandForm: document.getElementById("commandForm"),
  signalInput: document.getElementById("signalInput"),

  recordBanner: document.getElementById("recordBanner"),
  finalScoreValue: document.getElementById("finalScoreValue"),
  finalBestScoreValue: document.getElementById("finalBestScoreValue"),
  finalSummaryCounts: document.getElementById("finalSummaryCounts"),
  restartGameBtn: document.getElementById("restartGameBtn"),
  backLobbyBtn: document.getElementById("backLobbyBtn")
};

let gameState = {
  active: false,
  score: 0,
  lives: 3,
  hits: 0,
  misses: 0,
  drainRate: 14, // % de carga por segundo
  spawnIntervalMs: 2200,
  signals: [], // { id, code, power, prioritized, el }
  nextSignalId: 1,
  spawnTimer: null,
  tickTimer: null,
  difficultyTimer: null
};

// ==========================================
// 4. SISTEMA DE ACCESO (REGISTRO / LOGIN)
// ==========================================
function initAuthScreen() {
  const user = getStoredCredentials().user;
  dom.usernameError.textContent = "";
  dom.passwordError.textContent = "";
  dom.authForm.reset();

  if (!user) {
    dom.authTitle.textContent = "Registro de operador";
    dom.authDescription.textContent =
      "No hay usuario registrado. Crea uno nuevo para guardar en LocalStorage.";
    dom.authSubmitBtn.textContent = "Registrar usuario";
  } else {
    dom.authTitle.textContent = "Inicio de sesión";
    dom.authDescription.textContent =
      "Introduce tus credenciales guardadas para acceder al radar.";
    dom.authSubmitBtn.textContent = "Entrar";
  }

  dom.userBadge.classList.add("hidden");
  showSection("authSection");
}

function validateAuthInputs() {
  dom.usernameError.textContent = "";
  dom.passwordError.textContent = "";

  if (!dom.usernameInput.checkValidity()) {
    dom.usernameError.textContent =
      dom.usernameInput.validationMessage || "Usuario no válido.";
    return false;
  }

  if (!dom.passwordInput.checkValidity()) {
    dom.passwordError.textContent =
      dom.passwordInput.validationMessage || "Contraseña no válida.";
    return false;
  }

  return true;
}

function handleAuthSubmit(event) {
  event.preventDefault();
  if (!validateAuthInputs()) return;

  const enteredUser = dom.usernameInput.value.trim();
  const enteredPass = dom.passwordInput.value;
  const stored = getStoredCredentials();

  if (!stored.user) {
    saveCredentials(enteredUser, enteredPass);
    enterLobby(enteredUser);
    return;
  }

  if (enteredUser === stored.user && enteredPass === stored.password) {
    enterLobby(enteredUser);
  } else {
    dom.passwordError.textContent = "Usuario o contraseña incorrectos.";
    dom.passwordInput.setCustomValidity("Credenciales inválidas");
    dom.passwordInput.reportValidity();
    dom.passwordInput.setCustomValidity("");
  }
}

function enterLobby(username) {
  const scores = getScores();
  const bestScore = scores.bestScore;
  const lastScore = scores.lastScore;
  dom.currentUserLabel.textContent = `Operador: ${username}`;
  dom.userBadge.classList.remove("hidden");
  dom.lobbyBestScore.textContent = bestScore;
  dom.lobbyLastScore.textContent = lastScore;
  showSection("lobbySection");
}

// ==========================================
// 5. MOTOR DEL JUEGO
// ==========================================
function clearGameTimers() {
  clearInterval(gameState.spawnTimer);
  clearInterval(gameState.tickTimer);
  clearInterval(gameState.difficultyTimer);
  gameState.spawnTimer = null;
  gameState.tickTimer = null;
  gameState.difficultyTimer = null;
}

function resetRadarArena() {
  while (dom.radarArena.firstChild) {
    dom.radarArena.removeChild(dom.radarArena.firstChild);
  }
  gameState.signals = [];
}

function updateHud() {
  const { bestScore } = getScores();
  dom.scoreValue.textContent = gameState.score;
  dom.livesValue.textContent = gameState.lives;
  dom.hitsValue.textContent = gameState.hits;
  dom.missesValue.textContent = gameState.misses;
  dom.hudBestScore.textContent = Math.max(bestScore, gameState.score);
}

function spawnSignal() {
  if (!gameState.active) return;

  const code = generateSignalCode();
  const signalEl = document.createElement("div");
  signalEl.className = "signal";

  const metaEl = document.createElement("div");
  metaEl.className = "signal-meta";

  const labelEl = document.createElement("span");
  labelEl.textContent = "SEÑAL";
  metaEl.appendChild(labelEl);

  const prioEl = document.createElement("span");
  prioEl.className = "prio-tag";
  metaEl.appendChild(prioEl);
  signalEl.appendChild(metaEl);

  const codeEl = document.createElement("span");
  codeEl.className = "signal-code";
  codeEl.textContent = code;
  signalEl.appendChild(codeEl);

  const trackEl = document.createElement("div");
  trackEl.className = "power-track";

  const fillEl = document.createElement("div");
  fillEl.className = "power-fill";
  trackEl.appendChild(fillEl);
  signalEl.appendChild(trackEl);

  dom.radarArena.appendChild(signalEl);

  const arenaRect = dom.radarArena.getBoundingClientRect();
  const signalWidth = signalEl.offsetWidth || 115;
  const signalHeight = signalEl.offsetHeight || 68;
  const maxX = Math.max(8, arenaRect.width - signalWidth - 8);
  const maxY = Math.max(8, arenaRect.height - signalHeight - 8);

  const x = randomInt(8, Math.floor(maxX));
  const y = randomInt(8, Math.floor(maxY));
  signalEl.style.left = `${x}px`;
  signalEl.style.top = `${y}px`;

  const signalObj = {
    id: gameState.nextSignalId++,
    code,
    power: 100,
    prioritized: false,
    el: signalEl
  };

  // Clic para priorizar (+2 puntos extra al capturarla)
  signalEl.addEventListener("click", () => {
    signalObj.prioritized = true;
    signalEl.classList.add("prioritized");
    signalEl.querySelector(".prio-tag").textContent = "+2 PTS";
    dom.signalInput.value = signalObj.code;
    dom.signalInput.focus();
  });

  gameState.signals.push(signalObj);
}

function removeSignal(signalId) {
  const idx = gameState.signals.findIndex((s) => s.id === signalId);
  if (idx === -1) return;
  gameState.signals[idx].el.remove();
  gameState.signals.splice(idx, 1);
}

function tickSignals() {
  if (!gameState.active) return;

  const deltaSeconds = 0.1; // tick cada 100 ms
  const expired = [];

  gameState.signals.forEach((signal) => {
    signal.power -= gameState.drainRate * deltaSeconds;
    const clamped = Math.max(0, signal.power);
    const fillEl = signal.el.querySelector(".power-fill");
    fillEl.style.width = `${clamped}%`;

    if (clamped < 30) {
      fillEl.style.backgroundColor = "#f43f5e";
    } else if (clamped < 60) {
      fillEl.style.backgroundColor = "#f59e0b";
    } else {
      fillEl.style.backgroundColor = "#10b981";
    }

    if (signal.power <= 0) {
      expired.push(signal);
    }
  });

  if (expired.length > 0) {
    expired.forEach((signal) => {
      removeSignal(signal.id);
      gameState.misses += 1;
      gameState.lives -= 1;
    });
    updateHud();

    if (gameState.lives <= 0) {
      finishGame();
    }
  }
}

function increaseDifficulty() {
  if (!gameState.active) return;

  gameState.drainRate = Math.min(42, gameState.drainRate + 2.5);
  if (gameState.spawnIntervalMs > 950) {
    gameState.spawnIntervalMs -= 150;
    clearInterval(gameState.spawnTimer);
    gameState.spawnTimer = setInterval(spawnSignal, gameState.spawnIntervalMs);
  }
}

function handleCommandSubmit(event) {
  event.preventDefault();
  if (!gameState.active) return;

  const query = dom.signalInput.value.trim().toUpperCase();
  dom.signalInput.value = "";
  if (!query) return;

  let encontrada = false;
  for (let i = 0; i < gameState.signals.length; i++) {
    if (gameState.signals[i].code === query) {
      const senal = gameState.signals[i];
      let puntos = 1;
      if (senal.prioritized) {
        puntos = 3;
      }
      removeSignal(senal.id);
      gameState.score += puntos;
      gameState.hits += 1;
      updateHud();
      encontrada = true;
      break;
    }
  }

  if (!encontrada) {
    dom.signalInput.setCustomValidity("No hay ninguna señal con ese código");
    dom.signalInput.reportValidity();
    dom.signalInput.setCustomValidity("");
  }
}

function startGame() {
  clearGameTimers();
  resetRadarArena();

  gameState = {
    active: true,
    score: 0,
    lives: 3,
    hits: 0,
    misses: 0,
    drainRate: 14,
    spawnIntervalMs: 2200,
    signals: [],
    nextSignalId: gameState.nextSignalId,
    spawnTimer: null,
    tickTimer: null,
    difficultyTimer: null
  };

  updateHud();
  showSection("gameSection");
  dom.signalInput.value = "";
  dom.signalInput.focus();

  spawnSignal();
  gameState.spawnTimer = setInterval(spawnSignal, gameState.spawnIntervalMs);
  gameState.tickTimer = setInterval(tickSignals, 100);
  gameState.difficultyTimer = setInterval(increaseDifficulty, 7000);
}

function finishGame() {
  gameState.active = false;
  clearGameTimers();

  const { isNewRecord, bestScore } = saveGameScores(gameState.score);

  dom.recordBanner.classList.toggle("hidden", !isNewRecord);
  dom.finalScoreValue.textContent = gameState.score;
  dom.finalBestScoreValue.textContent = bestScore;
  dom.finalSummaryCounts.textContent = `${gameState.hits} / ${gameState.misses}`;

  showSection("gameOverSection");
}

// ==========================================
// 6. EVENTOS INICIALES
// ==========================================
dom.authForm.addEventListener("submit", handleAuthSubmit);
dom.startGameBtn.addEventListener("click", startGame);
dom.commandForm.addEventListener("submit", handleCommandSubmit);
dom.restartGameBtn.addEventListener("click", startGame);

dom.backLobbyBtn.addEventListener("click", () => {
  const { user } = getStoredCredentials();
  if (user) {
    enterLobby(user);
  } else {
    initAuthScreen();
  }
});

dom.logoutBtn.addEventListener("click", () => {
  gameState.active = false;
  clearGameTimers();
  resetRadarArena();
  initAuthScreen();
});

initAuthScreen();
