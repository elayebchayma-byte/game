const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const TILE = 20, COLS = 20, ROWS = 20;

let snake, dir, nextDir, food, special, score, best, level, running, loop, speed, baseSpeed;

const speeds = { s1: 180, s2: 120, s3: 70 };
speed = 180;
baseSpeed = 180;

const COLORS = {
  head: '#4ade80',
  body: '#22c55e',
  bodyDark: '#16a34a',
  food: '#f87171',
  grid: 'rgba(255,255,255,0.04)'
};

// --- Sélection de vitesse ---
document.querySelectorAll('.spd-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.spd-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    baseSpeed = speeds[btn.id];
    speed = baseSpeed;
  });
});

// --- Fonctions utilitaires ---
function rnd(max) {
  return Math.floor(Math.random() * max);
}

function randPos(exclude = []) {
  let pos;
  do {
    pos = { x: rnd(COLS), y: rnd(ROWS) };
  } while (exclude.some(e => e.x === pos.x && e.y === pos.y));
  return pos;
}

// --- Initialisation du jeu ---
function initGame() {
  snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
  dir = { x: 1, y: 0 };
  nextDir = { x: 1, y: 0 };
  food = randPos(snake);
  special = null;
  score = 0;
  level = 1;
  speed = baseSpeed;
  running = true;
  document.getElementById('score').textContent = 0;
  document.getElementById('lvl').textContent = 1;
  if (loop) clearInterval(loop);
  loop = setInterval(tick, speed);
}

// --- Item spécial ---
let specialTimer = null;

function spawnSpecial() {
  special = {
    ...randPos([...snake, food]),
    type: Math.random() < 0.5 ? 'star' : 'gem'
  };
  if (specialTimer) clearTimeout(specialTimer);
  specialTimer = setTimeout(() => { special = null; }, 5000);
}

// --- Boucle de jeu ---
function tick() {
  dir = { ...nextDir };
  const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  // Collision mur ou corps
  if (
    head.x < 0 || head.x >= COLS ||
    head.y < 0 || head.y >= ROWS ||
    snake.some(s => s.x === head.x && s.y === head.y)
  ) {
    endGame();
    return;
  }

  snake.unshift(head);
  let ate = false;

  // Manger la nourriture
  if (head.x === food.x && head.y === food.y) {
    ate = true;
    score += 10 * level;
    food = randPos(snake);
    if (score % 100 === 0) spawnSpecial();
    if (score % 50 === 0) {
      level++;
      document.getElementById('lvl').textContent = level;
      clearInterval(loop);
      speed = Math.max(50, baseSpeed - (level - 1) * 15);
      loop = setInterval(tick, speed);
    }
    document.getElementById('score').textContent = score;
  }

  // Manger l'item spécial
  if (special && head.x === special.x && head.y === special.y) {
    ate = true;
    score += special.type === 'star' ? 50 * level : 30 * level;
    document.getElementById('score').textContent = score;
    special = null;
  }
  if (!ate) snake.pop();
  draw();
}

// --- Dessin ---
function draw() {
  // Fond
  ctx.fillStyle = '#0a0a0a';
  ctx.fillRect(0, 0, 400, 400);

  // Grille
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= COLS; i++) {
    ctx.beginPath(); ctx.moveTo(i * TILE, 0); ctx.lineTo(i * TILE, 400); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i * TILE); ctx.lineTo(400, i * TILE); ctx.stroke();
  }

  // Serpent
  snake.forEach((s, i) => {
    const isHead = i === 0;
    ctx.fillStyle = isHead ? COLORS.head : (i % 2 === 0 ? COLORS.body : COLORS.bodyDark);
    ctx.beginPath();
    ctx.roundRect(s.x * TILE + 1, s.y * TILE + 1, TILE - 2, TILE - 2, isHead ? 6 : 4);
    ctx.fill();

    // Yeux de la tête
    if (isHead) {
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(s.x * TILE + 5 + dir.x * 2, s.y * TILE + 5 + dir.y * 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s.x * TILE + 15 + dir.x * 2, s.y * TILE + 5 + dir.y * 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Nourriture avec effet de pulsation
  const pulse = 0.9 + 0.1 * Math.sin(Date.now() / 200);
  const fc = TILE / 2;
  ctx.save();
  ctx.translate(food.x * TILE + fc, food.y * TILE + fc);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = COLORS.food;
  ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fca5a5';
  ctx.beginPath(); ctx.arc(-2, -2, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Item spécial (clignotant)
  if (special) {
    const blink = Math.floor(Date.now() / 250) % 2;
    ctx.save();
    ctx.translate(special.x * TILE + fc, special.y * TILE + fc);
    ctx.rotate(Date.now() / 500);
    if (blink) {
      ctx.font = '14px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(special.type === 'star' ? '⭐' : '💎', 0, 0);
    }
    ctx.restore();
  }
}

// --- Fin de partie ---
function endGame() {
  running = false;
  clearInterval(loop);
  best = Math.max(score, parseInt(document.getElementById('best').textContent) || 0);
  document.getElementById('best').textContent = best;
  draw();

  const overlay = document.getElementById('overlay');
  const h2 = overlay.querySelector('h2');
  h2.textContent = 'GAME OVER';
  h2.style.color = '#f87171';
  h2.style.textShadow = '0 0 10px #f87171';
  document.getElementById('score-msg').textContent = 'SCORE : ' + score;
  document.getElementById('start-btn').textContent = '↺ REJOUER';
  overlay.style.display = 'flex';
}

// --- Bouton démarrer ---
document.getElementById('start-btn').addEventListener('click', () => {
  const overlay = document.getElementById('overlay');
  const h2 = overlay.querySelector('h2');
  h2.style.color = '#4ade80';
  h2.style.textShadow = '0 0 10px #4ade80';
  h2.textContent = '🐍 SNAKE';
  document.getElementById('score-msg').textContent = '';
  document.getElementById('start-btn').textContent = '▶ JOUER';
  overlay.style.display = 'none';
  initGame();
  draw();
});

// --- Contrôles clavier ---
document.addEventListener('keydown', e => {
  if (!running) return;
  const map = {
    ArrowUp:    { x: 0, y: -1 },
    ArrowDown:  { x: 0, y:  1 },
    ArrowLeft:  { x: -1, y: 0 },
    ArrowRight: { x:  1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y:  1 },
    a: { x: -1, y: 0 },
    d: { x:  1, y: 0 }
  };
  const d = map[e.key];
  if (d && !(d.x === -dir.x && d.y === -dir.y)) {
    nextDir = d;
    e.preventDefault();
  }
});

// --- Boutons tactiles ---
[
  ['btn-up',    { x:  0, y: -1 }],
  ['btn-down',  { x:  0, y:  1 }],
  ['btn-left',  { x: -1, y:  0 }],
  ['btn-right', { x:  1, y:  0 }]
].forEach(([id, d]) => {
  document.getElementById(id).addEventListener('click', () => {
    if (!running) return;
    if (!(d.x === -dir.x && d.y === -dir.y)) nextDir = d;
  });
});

// --- Dessin initial ---
ctx.fillStyle = '#0a0a0a';
ctx.fillRect(0, 0, 400, 400);
