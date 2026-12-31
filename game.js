'use strict';

const box = document.querySelector('#game-box');
const score = document.querySelector('#score');
const scoreLabel = document.querySelector('#score-label');
const scorePill = document.querySelector('#score-pill');
const title = document.querySelector('#game-title');
const description = document.querySelector('#game-description');
const category = document.querySelector('#game-category');
const controlsHint = document.querySelector('#controls-hint');
const choices = [...document.querySelectorAll('.game-choice')];
let activeGame = 'snake';
let cleanUpGame = () => {};

function setScore(value, label = 'SCORE') {
  score.textContent = String(value);
  scoreLabel.textContent = label;
}
function showGame(name) {
  cleanUpGame();
  activeGame = name;
  choices.forEach(button => {
    const selected = button.dataset.game === name;
    button.classList.toggle('selected', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
  const games = {
    snake: ['ARCADE CLASSIC', 'Snake', "Guide your snake to the dots. Don't bump into yourself!", 'Arrow keys to move'],
    '2048': ['BRAIN GAME', '2048', 'Slide the tiles and join matching numbers to make 2048.', 'Arrow keys or swipe to slide'],
    memory: ['MATCHING GAME', 'Memory match', 'Flip two cards at a time and find all the matching pairs.', 'Tap or click two cards'],
    reaction: ['SPEED TEST', 'Quick click', 'Wait for green, then click as fast as you can!', 'Tap or click when it turns green'],
    browser: ['WEB SEARCH', 'Search the web', 'Type what you want to find, then choose Google or Bing.', 'Enter a search and choose a search button']
  };
  [category.textContent, title.textContent, description.textContent, controlsHint.textContent] = games[name];
  scorePill.hidden = name === 'browser';
  setScore('0', name === 'memory' ? 'MOVES' : name === 'reaction' ? 'BEST' : 'SCORE');
  if (name === 'snake') cleanUpGame = startSnake();
  if (name === '2048') cleanUpGame = start2048();
  if (name === 'memory') cleanUpGame = startMemory();
  if (name === 'reaction') cleanUpGame = startReaction();
  if (name === 'browser') cleanUpGame = startBrowser();
}
choices.forEach(button => button.addEventListener('click', () => showGame(button.dataset.game)));

function startBrowser() {
  box.innerHTML = '<div class="browser-search"><div class="browser-card"><span class="browser-icon" aria-hidden="true">🔎</span><h3>What are you curious about?</h3><p class="browser-intro">Pick a search site. Your search opens in a regular new tab.</p><form class="search-form" method="get" target="_blank" rel="noopener noreferrer"><label for="web-query">Type a word or question</label><input id="web-query" name="q" type="search" maxlength="200" autocomplete="off" placeholder="Try: fun space facts" required><div class="search-actions"><button class="primary-btn" type="submit" formaction="https://www.google.com/search">Search Google ↗</button><button class="secondary-btn" type="submit" formaction="https://www.bing.com/search">Search Bing ↗</button></div></form><p class="browser-note">Google and Bing are outside Little Arcade. They may show ads, and school rules and website blocks still apply.</p></div></div>';
  const form = box.querySelector('.search-form');
  form.addEventListener('submit', event => {
    if (!form.reportValidity()) event.preventDefault();
  });
  box.querySelector('#web-query').focus();
  return () => {};
}

function startSnake() {
  box.innerHTML = '<div class="snake-wrap"><canvas class="snake-canvas" width="400" height="400" aria-label="Snake game board"></canvas><div class="game-actions"><button class="primary-btn" data-restart>Start game</button></div><div class="dpad" aria-label="Snake direction controls"><button data-dir="up" aria-label="Up">↑</button><button data-dir="left" aria-label="Left">←</button><button data-dir="down" aria-label="Down">↓</button><button data-dir="right" aria-label="Right">→</button></div></div>';
  const canvas = box.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const cells = 20;
  let snake, food, direction, nextDirection, timer, running = false, points = 0;
  function placeFood() {
    do { food = { x: Math.floor(Math.random() * cells), y: Math.floor(Math.random() * cells) }; }
    while (snake.some(part => part.x === food.x && part.y === food.y));
  }
  function draw() {
    ctx.fillStyle = '#111927'; ctx.fillRect(0, 0, 400, 400);
    ctx.strokeStyle = '#1b2637'; ctx.lineWidth = 1;
    for (let i = 0; i <= cells; i++) { ctx.beginPath(); ctx.moveTo(i * 20, 0); ctx.lineTo(i * 20, 400); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * 20); ctx.lineTo(400, i * 20); ctx.stroke(); }
    if (!snake) return;
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(food.x * 20 + 10, food.y * 20 + 10, 7, 0, Math.PI * 2); ctx.fill();
    snake.forEach((part, index) => { ctx.fillStyle = index === 0 ? '#a98bff' : '#78e6c1'; ctx.beginPath(); ctx.roundRect(part.x * 20 + 2, part.y * 20 + 2, 16, 16, 5); ctx.fill(); });
  }
  function endGame() { running = false; clearInterval(timer); box.querySelector('[data-restart]').textContent = 'Play again'; }
  function step() {
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const eating = head.x === food.x && head.y === food.y;
    const bodyToCheck = eating ? snake : snake.slice(0, -1);
    if (head.x < 0 || head.x >= cells || head.y < 0 || head.y >= cells || bodyToCheck.some(part => part.x === head.x && part.y === head.y)) { endGame(); return; }
    snake.unshift(head);
    if (eating) { points++; setScore(points); placeFood(); } else snake.pop();
    draw();
  }
  function setDirection(dir) {
    if (!running) return;
    if (dir === 'up' && direction.y !== 1) nextDirection = { x: 0, y: -1 };
    if (dir === 'down' && direction.y !== -1) nextDirection = { x: 0, y: 1 };
    if (dir === 'left' && direction.x !== 1) nextDirection = { x: -1, y: 0 };
    if (dir === 'right' && direction.x !== -1) nextDirection = { x: 1, y: 0 };
  }
  function keydown(event) {
    const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
    if (map[event.key]) { event.preventDefault(); setDirection(map[event.key]); }
  }
  document.addEventListener('keydown', keydown);
  box.querySelectorAll('[data-dir]').forEach(button => button.addEventListener('click', () => setDirection(button.dataset.dir)));
  box.querySelector('[data-restart]').addEventListener('click', () => {
    clearInterval(timer); snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direction = { x: 1, y: 0 }; nextDirection = { x: 1, y: 0 }; points = 0; running = true; setScore(0); placeFood(); draw();
    box.querySelector('[data-restart]').textContent = 'Restart'; timer = setInterval(step, 125);
  });
  draw();
  return () => { clearInterval(timer); document.removeEventListener('keydown', keydown); };
}

function start2048() {
  box.innerHTML = '<div class="center-stack"><div class="board-2048" role="grid" aria-label="2048 game board"></div><p style="margin:12px 0 0">Use your arrow keys to slide the tiles.</p><div class="game-actions"><button class="secondary-btn" data-new>New game</button></div></div>';
  const boardEl = box.querySelector('.board-2048');
  let board = Array(16).fill(0), points = 0;
  function addTile() { const open = board.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0); if (open.length) board[open[Math.floor(Math.random() * open.length)]] = Math.random() < .9 ? 2 : 4; }
  function draw() { boardEl.innerHTML = board.map(value => `<div class="tile" role="gridcell"${value ? ` data-value="${value}"` : ''}>${value || ''}</div>`).join(''); setScore(points); }
  function slide(direction) {
    const old = board.join(',');
    for (let line = 0; line < 4; line++) {
      let indexes = Array.from({ length: 4 }, (_, i) => direction === 'left' ? line * 4 + i : direction === 'right' ? line * 4 + (3 - i) : direction === 'up' ? i * 4 + line : (3 - i) * 4 + line);
      let values = indexes.map(i => board[i]).filter(Boolean), merged = [];
      for (let i = 0; i < values.length; i++) { if (values[i] === values[i + 1]) { merged.push(values[i] * 2); points += values[i] * 2; i++; } else merged.push(values[i]); }
      indexes.forEach((index, i) => { board[index] = merged[i] || 0; });
    }
    if (old !== board.join(',')) addTile();
    draw();
  }
  function keydown(event) { const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }; if (map[event.key] && activeGame === '2048') { event.preventDefault(); slide(map[event.key]); } }
  let touch = null;
  function touchStart(event) { const point = event.touches[0]; touch = { x: point.clientX, y: point.clientY }; }
  function touchEnd(event) { if (!touch) return; const dx = event.changedTouches[0].clientX - touch.x, dy = event.changedTouches[0].clientY - touch.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 25) slide(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); touch = null; }
  document.addEventListener('keydown', keydown); boardEl.addEventListener('touchstart', touchStart, { passive: true }); boardEl.addEventListener('touchend', touchEnd, { passive: true });
  box.querySelector('[data-new]').addEventListener('click', () => { board = Array(16).fill(0); points = 0; addTile(); addTile(); draw(); });
  addTile(); addTile(); draw();
  return () => { document.removeEventListener('keydown', keydown); boardEl.removeEventListener('touchstart', touchStart); boardEl.removeEventListener('touchend', touchEnd); };
}

