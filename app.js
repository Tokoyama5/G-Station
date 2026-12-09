/* ==========================================================
   𝑮:𝑺𝒕𝒂𝒕𝒊𝒐𝒏 — app logic
   Sections:
     A. Helpers and image fallback
     B. Game data (edit game text, images, banners, and download links here)
     C. Page renderers: home, game page
     D. Featured slider
     E. Routing (reads the #/game/... address)
     F. Playable games: Snake, Hit the Mole, Cube Tower
        F0. Difficulty settings (speeds) and the level picker
   Runs on index.html and developer.html; it only renders
   the homepage when the #app container exists.
   ========================================================== */

/* ---------- A. Helpers and image fallback ---------- */
const $ = s => document.querySelector(s);

// If an image fails to load, show the fallback label instead of a broken image.
document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG') e.target.closest('.media')?.classList.add('missing');
}, true);

const media = (src, name, cls = '') =>
  `<div class="media ${cls}${src ? '' : ' missing'}">` +
  (src ? `<img src="${src}" alt="${name}" loading="lazy">` : '') +
  `<span class="fallback">${name}</span></div>`;

/* ---------- B. Game data ---------- */
const GAMES = [
  {
    id: 'snake', name: 'Snake', img: 'snake.jpg', playable: true,
    short: 'Eat, grow, and avoid the walls and your own tail.',
    long: [
      'Snake is the classic arcade challenge: steer a growing line around a small grid, collecting food to get longer. Every meal makes the snake harder to control, so the game tests planning as much as reflexes.',
      'Use the arrow keys or WASD on desktop, swipe across the board on mobile, or tap the on-screen arrows. Reach a length of 40 to win. Hitting a wall or your own body ends the run.'
    ]
  },
  {
    id: 'mole', name: 'Hit the Mole', img: 'mole.jpg', playable: true,
    short: 'Tap the holes fast. Hit 25 moles to win.',
    long: [
      'Hit the Mole is a fast reaction game. Moles pop up from nine holes at random, and you have a short window to tap them before they disappear again.',
      'You have 30 seconds to score. Press Start, tap each mole as it appears, and aim for 25 hits. Run out of time first and the round ends, but you can restart at any moment.'
    ]
  },
  {
    id: 'cube', name: 'Cube Tower', img: 'cube.jpg', playable: true,
    short: 'Drop swinging blocks with precision. Stack 15 to win.',
    long: [
      'Cube Tower tests your timing. A block slides back and forth above the tower, and each tap drops it onto the stack. Any part that overhangs is trimmed away, so the tower gets narrower as it grows.',
      'Miss the tower completely and the game ends. Build 15 blocks to win. The blocks speed up as you go, so precision matters more with every floor. Tap the canvas or press Space to drop.'
    ]
  },
  {
    id: 'minecraft', name: 'Minecraft', img: 'minecraft.jpg', featured: true,
    short: 'Build, explore, and survive in a world made of blocks.',
    long: [
      'Minecraft is a sandbox game built around one simple idea: give players a world made of blocks and let them decide what happens next. The world is procedurally generated and effectively open-ended, with mountains, deserts, oceans, caves, and dense forests stretching as far as you are willing to walk, swim, or dig.',
      'Building is at the heart of the experience. Gathering wood, stone, sand, and ore lets you craft tools, shelters, farms, and machines, and the same blocks can become a cottage, a castle, a redstone-powered contraption, or a pixel-art mural. Survival mode adds light resource pressure: you must find food, manage health, and prepare for the night, when hostile creatures roam the surface.',
      'Exploration rewards curiosity. Caves hide ore and underground lakes, villages offer trading, and deeper ruins hold rarer treasure. Creative mode removes the limits entirely, letting builders focus on design alone, while multiplayer servers let friends share one world and collaborate on projects together.'
    ],
    downloads: [
      { label: 'Official site', url: 'https://www.minecraft.net/en-us/get-minecraft' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.mojang.minecraftpe' },
      { label: 'Minecraft PE test APK (mcpedl.org)', url: 'https://mcpedl.org/minecraft-pe-26-50-apk/#download-link' }
    ]
  },
  {
    id: 'bloodstrike', name: 'Blood Strike', img: 'Bloodstrike.jpg', featured: true,
    short: 'Fast, team-based shooter combat on mobile.',
    long: [
      'Blood Strike is a first-person shooter built for mobile devices, focused on fast, team-based combat. Matches take place in compact arenas where positioning, reaction time, and communication often decide each round. Weapons are designed to reward accuracy and controlled firing rather than sheer volume.',
      'The game centers on multiplayer play. Players join short, objective-driven matches and team modes, and characters with distinct abilities add variety. Each playstyle has a place, whether you prefer to lead an assault, support teammates, or hold a flank.',
      'Controls are designed for touchscreens, with adjustable aim and fire layouts. Matches are short, which makes it easy to jump in between other activities. Because modes, characters, and balance change with updates, check the official store listing for the latest details.'
    ],
    downloads: [
      { label: 'Google Play (Android)', url: 'https://play.google.com/store/apps/details?id=com.netease.newspike' },
      { label: 'Steam (PC)', url: 'https://store.steampowered.com/app/3199170/Blood_Strike/' }
    ]
  },
  {
    id: 'codm', name: 'Call of Duty: Mobile', img: 'codm.jpg', featured: true,
    short: 'Fast-paced multiplayer shooting on your phone.',
    long: [
      'Call of Duty: Mobile brings the series\' fast-paced first-person shooting to smartphones and tablets. Matches are built around quick reactions, smooth aiming, and teamwork, with a range of multiplayer modes and maps for different styles of play.',
      'The game is designed for touchscreens, with customizable controls so you can set up buttons and aim in the way that feels most natural. Short matches make it easy to play in brief sessions, while longer rounds reward practice and strategy.'
    ],
    downloads: [
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.activision.callofduty.shooter' }
    ]
  }
];

/* ---------- C. Page renderers ---------- */
const app = $('#app');   // exists on index.html only
let stop = null;         // cleanup function for the current page (timers, listeners)

function showHome() {
  document.title = '𝑮:𝑺𝒕𝒂𝒕𝒊𝒐𝒏';
  app.innerHTML = `
    <section class="featured">
      <div class="track">
        ${GAMES.filter(g => g.featured).map(g => `
          <a class="slide" href="#/game/${g.id}">
            ${media(g.img, g.name)}
            <div class="copy">
              <span class="tag">Featured</span>
              <h3>${g.name}</h3>
              <p>${g.short}</p>
            </div>
          </a>`).join('')}
      </div>
      <button class="nav prev" aria-label="Previous featured game">‹</button>
      <button class="nav next" aria-label="Next featured game">›</button>
      <div class="dots"></div>
    </section>
    <h2 class="section-title">Game library</h2>
    <div class="grid">
      ${GAMES.map(g => `
        <a class="card" href="#/game/${g.id}">
          ${media(g.img, g.name)}
          <div class="body"><h3>${g.name}</h3><p>${g.short}</p></div>
        </a>`).join('')}
    </div>`;
  return slider(app.querySelector('.featured'));
}

function showGame(g) {
  document.title = `${g.name} · 𝑮:𝑺𝒕𝒂𝒕𝒊𝒐𝒏`;
  app.innerHTML = `
    <article class="details">
      <a class="back" href="#/">← Back to library</a>
      ${media(g.img, g.name, 'hero')}
      <h1>${g.name}</h1>
      ${g.long.map(p => `<p>${p}</p>`).join('')}
      ${g.playable ? '<div class="gameBox"></div>' : ''}
      ${g.downloads ? `
        <section class="section">
          <h2>Download</h2>
          <div class="links">
            ${g.downloads.map(d => `<a href="${d.url}" target="_blank" rel="noopener">${d.label}</a>`).join('')}
          </div>
        </section>` : ''}
    </article>`;
  return g.playable ? PLAY[g.id](app.querySelector('.gameBox')) : null;
}

/* ---------- D. Featured slider ---------- */
function slider(root) {
  const track = root.querySelector('.track');
  const slides = [...track.children];
  const dotsEl = root.querySelector('.dots');
  let i = 0, sx = 0, dx = 0, drag = false, moved = false, timer;

  const go = n => {
    i = (n + slides.length) % slides.length;
    track.style.transform = `translateX(${-i * 100}%)`;
    dots.forEach((d, k) => d.classList.toggle('on', k === i));
  };
  const arm = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 6000); };

  const dots = slides.map((_, k) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Show featured game ${k + 1}`);
    b.onclick = () => { go(k); arm(); };
    dotsEl.append(b);
    return b;
  });

  root.querySelector('.prev').onclick = () => { go(i - 1); arm(); };
  root.querySelector('.next').onclick = () => { go(i + 1); arm(); };

  track.onpointerdown = e => {
    drag = true; moved = false; sx = e.clientX; dx = 0;
    track.style.transition = 'none';
    track.setPointerCapture(e.pointerId);
  };
  track.onpointermove = e => {
    if (!drag) return;
    dx = e.clientX - sx;
    if (Math.abs(dx) > 8) moved = true;
    track.style.transform = `translateX(calc(${-i * 100}% + ${dx}px))`;
  };
  const end = () => {
    if (!drag) return;
    drag = false;
    track.style.transition = '';
    go(dx < -50 ? i + 1 : dx > 50 ? i - 1 : i);
    arm();
  };
  track.onpointerup = end;
  track.onpointercancel = end;
  // A drag should not count as a click on the banner.
  track.addEventListener('click', e => {
    if (moved) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  go(0);
  arm();
  return () => clearInterval(timer);
}

/* ---------- E. Routing ---------- */
function route() {
  stop?.();
  stop = null;
  const [, page, id] = location.hash.slice(1).split('/');
  const g = GAMES.find(x => x.id === id);
  stop = page === 'game' && g ? showGame(g) : showHome();
  scrollTo(0, 0);
}

if (app) {
  addEventListener('hashchange', route);
  route();
}

/* ---------- F. Playable games ---------- */
const PLAY = {};

/* F0. Difficulty settings: edit speeds here.
   Easy = slower, Medium = faster, Hard = faster still. */
const SNAKE_SPEED = { easy: 180, medium: 130, hard: 80 };          // ms per move
const MOLE_SPEED  = {                                              // ms
  easy:   { show: 1100, every: 900 },   // how long a mole stays up / gap between moles
  medium: { show: 900,  every: 700 },
  hard:   { show: 550,  every: 450 }
};
const CUBE_SPEED  = { easy: 1.6, medium: 2.2, hard: 3.0 };         // starting slide speed
const CUBE_RAMP   = { easy: 0.08, medium: 0.12, hard: 0.16 };      // speed added per block

// The level picker shown before each game starts.
const pickerHTML = () => `
  <div class="picker">
    <p>Choose a difficulty to start</p>
    <div class="levels">
      <button class="lvl" data-lvl="easy">Easy</button>
      <button class="lvl" data-lvl="medium">Medium</button>
      <button class="lvl" data-lvl="hard">Hard</button>
    </div>
  </div>`;

// When a level is clicked: hide the picker, show the game, and call onStart(level).
const onPick = (box, onStart) =>
  box.querySelectorAll('.lvl').forEach(b => b.onclick = () => {
    box.querySelector('.picker').hidden = true;
    box.querySelector('.arena').hidden = false;
    onStart(b.dataset.lvl);
  });

// Show the picker again and hide the game.
const showPicker = box => {
  box.querySelector('.picker').hidden = false;
  box.querySelector('.arena').hidden = true;
};

/* F1. Snake */
PLAY.snake = box => {
  box.innerHTML = `
    ${pickerHTML()}
    <div class="arena" hidden>
      <div class="hud"><span>Length <b class="sc">3</b></span><span class="msg"></span><button class="btn restart">Restart</button></div>
      <canvas class="cv" width="300" height="300" aria-label="Snake board"></canvas>
      <div class="dpad">
        <button class="u" data-d="0,-1" aria-label="Up">▲</button>
        <button class="l" data-d="-1,0" aria-label="Left">◀</button>
        <button class="r" data-d="1,0" aria-label="Right">▶</button>
        <button class="d" data-d="0,1" aria-label="Down">▼</button>
      </div>
    </div>`;
  const cv = box.querySelector('canvas'), c = cv.getContext('2d');
  const N = 15, S = cv.width / N;
  const scEl = box.querySelector('.sc'), msg = box.querySelector('.msg');
  let level = 'medium';
  let snake, dir, next, food, timer;

  const spawn = () => {
    do food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) };
    while (snake.some(p => p.x === food.x && p.y === food.y));
  };
  const draw = () => {
    c.fillStyle = '#0a0e1c';
    c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = '#b58cff';
    c.fillRect(food.x * S + 3, food.y * S + 3, S - 6, S - 6);
    snake.forEach((p, k) => {
      c.fillStyle = k ? '#3d7bff' : '#e8eefc';
      c.fillRect(p.x * S + 1, p.y * S + 1, S - 2, S - 2);
    });
  };
  const end = text => { clearInterval(timer); msg.textContent = text; draw(); };
  const step = () => {
    dir = next;
    const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
    if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || snake.some(p => p.x === h.x && p.y === h.y)) {
      return end('Game over. Press Restart.');
    }
    snake.unshift(h);
    if (h.x === food.x && h.y === food.y) {
      scEl.textContent = snake.length;
      if (snake.length >= 40) return end('You win!');
      spawn();
    } else {
      snake.pop();
    }
    draw();
  };
  const start = () => {
    snake = [{ x: 7, y: 7 }, { x: 6, y: 7 }, { x: 5, y: 7 }];
    dir = next = { x: 1, y: 0 };
    msg.textContent = '';
    scEl.textContent = 3;
    spawn();
    draw();
    clearInterval(timer);
    timer = setInterval(step, SNAKE_SPEED[level]);
  };
  const turn = (x, y) => {
    if (x === -dir.x && y === -dir.y) return;
    next = { x, y };
  };

  const keys = {
    ArrowUp: [0, -1], w: [0, -1], W: [0, -1],
    ArrowDown: [0, 1], s: [0, 1], S: [0, 1],
    ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0],
    ArrowRight: [1, 0], d: [1, 0], D: [1, 0]
  };
  const onKey = e => { const k = keys[e.key]; if (k) { e.preventDefault(); turn(...k); } };
  addEventListener('keydown', onKey);

  box.querySelectorAll('[data-d]').forEach(b => b.addEventListener('pointerdown', e => {
    e.preventDefault();
    turn(...b.dataset.d.split(',').map(Number));
  }));

  let p0 = null;
  cv.onpointerdown = e => { p0 = { x: e.clientX, y: e.clientY }; };
  cv.onpointerup = e => {
    if (!p0) return;
    const dx = e.clientX - p0.x, dy = e.clientY - p0.y;
    p0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    Math.abs(dx) > Math.abs(dy) ? turn(Math.sign(dx), 0) : turn(0, Math.sign(dy));
  };

  box.querySelector('.restart').onclick = () => {
    clearInterval(timer);
    showPicker(box);
  };
  onPick(box, lv => { level = lv; start(); });
  return () => { clearInterval(timer); removeEventListener('keydown', onKey); };
};

/* F2. Hit the Mole */
PLAY.mole = box => {
  box.innerHTML = `
    ${pickerHTML()}
    <div class="arena" hidden>
      <div class="hud"><span>Score <b class="sc">0</b></span><span>Time <b class="tm">30</b></span><button class="btn restart">Restart</button></div>
      <p class="msg">Hit 25 moles to win.</p>
      <div class="holes">${'<button class="hole" aria-label="Hole"></button>'.repeat(9)}</div>
    </div>`;
  const holes = [...box.querySelectorAll('.hole')];
  const scEl = box.querySelector('.sc'), tmEl = box.querySelector('.tm');
  const msg = box.querySelector('.msg');
  let level = 'medium';
  let score = 0, left = 30, at = -1, active = false, hide, iv = [];

  const clear = () => { iv.forEach(clearInterval); iv = []; clearTimeout(hide); };
  const lower = () => { if (at >= 0) holes[at].classList.remove('up'); at = -1; };
  const spawn = () => {
    clearTimeout(hide);
    lower();
    at = Math.floor(Math.random() * 9);
    holes[at].classList.add('up');
    hide = setTimeout(lower, MOLE_SPEED[level].show);
  };
  const finish = text => { active = false; clear(); lower(); msg.textContent = text; };
  const start = () => {
    clear();
    score = 0; left = 30; active = true;
    scEl.textContent = 0; tmEl.textContent = left;
    msg.textContent = 'Hit 25 moles to win.';
    spawn();
    iv.push(setInterval(spawn, MOLE_SPEED[level].every));
    iv.push(setInterval(() => {
      left--;
      tmEl.textContent = left;
      if (left <= 0) finish(score >= 25 ? 'You win!' : `Time's up. You hit ${score} moles.`);
    }, 1000));
  };

  holes.forEach((h, n) => h.addEventListener('pointerdown', e => {
    e.preventDefault();
    if (!active || n !== at) return;
    score++;
    scEl.textContent = score;
    lower();
    if (score >= 25) finish('You win!');
  }));

  box.querySelector('.restart').onclick = () => {
    active = false; clear(); lower();
    showPicker(box);
  };
  onPick(box, lv => { level = lv; start(); });
  return () => { active = false; clear(); };
};

