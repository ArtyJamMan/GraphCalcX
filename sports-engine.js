
/* ==========================================
   GRAPHCALCX SPORTS ENGINE
   Expandable Sports Registry + Basketball
========================================== */

const GCXSportsEngine = (() => {
  const sports = new Map();
  const modules = new Map();

  // Register a sport or custom sport template
  function registerSport(definition) {
    if (!definition || !definition.id || !definition.name) {
      throw new Error("Every sport needs an ID and name.");
    }

    const id = String(definition.id).trim().toLowerCase();

    if (sports.has(id)) {
      throw new Error("This sport is already registered.");
    }

    const sport = {
      ...definition,
      id,
      kind: definition.kind || "built-in"
    };

    sports.set(id, sport);
    return sport;
  }

  // Find a registered sport
  function getSport(id) {
    if (!id) return null;
    return sports.get(String(id).trim().toLowerCase()) || null;
  }

  // List all registered sports
  function listSports() {
    return Array.from(sports.values());
  }

  // Register expandable game modules
  function registerModule(type, module) {
    if (!type || !module || !module.id) {
      throw new Error("Modules need a type and ID.");
    }

    if (!modules.has(type)) {
      modules.set(type, new Map());
    }

    const category = modules.get(type);

    if (category.has(module.id)) {
      throw new Error("This module is already registered.");
    }

    category.set(module.id, module);
    return module;
  }

  // List modules by category
  function listModules(type) {
    return Array.from(modules.get(type)?.values() || []);
  }

  // Create a game configuration
  function createGame(config) {
    if (!config || !config.sportId || !config.mode) {
      throw new Error("A sport and game mode are required.");
    }

    const sport = getSport(config.sportId);

    if (!sport) {
      throw new Error("Sport not found.");
    }

    if (!sport.gameModes || !sport.gameModes.includes(config.mode)) {
      throw new Error("This game mode is not supported.");
    }

    return {
      sportId: sport.id,
      sportName: sport.name,
      mode: config.mode,
      teams: config.teams || [],
      settings: config.settings || {},
      status: "ready",
      createdAt: Date.now()
    };
  }

  // Create a custom sport template
  function createCustomSport(config) {
    return registerSport({
      ...config,
      kind: "custom"
    });
  }

  // Build a playable game document for the website's game iframe
  function createPlayableDocument(config = {}) {
    const sportId = String(config.sportId || "basketball").toLowerCase();
    const sport = getSport(sportId);

    if (!sport) {
      throw new Error("The selected sport is not registered.");
    }

    if (sport.id !== "basketball") {
      throw new Error("Playable gameplay is currently available for Basketball.");
    }

    const mode = config.mode || "1v1";

    if (!sport.gameModes.includes(mode)) {
      throw new Error("This basketball game mode is not supported.");
    }

    const safeConfig = JSON.stringify({
      mode,
      playerName: String(config.playerName || "YOU").slice(0, 18),
      opponentName: String(config.opponentName || "CPU").slice(0, 18),
      duration: Math.max(30, Math.min(180, Number(config.duration) || 60))
    }).replace(/</g, "\\u003c");

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>GraphCalcX Basketball</title>
<style>
* { box-sizing: border-box; }
body {
  margin: 0;
  min-height: 100vh;
  background: #100d18;
  color: #fff;
  font-family: Arial, sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
}
.game {
  width: 100%;
  max-width: 960px;
  text-align: center;
}
h1 {
  margin: 0 0 8px;
  font-size: clamp(22px, 4vw, 32px);
}
.subtitle {
  color: #b9abc9;
  margin-bottom: 14px;
  font-size: 13px;
}
.scoreboard {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  background: #21182f;
  border: 1px solid #45345c;
  border-radius: 12px 12px 0 0;
  padding: 12px 18px;
}
.score {
  font-size: clamp(22px, 5vw, 34px);
  font-weight: 800;
}
.team {
  color: #cdbde0;
  font-size: 12px;
  font-weight: bold;
  letter-spacing: 1px;
}
.timer {
  font-size: 20px;
  font-weight: bold;
  color: #ffd36b;
}
.canvas-wrap {
  width: 100%;
  overflow: hidden;
  border: 2px solid #45345c;
  border-top: 0;
  background: #b96c36;
}
canvas {
  display: block;
  width: 100%;
  height: auto;
  touch-action: none;
}
.controls {
  background: #21182f;
  border: 1px solid #45345c;
  border-radius: 0 0 12px 12px;
  padding: 13px;
}
.instructions {
  color: #d2c5df;
  font-size: 13px;
  line-height: 1.7;
}
button {
  border: 0;
  border-radius: 8px;
  background: #8d50d8;
  color: white;
  padding: 11px 20px;
  font-weight: bold;
  cursor: pointer;
  margin: 8px 4px 0;
}
button:hover { background: #a66bea; }
#message {
  min-height: 22px;
  margin-top: 8px;
  color: #ffd36b;
  font-weight: bold;
  font-size: 14px;
}
.mobile-controls {
  display: none;
  justify-content: center;
  gap: 12px;
  margin-top: 10px;
}
.mobile-controls button {
  min-width: 54px;
  min-height: 48px;
  font-size: 19px;
  margin: 0;
  touch-action: none;
  user-select: none;
}
@media (pointer: coarse) {
  .mobile-controls { display: flex; }
}
</style>
</head>
<body>
<div class="game">
  <h1>🏀 GraphCalcX Basketball</h1>
  <div class="subtitle">1v1 COURT • BEAT THE DEFENDER • SCORE!</div>

  <div class="scoreboard">
    <div>
      <div class="team" id="playerLabel">YOU</div>
      <div class="score" id="playerScore">0</div>
    </div>
    <div>
      <div class="team">TIME</div>
      <div class="timer" id="clock">1:00</div>
    </div>
    <div>
      <div class="team" id="opponentLabel">CPU</div>
      <div class="score" id="opponentScore">0</div>
    </div>
  </div>

  <div class="canvas-wrap">
    <canvas id="court" width="900" height="600"></canvas>
  </div>

  <div class="controls">
    <div class="instructions">
      Move: <b>W A S D</b> or <b>Arrow Keys</b>
      &nbsp; • &nbsp; Shoot: <b>SPACE</b>
      <br>
      Get closer to the hoop for a better chance of scoring.
    </div>

    <div class="mobile-controls">
      <button data-key="ArrowLeft">◀</button>
      <button data-key="ArrowUp">▲</button>
      <button data-key="ArrowDown">▼</button>
      <button data-key="ArrowRight">▶</button>
      <button id="mobileShoot">SHOOT</button>
    </div>

    <button id="restart">RESTART GAME</button>
    <div id="message">Move around and press SPACE to shoot!</div>
  </div>
</div>

<script>
const GAME_CONFIG = ${safeConfig};

const canvas = document.getElementById("court");
const ctx = canvas.getContext("2d");

const playerScoreEl = document.getElementById("playerScore");
const opponentScoreEl = document.getElementById("opponentScore");
const clockEl = document.getElementById("clock");
const messageEl = document.getElementById("message");

document.getElementById("playerLabel").textContent = GAME_CONFIG.playerName;
document.getElementById("opponentLabel").textContent = GAME_CONFIG.opponentName;

const W = canvas.width;
const H = canvas.height;

const hoop = { x: 450, y: 78 };
const keys = {};

let playerScore = 0;
let opponentScore = 0;
let timeLeft = GAME_CONFIG.duration;
let lastTime = 0;
let gameOver = false;
let shotCooldown = 0;
let messageTimer = 0;

const player = {
  x: 450,
  y: 475,
  radius: 19,
  speed: 250
};

const opponent = {
  x: 450,
  y: 260,
  radius: 21,
  speed: 115
};

const ball = {
  x: player.x + 17,
  y: player.y + 8,
  radius: 9,
  vx: 0,
  vy: 0,
  flying: false,
  age: 0
};

function showMessage(text, seconds = 1.5) {
  messageEl.textContent = text;
  messageTimer = seconds;
}

function updateScore() {
  playerScoreEl.textContent = playerScore;
  opponentScoreEl.textContent = opponentScore;
}

function updateClock() {
  const seconds = Math.max(0, Math.ceil(timeLeft));
  const minutes = Math.floor(seconds / 60);
  const remaining = String(seconds % 60).padStart(2, "0");
  clockEl.textContent = minutes + ":" + remaining;
}

function resetPositions() {
  player.x = 450;
  player.y = 475;
  opponent.x = 450;
  opponent.y = 260;
  ball.flying = false;
  ball.age = 0;
  ball.vx = 0;
  ball.vy = 0;
  ball.x = player.x + 17;
  ball.y = player.y + 8;
}

function restartGame() {
  playerScore = 0;
  opponentScore = 0;
  timeLeft = GAME_CONFIG.duration;
  gameOver = false;
  shotCooldown = 0;
  updateScore();
  updateClock();
  resetPositions();
  showMessage("Game on! Get open and take your shot.", 2);
}

function shoot() {
  if (gameOver || ball.flying || shotCooldown > 0) return;

  const dx = hoop.x - player.x;
  const dy = hoop.y - player.y;
  const distance = Math.hypot(dx, dy);

  const accuracy = Math.max(0.35, 0.91 - distance / 1150);
  const defenderDistance = Math.hypot(
    player.x - opponent.x,
    player.y - opponent.y
  );

  const defensePenalty = defenderDistance < 75 ? 0.28 : 0;
  const chance = accuracy - defensePenalty;
  const scored = Math.random() < chance;

  const targetX = scored
    ? hoop.x + (Math.random() - 0.5) * 12
    : hoop.x + (Math.random() < 0.5 ? -1 : 1) * (45 + Math.random() * 75);

  const targetY = scored
    ? hoop.y + 2
    : hoop.y + 15 + Math.random() * 45;

  const duration = 0.85 + distance / 1000;

  ball.x = player.x;
  ball.y = player.y - 8;
  ball.vx = (targetX - ball.x) / duration;
  ball.vy = (targetY - ball.y) / duration;
  ball.flying = true;
  ball.age = 0;
  ball.scored = scored;
  ball.shotDuration = duration;
  ball.startX = ball.x;
  ball.startY = ball.y;

  shotCooldown = 0.5;
  showMessage("Shot is up!", 1);
}

function finishShot() {
  if (ball.scored) {
    const points = Math.hypot(player.x - hoop.x, player.y - hoop.y) > 255 ? 3 : 2;
    playerScore += points;
    showMessage("BUCKET! +" + points + " POINTS!", 2);
  } else {
    showMessage("Missed! Get the ball and try again.", 2);
  }

  updateScore();
  resetPositions();
}

function update(dt) {
  if (gameOver) return;

  timeLeft -= dt;

  if (timeLeft <= 0) {
    timeLeft = 0;
    gameOver = true;

    if (playerScore > opponentScore) {
      showMessage("YOU WIN! Great game!", 100);
    } else if (playerScore < opponentScore) {
      showMessage("CPU WINS! Run it back!", 100);
    } else {
      showMessage("IT'S A TIE! Nice game!", 100);
    }

    updateClock();
    return;
  }

  updateClock();

  if (shotCooldown > 0) shotCooldown -= dt;
  if (messageTimer > 0) {
    messageTimer -= dt;
    if (messageTimer <= 0) {
      messageEl.textContent = "Move around and press SPACE to shoot!";
    }
  }

  let dx = 0;
  let dy = 0;

  if (keys.ArrowLeft || keys.a) dx -= 1;
  if (keys.ArrowRight || keys.d) dx += 1;
  if (keys.ArrowUp || keys.w) dy -= 1;
  if (keys.ArrowDown || keys.s) dy += 1;

  const length = Math.hypot(dx, dy) || 1;
  player.x += (dx / length) * player.speed * dt;
  player.y += (dy / length) * player.speed * dt;

  player.x = Math.max(45, Math.min(W - 45, player.x));
  player.y = Math.max(150, Math.min(H - 45, player.y));

  // The defender follows the player and tries to contest shots.
  const ox = player.x - opponent.x;
  const oy = player.y - opponent.y;
  const od = Math.hypot(ox, oy) || 1;

  if (od > 55) {
    opponent.x += (ox / od) * opponent.speed * dt;
    opponent.y += (oy / od) * opponent.speed * dt;
  } else {
    opponent.x += Math.sin(performance.now() / 350) * 28 * dt;
  }

  opponent.x = Math.max(35, Math.min(W - 35, opponent.x));
  opponent.y = Math.max(125, Math.min(H - 35, opponent.y));

  if (ball.flying) {
    ball.age += dt;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    if (ball.age >= ball.shotDuration) {
      finishShot();
    }
  } else {
    ball.x = player.x + 17;
    ball.y = player.y + 8;
  }
}

function drawCourt() {
  ctx.fillStyle = "#bd753e";
  ctx.fillRect(0, 0, W, H);

  // Court floorboards
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,0.035)" : "rgba(50,20,10,0.035)";
    ctx.fillRect(0, i * 50, W, 50);
  }

  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, W - 36, H - 36);

  // Paint area
  ctx.fillStyle = "rgba(245,220,180,0.18)";
  ctx.fillRect(315, 18, 270, 180);

  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 4;
  ctx.strokeRect(315, 18, 270, 180);

  // Free throw circle
  ctx.beginPath();
  ctx.arc(450, 198, 75, 0, Math.PI * 2);
  ctx.stroke();

  // Three point arc
  ctx.beginPath();
  ctx.arc(450, 78, 285, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Center marking
  ctx.beginPath();
  ctx.arc(450, 420, 45, 0, Math.PI * 2);
  ctx.stroke();

  // Backboard and hoop
  ctx.fillStyle = "#f4f0e8";
  ctx.fillRect(390, 28, 120, 9);

  ctx.strokeStyle = "#e7e7e7";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(450, 78, 22, 0, Math.PI);
  ctx.stroke();

  ctx.strokeStyle = "#ff4b32";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(450, 78, 22, 0, Math.PI);
  ctx.stroke();

  // Net
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 1.5;
  for (let i = -16; i <= 16; i += 8) {
    ctx.beginPath();
    ctx.moveTo(450 + i, 80);
    ctx.lineTo(450 + i * 0.55, 112);
    ctx.stroke();
  }
}

function drawPlayer(x, y, color, label, isOpponent = false) {
  ctx.save();

  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.ellipse(x, y + 17, 23, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, 19, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 11px Arial";
  ctx.textAlign = "center";
  ctx.fillText(isOpponent ? "CPU" : "YOU", x, y + 4);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px Arial";
  ctx.fillText(label, x, y - 28);

  ctx.restore();
}

function drawBall() {
  ctx.save();

  ctx.fillStyle = "#ed7626";
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#51250e";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(ball.x - 8, ball.y);
  ctx.lineTo(ball.x + 8, ball.y);
  ctx.moveTo(ball.x, ball.y - 8);
  ctx.lineTo(ball.x, ball.y + 8);
  ctx.stroke();

  ctx.restore();
}

function render() {
  drawCourt();

  drawPlayer(opponent.x, opponent.y, "#d94c4c", GAME_CONFIG.opponentName, true);
  drawPlayer(player.x, player.y, "#397fe5", GAME_CONFIG.playerName);

  drawBall();

  if (gameOver) {
    ctx.fillStyle = "rgba(10,5,18,0.68)";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 46px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", W / 2, H / 2);
    ctx.font = "bold 24px Arial";
    ctx.fillText(playerScore + " - " + opponentScore, W / 2, H / 2 + 42);
  }
}

function loop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = Math.min((timestamp - lastTime) / 1000, 0.04);
  lastTime = timestamp;

  update(dt);
  render();

  requestAnimationFrame(loop);
}

window.addEventListener("keydown", event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keys[key] = true;

  if (event.code === "Space") {
    event.preventDefault();
    shoot();
  }
});