function startMemory() {
  const icons = ['🍓', '🚀', '🐸', '🌈', '🍉', '⭐'];
  let cards = [...icons, ...icons].sort(() => Math.random() - .5);
  let cardStates = Array(cards.length).fill('hidden');
  let first = null, locked = false, moves = 0, pairs = 0, mismatchTimeout = null;
  box.innerHTML = '<div class="memory-wrap"><div class="memory-meta"><span data-moves>Moves: 0</span><span data-pairs>Pairs: 0 / 6</span></div><div class="memory-grid"></div><div class="game-actions"><button class="secondary-btn" data-shuffle>Shuffle cards</button></div></div>';
  const grid = box.querySelector('.memory-grid');
  function draw() {
    grid.innerHTML = cards.map((icon, index) => `<button class="memory-card${cardStates[index] === 'open' ? ' open' : ''}${cardStates[index] === 'matched' ? ' matched' : ''}" data-card="${index}" aria-label="${cardStates[index] === 'hidden' ? 'Hidden card' : icon}" ${cardStates[index] === 'matched' ? 'disabled' : ''}>${cardStates[index] === 'hidden' ? '?' : icon}</button>`).join('');
    box.querySelector('[data-moves]').textContent = `Moves: ${moves}`; box.querySelector('[data-pairs]').textContent = `Pairs: ${pairs} / 6`; setScore(moves, 'MOVES');
    grid.querySelectorAll('[data-card]').forEach(button => button.addEventListener('click', () => flip(Number(button.dataset.card))));
  }
  function flip(index) {
    if (locked || cardStates[index] !== 'hidden') return;
    cardStates[index] = 'open';
    if (first === null) first = index;
    else {
      moves++; const second = index; locked = true;
      if (cards[first] === cards[second]) { cardStates[first] = cardStates[second] = 'matched'; pairs++; first = null; locked = false; }
      else mismatchTimeout = setTimeout(() => { cardStates[first] = cardStates[second] = 'hidden'; first = null; locked = false; mismatchTimeout = null; draw(); }, 700);
    }
    draw();
  }
  box.querySelector('[data-shuffle]').addEventListener('click', () => { clearTimeout(mismatchTimeout); mismatchTimeout = null; cards = [...icons, ...icons].sort(() => Math.random() - .5); cardStates = Array(cards.length).fill('hidden'); first = null; locked = false; moves = 0; pairs = 0; draw(); });
  draw();
  return () => { clearTimeout(mismatchTimeout); };
}