/* F3. Cube Tower */
PLAY.cube = box => {
  box.innerHTML = `
    ${pickerHTML()}
    <div class="arena" hidden>
      <div class="hud"><span>Stacked <b class="sc">0</b></span><span class="msg">Tap to drop the block.</span><button class="btn restart">Restart</button></div>
      <canvas class="cv" width="300" height="420" aria-label="Cube Tower board"></canvas>
    </div>`;
  const cv = box.querySelector('canvas'), c = cv.getContext('2d');
  const scEl = box.querySelector('.sc'), msg = box.querySelector('.msg');
  const W = 300, H = 420, BH = 22, BW = 150, WIN = 15;
  let level = 'medium';
  let stack, cur, state = 'stop', speed, raf;

  const yOf = (i, camY) => H - 30 - (i + 1) * BH + camY;
  const draw = () => {
    c.fillStyle = '#0a0e1c';
    c.fillRect(0, 0, W, H);
    const camY = Math.max(0, (stack.length + 1) * BH - (H - 130));
    const paint = (b, i) => {
      c.fillStyle = `hsl(${215 + i * 6} 85% 62%)`;
      c.fillRect(b.x, yOf(i, camY), b.w, BH - 3);
    };
    stack.forEach(paint);
    if (state === 'play') paint(cur, stack.length);
  };
  const loop = () => {
    if (state === 'play') {
      cur.x += speed * cur.dir;
      if (cur.x <= 0) { cur.x = 0; cur.dir = 1; }
      if (cur.x + cur.w >= W) { cur.x = W - cur.w; cur.dir = -1; }
    }
    draw();
    if (state === 'play') raf = requestAnimationFrame(loop);
  };
  const start = () => {
    cancelAnimationFrame(raf);
    stack = [{ x: (W - BW) / 2, w: BW }];
    cur = { x: 0, w: BW, dir: 1 };
    speed = CUBE_SPEED[level];
    state = 'play';
    scEl.textContent = 0;
    msg.textContent = 'Tap to drop the block.';
    loop();
  };
  const drop = () => {
    if (state !== 'play') return;
    const prev = stack[stack.length - 1];
    const l = Math.max(cur.x, prev.x), r = Math.min(cur.x + cur.w, prev.x + prev.w);
    if (r - l <= 3) {
      state = 'over';
      msg.textContent = `Missed! Stacked ${stack.length - 1}. Press Restart.`;
      draw();
      return;
    }
    stack.push({ x: l, w: r - l });
    cur = { x: 0, w: r - l, dir: -cur.dir };
    speed = CUBE_SPEED[level] + (stack.length - 1) * CUBE_RAMP[level];
    scEl.textContent = stack.length - 1;
    if (stack.length - 1 >= WIN) {
      state = 'win';
      msg.textContent = 'You win! Tower of 15 built.';
      draw();
    }
  };

  cv.addEventListener('pointerdown', e => { e.preventDefault(); drop(); });
  const onKey = e => {
    if (e.code === 'Space' && e.target.tagName !== 'BUTTON') { e.preventDefault(); drop(); }
  };
  addEventListener('keydown', onKey);

  box.querySelector('.restart').onclick = () => {
    cancelAnimationFrame(raf);
    state = 'stop';
    showPicker(box);
  };
  onPick(box, lv => { level = lv; start(); });
  return () => { state = 'stop'; cancelAnimationFrame(raf); removeEventListener('keydown', onKey); };
};
