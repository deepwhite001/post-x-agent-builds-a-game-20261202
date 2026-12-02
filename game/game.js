// Star Catcher — a tiny browser game built from one prompt:
//
//   "Build a tiny browser game: catch falling stars in a basket.
//    Arrow keys or mouse to move. 30 seconds, score points,
//    miss 3 stars and it's over."
//
// No dependencies, no network. Open game/index.html in a browser and play.
// The core (createState / step / draw) is pure logic so it can be driven
// headlessly too; the browser wiring at the bottom only runs in a browser.

const StarCatcher = (() => {
  // Logical playfield. The canvas scales to fit the window.
  const W = 720;
  const H = 1080;
  const BASKET_W = 150;
  const BASKET_H = 28;
  const BASKET_Y = H - 110;
  const BASKET_SPEED = 620; // px per second
  const GAME_SECONDS = 30;
  const MAX_MISSES = 3;
  const STAR_POINTS = 10;
  const SPAWN_EVERY = 0.65; // seconds between stars, shrinking as time runs

  function createState() {
    return {
      basketX: W / 2, // centre of the basket
      stars: [], // {x, y, vy, r, rot, spin}
      score: 0,
      misses: 0,
      timeLeft: GAME_SECONDS,
      over: false,
      won: false,
      spawnIn: 0.5,
      elapsed: 0,
      caught: 0,
    };
  }

  function spawnStar(state, rand) {
    const r = 16 + rand() * 10;
    state.stars.push({
      x: 40 + rand() * (W - 80),
      y: -30,
      vy: 240 + rand() * 120 + state.elapsed * 4,
      r,
      rot: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * 3,
    });
  }

  // input: { move: -1 | 0 | 1 } for keys, or { x: <playfield x> } for pointer.
  // rand: () => number in [0, 1). dt in seconds.
  function step(state, input, dt, rand) {
    if (state.over) return state;
    rand = rand || Math.random;
    state.elapsed += dt;
    state.timeLeft = Math.max(0, GAME_SECONDS - state.elapsed);

    // Move the basket.
    if (input && typeof input.x === "number") {
      const target = Math.max(BASKET_W / 2, Math.min(W - BASKET_W / 2, input.x));
      const maxStep = BASKET_SPEED * dt;
      state.basketX += Math.max(-maxStep, Math.min(maxStep, target - state.basketX));
    } else if (input && input.move) {
      state.basketX += input.move * BASKET_SPEED * dt;
      state.basketX = Math.max(BASKET_W / 2, Math.min(W - BASKET_W / 2, state.basketX));
    }

    // Spawn stars, a little faster as the clock runs down.
    state.spawnIn -= dt;
    if (state.spawnIn <= 0) {
      spawnStar(state, rand);
      state.spawnIn = Math.max(0.3, SPAWN_EVERY - state.elapsed * 0.008);
    }

    // Fall, spin, catch or miss.
    const kept = [];
    for (const s of state.stars) {
      s.y += s.vy * dt;
      s.rot += s.spin * dt;
      const inBasketRow = s.y + s.r >= BASKET_Y && s.y - s.r <= BASKET_Y + BASKET_H;
      const overBasket = Math.abs(s.x - state.basketX) <= BASKET_W / 2 + s.r * 0.5;
      if (inBasketRow && overBasket) {
        state.score += STAR_POINTS;
        state.caught += 1;
        continue;
      }
      if (s.y - s.r > H) {
        state.misses += 1;
        continue;
      }
      kept.push(s);
    }
    state.stars = kept;

    if (state.misses >= MAX_MISSES || state.timeLeft <= 0) {
      state.over = true;
      state.won = state.misses < MAX_MISSES;
    }
    return state;
  }

  function starPath(ctx, x, y, r, rot) {
    // A 4-point sparkle star.
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = rot + (i * Math.PI) / 4;
      const rad = i % 2 === 0 ? r : r * 0.38;
      const px = x + Math.cos(ang) * rad;
      const py = y + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  function draw(ctx, state) {
    // Night sky.
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0b0b1e");
    sky.addColorStop(0.6, "#141233");
    sky.addColorStop(1, "#241a4d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Faint background stars.
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    for (let i = 0; i < 40; i++) {
      const bx = (i * 173) % W;
      const by = (i * 311) % (H - 200);
      ctx.fillRect(bx, by, 2, 2);
    }

    // Falling stars.
    for (const s of state.stars) {
      ctx.save();
      ctx.shadowColor = "#ffd94a";
      ctx.shadowBlur = 18;
      ctx.fillStyle = "#ffd94a";
      starPath(ctx, s.x, s.y, s.r, s.rot);
      ctx.fill();
      ctx.restore();
    }

    // Basket.
    ctx.fillStyle = "#ff5d8f";
    ctx.beginPath();
    const bx0 = state.basketX - BASKET_W / 2;
    ctx.moveTo(bx0, BASKET_Y);
    ctx.lineTo(bx0 + BASKET_W, BASKET_Y);
    ctx.lineTo(bx0 + BASKET_W - 14, BASKET_Y + BASKET_H);
    ctx.lineTo(bx0 + 14, BASKET_Y + BASKET_H);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c22a5c";
    ctx.fillRect(bx0 + 8, BASKET_Y + 4, 8, BASKET_H - 8);
    ctx.fillRect(bx0 + BASKET_W / 2 - 4, BASKET_Y + 4, 8, BASKET_H - 8);
    ctx.fillRect(bx0 + BASKET_W - 16, BASKET_Y + 4, 8, BASKET_H - 8);

    // HUD.
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("SCORE " + state.score, 28, 64);
    ctx.textAlign = "right";
    ctx.fillText("TIME " + Math.ceil(state.timeLeft) + "s", W - 28, 64);
    ctx.textAlign = "left";
    ctx.font = "bold 34px system-ui, sans-serif";
    ctx.fillStyle = "#ff8fb0";
    let lives = "";
    for (let i = 0; i < MAX_MISSES; i++) lives += i < MAX_MISSES - state.misses ? "♥ " : "♡ ";
    ctx.fillText(lives, 28, 116);

    if (state.over) {
      ctx.fillStyle = "rgba(5,5,16,0.72)";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 72px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(state.won ? "YOU WIN!" : "GAME OVER", W / 2, H / 2 - 40);
      ctx.font = "44px system-ui, sans-serif";
      ctx.fillStyle = "#ffd94a";
      ctx.fillText("Score: " + state.score + "  •  Caught: " + state.caught, W / 2, H / 2 + 40);
      ctx.fillStyle = "#ffffff";
      ctx.font = "34px system-ui, sans-serif";
      ctx.fillText("Press R or tap to play again", W / 2, H / 2 + 110);
    }
  }

  // ---- Browser wiring (only runs where document exists) ----
  function mount(canvas) {
    const ctx = canvas.getContext("2d");
    canvas.width = W;
    canvas.height = H;
    let state = createState();
    const keys = { left: false, right: false };
    let pointerX = null;

    function resize() {
      const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
      canvas.style.width = W * scale + "px";
      canvas.style.height = H * scale + "px";
    }
    window.addEventListener("resize", resize);
    resize();

    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d") keys.right = true;
      if ((e.key === "r" || e.key === "R") && state.over) state = createState();
    });
    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a") keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d") keys.right = false;
    });
    function pointerToX(e) {
      const rect = canvas.getBoundingClientRect();
      return ((e.clientX - rect.left) / rect.width) * W;
    }
    canvas.addEventListener("pointermove", (e) => {
      pointerX = pointerToX(e);
    });
    canvas.addEventListener("pointerdown", (e) => {
      if (state.over) state = createState();
      pointerX = pointerToX(e);
    });

    let last = performance.now();
    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const input = pointerX !== null ? { x: pointerX } : { move: (keys.right ? 1 : 0) - (keys.left ? 1 : 0) };
      step(state, input, dt, Math.random);
      draw(ctx, state);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { get state() { return state; } };
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      const canvas = document.getElementById("game");
      if (canvas) mount(canvas);
    });
  }

  return { W, H, GAME_SECONDS, MAX_MISSES, STAR_POINTS, createState, spawnStar, step, draw, mount };
})();

if (typeof module !== "undefined" && module.exports) module.exports = StarCatcher;
