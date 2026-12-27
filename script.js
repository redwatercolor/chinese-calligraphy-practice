const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const guideChar = document.getElementById('guideChar');
const charInput = document.getElementById('charInput');
const setCharBtn = document.getElementById('setCharBtn');
const clearBtn = document.getElementById('clearBtn');
const undoBtn = document.getElementById('undoBtn');

let isDrawing = false;
let lastX = 0;
let lastY = 0;
let strokes = [];        // for undo
let currentStroke = [];

// Make canvas sharp on high-DPI screens
function resizeCanvas() {
  const size = canvas.parentElement.clientWidth;
  const dpr = window.devicePixelRatio || 1;
  
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  
  ctx.scale(dpr, dpr);
  drawGrid();
  redrawAllStrokes();
}

function drawGrid() {
  const size = canvas.clientWidth;
  const gap = size / 4; // 田字格 style (4x4)

  ctx.strokeStyle = 'rgba(180, 40, 40, 0.25)';
  ctx.lineWidth = 1;

  // Outer border already exists, draw internal grid
  for (let i = 1; i < 4; i++) {
    // vertical
    ctx.beginPath();
    ctx.moveTo(gap * i, 0);
    ctx.lineTo(gap * i, size);
    ctx.stroke();

    // horizontal
    ctx.beginPath();
    ctx.moveTo(0, gap * i);
    ctx.lineTo(size, gap * i);
    ctx.stroke();
  }

  // Diagonal lines (optional traditional style)
  ctx.strokeStyle = 'rgba(180, 40, 40, 0.12)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size, size);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size, 0);
  ctx.lineTo(0, size);
  ctx.stroke();
}

function startDrawing(e) {
  isDrawing = true;
  const pos = getPos(e);
  lastX = pos.x;
  lastY = pos.y;
  currentStroke = [{x: lastX, y: lastY}];
}

function draw(e) {
  if (!isDrawing) return;
  e.preventDefault();

  const pos = getPos(e);
  
  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft brush effect
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  ctx.lineTo(pos.x, pos.y);
  ctx.stroke();

  currentStroke.push({x: pos.x, y: pos.y});
  lastX = pos.x;
  lastY = pos.y;
}

function stopDrawing() {
  if (isDrawing && currentStroke.length > 1) {
    strokes.push([...currentStroke]);
  }
  isDrawing = false;
}

function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  const clientY = e.touches ? e.touches[0].clientY : e.clientY;
  
  return {
    x: clientX - rect.left,
    y: clientY - rect.top
  };
}

function redrawAllStrokes() {
  // Clear and redraw grid + all strokes
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  drawGrid();

  ctx.strokeStyle = '#1a1a1a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  strokes.forEach(stroke => {
    if (stroke.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(stroke[0].x, stroke[0].y);
    for (let i = 1; i < stroke.length; i++) {
      ctx.lineTo(stroke[i].x, stroke[i].y);
    }
    ctx.stroke();
  });
}

function clearCanvas() {
  strokes = [];
  currentStroke = [];
  ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  drawGrid();
}

function undo() {
  if (strokes.length === 0) return;
  strokes.pop();
  redrawAllStrokes();
}

function setCharacter() {
  const char = charInput.value.trim() || '永';
  guideChar.textContent = char;
  charInput.value = char;
}

// Event listeners
canvas.addEventListener('mousedown', startDrawing);
canvas.addEventListener('mousemove', draw);
canvas.addEventListener('mouseup', stopDrawing);
canvas.addEventListener('mouseout', stopDrawing);

canvas.addEventListener('touchstart', startDrawing, {passive: false});
canvas.addEventListener('touchmove', draw, {passive: false});
canvas.addEventListener('touchend', stopDrawing);

setCharBtn.addEventListener('click', setCharacter);
clearBtn.addEventListener('click', clearCanvas);
undoBtn.addEventListener('click', undo);

charInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') setCharacter();
});

// Initial setup
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
setCharacter();
