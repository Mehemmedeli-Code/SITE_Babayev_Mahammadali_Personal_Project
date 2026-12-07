// About page: "Build the Bot", a gamified résumé.
//
// The plain résumé sections in about.html are the only source of content.
// Each section is a station on a 9 × 7 map; driving the bot onto a station
// shows that section and installs one robot part. Five parts = robot online.

const COLS = 9;
const ROWS = 7;
const START = { x: 4, y: 6 };
const WALLS = ['3,1', '3,2', '2,4', '6,3', '6,4', '5,5'];

// Station positions, in résumé order (matches the route drawn in the HTML)
const STATIONS = [
  { id: 'background',   x: 1, y: 5 },
  { id: 'education',    x: 1, y: 1 },
  { id: 'skills',       x: 4, y: 3 },
  { id: 'achievements', x: 7, y: 1 },
  { id: 'goals',        x: 7, y: 5 },
];

const KEYS = {
  ArrowUp: [0, -1], w: [0, -1],
  ArrowDown: [0, 1], s: [0, 1],
  ArrowLeft: [-1, 0], a: [-1, 0],
  ArrowRight: [1, 0], d: [1, 0],
};

const game = document.getElementById('game');
const resume = document.getElementById('resume');
const board = game.querySelector('.board');
const bot = game.querySelector('.board__bot');
const card = game.querySelector('.game__card');
const done = game.querySelector('.game__done');
const robot = game.querySelector('.robot');
const count = game.querySelector('.game__count');
const bar = game.querySelector('.game__bar span');
const legend = game.querySelector('.game__stations');
const introCard = card.innerHTML;

const walls = new Set(WALLS);
const installed = new Set();
let pos = { ...START };
let walkTimer = null;

// ---------- Build the board ----------
function place(el, { x, y }) {
  el.style.setProperty('--x', x);
  el.style.setProperty('--y', y);
}

for (const key of walls) {
  const [x, y] = key.split(',').map(Number);
  const wall = document.createElement('div');
  wall.className = 'tile tile--wall';
  place(wall, { x, y });
  board.append(wall);
}

STATIONS.forEach((station, i) => {
  const section = document.getElementById(station.id);
  const num = String(i + 1).padStart(2, '0');
  station.num = num;
  station.name = section.dataset.station;
  station.part = section.dataset.part;
  station.section = section;

  station.tile = document.createElement('div');
  station.tile.className = 'tile tile--station';
  station.tile.innerHTML = `<span>${num}</span>`;
  place(station.tile, station);
  board.append(station.tile);

  // Legend buttons: an alternative to driving (touch, keyboard, screen readers)
  const li = document.createElement('li');
  station.button = document.createElement('button');
  station.button.type = 'button';
  station.button.innerHTML = `<b>${num}</b>${station.name}`;
  station.button.addEventListener('click', () => walkTo(station));
  li.append(station.button);
  legend.append(li);
});

// ---------- Movement ----------
const isFree = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && !walls.has(`${x},${y}`);

function moveTo(next) {
  bot.classList.toggle('is-left', next.x < pos.x || (next.x === pos.x && bot.classList.contains('is-left')));
  pos = next;
  place(bot, pos);
  const station = STATIONS.find((s) => s.x === pos.x && s.y === pos.y);
  if (station) visit(station);
}

function step(dx, dy) {
  stopWalking();
  const next = { x: pos.x + dx, y: pos.y + dy };
  if (isFree(next.x, next.y)) {
    moveTo(next);
  } else {
    bot.classList.remove('is-bump');
    void bot.offsetWidth; // restart the animation
    bot.classList.add('is-bump');
  }
}

// Breadth-first search: shortest path around the walls
function findPath(target) {
  const key = (p) => `${p.x},${p.y}`;
  const cameFrom = new Map([[key(pos), null]]);
  const queue = [pos];

  while (queue.length) {
    const cur = queue.shift();
    if (cur.x === target.x && cur.y === target.y) break;
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const next = { x: cur.x + dx, y: cur.y + dy };
      if (isFree(next.x, next.y) && !cameFrom.has(key(next))) {
        cameFrom.set(key(next), cur);
        queue.push(next);
      }
    }
  }

  const path = [];
  for (let p = target; p && cameFrom.has(key(p)) && key(p) !== key(pos); p = cameFrom.get(key(p))) {
    path.unshift(p);
  }
  return path;
}

function walkTo(target) {
  stopWalking();
  const path = findPath(target);
  walkTimer = setInterval(() => {
    if (!path.length) return stopWalking();
    moveTo(path.shift());
  }, 150);
}

function stopWalking() {
  clearInterval(walkTimer);
  walkTimer = null;
}

// ---------- Stations & assembly ----------
function visit(station) {
  card.innerHTML =
    `<span class="label">Station ${station.num} — ${station.name}</span>` +
    station.section.innerHTML.replace(/<span class="label">.*?<\/span>/, '');
  card.classList.remove('is-new');
  void card.offsetWidth;
  card.classList.add('is-new');

  // On narrow screens the card sits below the map: bring it into view
  if (card.getBoundingClientRect().top > innerHeight * 0.6) {
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (installed.has(station.id)) return;
  installed.add(station.id);
  robot.querySelector(`[data-part="${station.part}"]`).classList.add('is-on');
  station.tile.classList.add('is-done');
  station.button.classList.add('is-done');
  count.textContent = `${installed.size} / ${STATIONS.length}`;
  bar.style.width = `${(installed.size / STATIONS.length) * 100}%`;

  if (installed.size === STATIONS.length) {
    robot.classList.add('is-online');
    done.hidden = false;
  }
}

function reset() {
  stopWalking();
  installed.clear();
  robot.classList.remove('is-online');
  robot.querySelectorAll('.part').forEach((p) => p.classList.remove('is-on'));
  STATIONS.forEach((s) => {
    s.tile.classList.remove('is-done');
    s.button.classList.remove('is-done');
  });
  count.textContent = `0 / ${STATIONS.length}`;
  bar.style.width = '0';
  card.innerHTML = introCard;
  done.hidden = true;
  pos = { ...START };
  place(bot, pos);
}

// ---------- Input ----------
document.addEventListener('keydown', (e) => {
  if (game.hidden || e.altKey || e.ctrlKey || e.metaKey) return;
  const dir = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key];
  if (!dir) return;
  e.preventDefault();
  step(...dir);
});

board.addEventListener('click', (e) => {
  const rect = board.getBoundingClientRect();
  const x = Math.floor(((e.clientX - rect.left) / rect.width) * COLS);
  const y = Math.floor(((e.clientY - rect.top) / rect.height) * ROWS);
  if (isFree(x, y)) walkTo({ x, y });
});

game.querySelector('.game__reset').addEventListener('click', reset);

// ---------- Play / Read toggle ----------
function showView(view) {
  game.hidden = view !== 'game';
  resume.hidden = view !== 'resume';
  document.querySelectorAll('.view-toggle [data-view]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.view === view));
  });
}

document.querySelectorAll('[data-view]').forEach((b) => {
  b.addEventListener('click', () => {
    showView(b.dataset.view);
    if (b.closest('.game__done')) resume.scrollIntoView({ behavior: 'smooth' });
  });
});

document.querySelector('.view-toggle').hidden = false;
place(bot, pos);
showView('game');
