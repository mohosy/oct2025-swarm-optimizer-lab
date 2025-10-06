const canvas = document.getElementById("plot");
const ctx = canvas.getContext("2d");

const ui = {
  swarmSize: document.getElementById("swarmSize"),
  inertia: document.getElementById("inertia"),
  learn: document.getElementById("learn"),
  swarmSizeValue: document.getElementById("swarmSizeValue"),
  inertiaValue: document.getElementById("inertiaValue"),
  learnValue: document.getElementById("learnValue"),
  status: document.getElementById("status"),
};

const bounds = { xMin: -8, xMax: 8, yMin: -8, yMax: 8 };
const state = { particles: [], globalBest: null, running: true, iter: 0 };

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function cost(x, y) {
  return (
    Math.sin(x * 1.6) * 1.2 +
    Math.cos(y * 1.4) * 1.3 +
    0.12 * (x * x + y * y) +
    Math.sin((x + y) * 2.2) * 0.4
  );
}

function toCanvas(x, y) {
  const tx = (x - bounds.xMin) / (bounds.xMax - bounds.xMin);
  const ty = (y - bounds.yMin) / (bounds.yMax - bounds.yMin);
  return { x: tx * canvas.width, y: (1 - ty) * canvas.height };
}

function reset() {
  const size = Number(ui.swarmSize.value);
  state.iter = 0;
  state.globalBest = null;
  state.particles = Array.from({ length: size }, () => {
    const x = rand(bounds.xMin, bounds.xMax);
    const y = rand(bounds.yMin, bounds.yMax);
    const c = cost(x, y);
    const p = {
      x,
      y,
      vx: rand(-0.2, 0.2),
      vy: rand(-0.2, 0.2),
      bestX: x,
      bestY: y,
      bestCost: c,
    };

    if (!state.globalBest || c < state.globalBest.cost) {
      state.globalBest = { x, y, cost: c };
    }
    return p;
  });
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function step() {
  const inertia = Number(ui.inertia.value) / 100;
  const learn = Number(ui.learn.value) / 100;

  for (const p of state.particles) {
    const rp = Math.random();
    const rg = Math.random();

    p.vx =
      inertia * p.vx +
      learn * rp * (p.bestX - p.x) +
      (learn + 0.25) * rg * (state.globalBest.x - p.x);
    p.vy =
      inertia * p.vy +
      learn * rp * (p.bestY - p.y) +
      (learn + 0.25) * rg * (state.globalBest.y - p.y);

    p.x = clamp(p.x + p.vx, bounds.xMin, bounds.xMax);
    p.y = clamp(p.y + p.vy, bounds.yMin, bounds.yMax);

    const c = cost(p.x, p.y);
    if (c < p.bestCost) {
      p.bestCost = c;
      p.bestX = p.x;
      p.bestY = p.y;
    }

    if (c < state.globalBest.cost) {
      state.globalBest = { x: p.x, y: p.y, cost: c };
    }
  }

  state.iter += 1;
}

function drawSurface() {
  const res = 90;
  const w = canvas.width / res;
  const h = canvas.height / res;

  for (let gy = 0; gy < res; gy++) {
    for (let gx = 0; gx < res; gx++) {
      const x = bounds.xMin + (gx / (res - 1)) * (bounds.xMax - bounds.xMin);
      const y = bounds.yMin + (gy / (res - 1)) * (bounds.yMax - bounds.yMin);
      const c = cost(x, y);
      const n = (c + 3.2) / 8.0;
      const hue = 220 - n * 130;
      const light = 22 + n * 34;
      ctx.fillStyle = `hsl(${hue}, 70%, ${light}%)`;
      ctx.fillRect(gx * w, gy * h, w + 1, h + 1);
    }
  }
}

function drawParticles() {
  for (const p of state.particles) {
    const cur = toCanvas(p.x, p.y);
    ctx.beginPath();
    ctx.arc(cur.x, cur.y, 3.1, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 230, 160, 0.85)";
    ctx.fill();
  }

  if (state.globalBest) {
    const gb = toCanvas(state.globalBest.x, state.globalBest.y);
    ctx.beginPath();
    ctx.arc(gb.x, gb.y, 7, 0, Math.PI * 2);
    ctx.strokeStyle = "#79f7b3";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function render() {
  drawSurface();
  drawParticles();
  if (state.globalBest) {
    ui.status.textContent = `iter=${state.iter} | best=(${state.globalBest.x.toFixed(3)}, ${state.globalBest.y.toFixed(3)}) | cost=${state.globalBest.cost.toFixed(4)}`;
  }
}

function animate() {
  if (state.running) step();
  render();
  requestAnimationFrame(animate);
}

document.getElementById("reset").addEventListener("click", reset);
document.getElementById("step").addEventListener("click", () => {
  step();
  render();
});
document.getElementById("toggle").addEventListener("click", (e) => {
  state.running = !state.running;
  e.target.textContent = state.running ? "Pause" : "Resume";
});

ui.swarmSize.addEventListener("input", () => {
  ui.swarmSizeValue.textContent = ui.swarmSize.value;
});
ui.inertia.addEventListener("input", () => {
  ui.inertiaValue.textContent = (Number(ui.inertia.value) / 100).toFixed(2);
});
ui.learn.addEventListener("input", () => {
  ui.learnValue.textContent = (Number(ui.learn.value) / 100).toFixed(2);
});

ui.swarmSizeValue.textContent = ui.swarmSize.value;
ui.inertiaValue.textContent = (Number(ui.inertia.value) / 100).toFixed(2);
ui.learnValue.textContent = (Number(ui.learn.value) / 100).toFixed(2);
reset();
animate();