function startReaction() {
  box.innerHTML = '<div class="reaction-wrap"><button class="reaction-pad" data-pad>Tap here to begin</button><button class="secondary-btn" data-reset>Try again</button><p class="reaction-best" data-result>Ready when you are!</p></div>';
  const pad = box.querySelector('[data-pad]'), result = box.querySelector('[data-result]');
  let timeout = null, startedAt = 0, best = null, state = 'idle';
  function reset() { clearTimeout(timeout); state = 'waiting'; pad.className = 'reaction-pad waiting'; pad.textContent = 'Wait for green…'; result.textContent = 'Keep your finger ready!'; timeout = setTimeout(() => { if (state !== 'waiting') return; state = 'ready'; startedAt = performance.now(); pad.className = 'reaction-pad ready'; pad.textContent = 'CLICK NOW!'; }, 1000 + Math.random() * 2500); }
  pad.addEventListener('click', () => {
    if (state === 'idle' || state === 'done') { reset(); return; }
    if (state === 'waiting') { clearTimeout(timeout); state = 'done'; pad.className = 'reaction-pad result'; pad.textContent = 'Too soon!'; result.textContent = 'Wait for the green screen, then click.'; return; }
    if (state === 'ready') { const ms = Math.round(performance.now() - startedAt); state = 'done'; pad.className = 'reaction-pad result'; pad.textContent = `${ms} ms — nice!`; result.textContent = best === null || ms < best ? 'New best time!' : `Best: ${best} ms`; best = best === null ? ms : Math.min(best, ms); setScore(best, 'BEST'); }
  });
  box.querySelector('[data-reset]').addEventListener('click', reset);
  return () => { clearTimeout(timeout); };
}

showGame('snake');
