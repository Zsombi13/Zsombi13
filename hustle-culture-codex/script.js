const canvas = document.getElementById("signalCanvas");
const ctx = canvas.getContext("2d");
const liveIndex = document.getElementById("liveIndex");

let width = 0;
let height = 0;
let dots = [];
let tick = 0;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  width = Math.max(1, Math.floor(rect.width));
  height = Math.max(1, Math.floor(rect.height));
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = width < 700 ? 34 : 58;
  dots = Array.from({ length: count }, (_, index) => ({
    x: (index * 97) % width,
    y: (index * 53) % height,
    vx: 0.16 + ((index % 7) * 0.018),
    vy: 0.05 + ((index % 5) * 0.012),
    r: 1.1 + (index % 4) * 0.35
  }));
}

function drawGrid() {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#12110f";
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalAlpha = 0.24;
  ctx.strokeStyle = "#c8a45d";
  ctx.lineWidth = 1;
  const grid = width < 700 ? 52 : 74;
  const offset = (tick * 0.18) % grid;

  for (let x = -grid; x < width + grid; x += grid) {
    ctx.beginPath();
    ctx.moveTo(x + offset, 0);
    ctx.lineTo(x - 120 + offset, height);
    ctx.stroke();
  }

  ctx.strokeStyle = "#6ca59a";
  for (let y = -grid; y < height + grid; y += grid) {
    ctx.beginPath();
    ctx.moveTo(0, y + offset * 0.4);
    ctx.lineTo(width, y - 90 + offset * 0.4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDots() {
  for (let i = 0; i < dots.length; i += 1) {
    const a = dots[i];
    a.x += a.vx;
    a.y += Math.sin((tick + i * 9) * 0.012) * a.vy;
    if (a.x > width + 20) a.x = -20;
    if (a.y > height + 20) a.y = -20;
    if (a.y < -20) a.y = height + 20;

    for (let j = i + 1; j < dots.length; j += 1) {
      const b = dots[j];
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 160) {
        ctx.globalAlpha = (1 - distance / 160) * 0.26;
        ctx.strokeStyle = i % 2 ? "#c8a45d" : "#6ca59a";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 0.72;
    ctx.fillStyle = i % 3 === 0 ? "#c8a45d" : "#eee7d8";
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function animate() {
  tick += 1;
  drawGrid();
  drawDots();
  if (liveIndex && tick % 18 === 0) {
    const value = 84 + Math.sin(tick * 0.024) * 4.8 + Math.cos(tick * 0.019) * 1.9;
    liveIndex.textContent = value.toFixed(1);
  }
  requestAnimationFrame(animate);
}

const inputs = {
  deepWork: document.getElementById("deepWork"),
  market: document.getElementById("market"),
  training: document.getElementById("training"),
  recovery: document.getElementById("recovery")
};

const scoreValue = document.getElementById("scoreValue");
const scoreLabel = document.getElementById("scoreLabel");
const nextMove = document.getElementById("nextMove");

function updateScore() {
  const deep = Number(inputs.deepWork.value);
  const market = Number(inputs.market.value);
  const training = Number(inputs.training.value);
  const recovery = Number(inputs.recovery.value);

  const deepScore = Math.min(32, deep * 7.3);
  const marketScore = Math.min(24, market * 1.45);
  const trainingScore = training * 1.9;
  const recoveryScore = recovery * 2.7;
  const burnoutPenalty = deep > 5 && recovery < 5 ? 8 : 0;
  const total = Math.round(deepScore + marketScore + trainingScore + recoveryScore - burnoutPenalty);
  const clamped = Math.max(0, Math.min(100, total));

  scoreValue.textContent = String(clamped);

  if (clamped >= 86) {
    scoreLabel.textContent = "Compounding day";
    nextMove.textContent = "Turn the best output into one public proof asset.";
  } else if (clamped >= 70) {
    scoreLabel.textContent = "Repeatable momentum";
    nextMove.textContent = "Ship one public proof asset before noon.";
  } else if (clamped >= 52) {
    scoreLabel.textContent = "Useful pressure";
    nextMove.textContent = "Remove one distraction and protect a clean work block.";
  } else {
    scoreLabel.textContent = "Reset required";
    nextMove.textContent = "Recover first, then choose one small promise to keep.";
  }
}

window.addEventListener("resize", resizeCanvas, { passive: true });
Object.values(inputs).forEach((input) => input.addEventListener("input", updateScore));

resizeCanvas();
updateScore();
requestAnimationFrame(animate);