window.addEventListener("keyup", event => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keys[key] = false;
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach(key => keys[key] = false);
});

document.querySelectorAll("[data-key]").forEach(button => {
  const key = button.dataset.key;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys[key] = true;
  });

  ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
    button.addEventListener(type, () => keys[key] = false);
  });
});

document.getElementById("mobileShoot").addEventListener("click", shoot);
document.getElementById("restart").addEventListener("click", restartGame);

restartGame();
requestAnimationFrame(loop);
</script>
</body>
</html>`;
  }

  return {
    registerSport,
    getSport,
    listSports,
    registerModule,
    listModules,
    createGame,
    createCustomSport,
    createPlayableDocument
  };
})();

// Built-in sport: Basketball
GCXSportsEngine.registerSport({
  id: "basketball",
  name: "Basketball",
  category: "team sport",
  playersPerTeam: 5,
  gameModes: ["5v5", "3v3", "1v1"],
  rules: {
    scoring: {
      freeThrow: 1,
      insideThreePointLine: 2,
      outsideThreePointLine: 3
    },
    timed: true
  }
});

// Custom sport template: Dodgeball
GCXSportsEngine.createCustomSport({
  id: "dodgeball",
  name: "Dodgeball",
  category: "team sport",
  playersPerTeam: 6,
  gameModes: ["6v6", "3v3"],
  rules: {
    timed: true
  }
});

// Make the engine available to the website
window.GCXSportsEngine = GCXSportsEngine;
