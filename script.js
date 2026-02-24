const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("high-score");
const levelEl = document.getElementById("level");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("start-btn");
const pauseBtn = document.getElementById("pause-btn");
const restartBtn = document.getElementById("restart-btn");

const gridSize = 20;
const tileCount = canvas.width / gridSize;
const baseTickMs = 140;

let snake;
let direction;
let pendingDirection;
let food;
let score;
let gameOver;
let isRunning;
let isPaused;
let tickMs;
let loopHandle;

const highScoreKey = "snake-highscore";
let highScore = Number(localStorage.getItem(highScoreKey) || 0);
highScoreEl.textContent = highScore;

function randomTile() {
  return Math.floor(Math.random() * tileCount);
}

function currentLevel() {
  return 1 + Math.floor(score / 50);
}

function restartLoop() {
  clearInterval(loopHandle);
  loopHandle = setInterval(gameLoop, tickMs);
}

function spawnFood() {
  let nextFood;
  do {
    nextFood = { x: randomTile(), y: randomTile() };
  } while (snake.some((part) => part.x === nextFood.x && part.y === nextFood.y));
  food = nextFood;
}

function resetGame() {
  snake = [
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  pendingDirection = direction;
  score = 0;
  tickMs = baseTickMs;
  gameOver = false;
  isRunning = false;
  isPaused = false;
  scoreEl.textContent = "0";
  levelEl.textContent = "1";
  pauseBtn.textContent = "Pause";
  statusEl.textContent = "Klicke auf „Start“ oder drücke eine Richtungstaste.";
  spawnFood();
  restartLoop();
  draw();
}

function startGame() {
  if (gameOver) {
    resetGame();
  }
  isRunning = true;
  isPaused = false;
  pauseBtn.textContent = "Pause";
  statusEl.textContent = "";
}

function togglePause() {
  if (!isRunning || gameOver) {
    return;
  }
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? "Fortsetzen" : "Pause";
  statusEl.textContent = isPaused ? "Pausiert" : "";
}

function drawGrid() {
  ctx.strokeStyle = "rgba(148, 163, 184, 0.1)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i++) {
    const p = i * gridSize;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(canvas.width, p);
    ctx.stroke();
  }
}

function draw() {
  ctx.fillStyle = "#0b1223";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawGrid();

  ctx.fillStyle = "#ef4444";
  ctx.fillRect(food.x * gridSize, food.y * gridSize, gridSize, gridSize);

  snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? "#22c55e" : "#16a34a";
    ctx.fillRect(segment.x * gridSize, segment.y * gridSize, gridSize, gridSize);
  });
}

function endGame() {
  gameOver = true;
  isRunning = false;
  statusEl.textContent = "Game Over! Drücke Leertaste oder „Neu starten“.";
}

function updateDifficulty() {
  const nextLevel = currentLevel();
  levelEl.textContent = String(nextLevel);
  const nextTick = Math.max(70, baseTickMs - (nextLevel - 1) * 8);
  if (nextTick !== tickMs) {
    tickMs = nextTick;
    restartLoop();
  }
}

function update() {
  if (!isRunning || isPaused || gameOver) {
    return;
  }

  direction = pendingDirection;
  const head = snake[0];
  const nextHead = { x: head.x + direction.x, y: head.y + direction.y };

  const hitsWall =
    nextHead.x < 0 || nextHead.x >= tileCount || nextHead.y < 0 || nextHead.y >= tileCount;
  const hitsSelf = snake.some((part) => part.x === nextHead.x && part.y === nextHead.y);

  if (hitsWall || hitsSelf) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  if (nextHead.x === food.x && nextHead.y === food.y) {
    score += 10;
    scoreEl.textContent = String(score);
    updateDifficulty();
    spawnFood();

    if (score > highScore) {
      highScore = score;
      highScoreEl.textContent = String(highScore);
      localStorage.setItem(highScoreKey, String(highScore));
    }
  } else {
    snake.pop();
  }
}

function gameLoop() {
  update();
  draw();
}

function queueDirection(next) {
  const horizontal = direction.x !== 0;
  const vertical = direction.y !== 0;

  if ((next.x !== 0 && horizontal) || (next.y !== 0 && vertical)) {
    return;
  }

  pendingDirection = next;
  if (!isRunning && !gameOver) {
    startGame();
  }
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();

  if (key === " ") {
    event.preventDefault();
    if (gameOver) {
      resetGame();
      startGame();
    } else if (!isRunning) {
      startGame();
    }
    return;
  }

  if (key === "p") {
    togglePause();
    return;
  }

  const map = {
    arrowup: { x: 0, y: -1 },
    w: { x: 0, y: -1 },
    arrowdown: { x: 0, y: 1 },
    s: { x: 0, y: 1 },
    arrowleft: { x: -1, y: 0 },
    a: { x: -1, y: 0 },
    arrowright: { x: 1, y: 0 },
    d: { x: 1, y: 0 },
  };

  if (map[key]) {
    event.preventDefault();
    queueDirection(map[key]);
  }
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", togglePause);
restartBtn.addEventListener("click", () => {
  resetGame();
  startGame();
});

resetGame();
