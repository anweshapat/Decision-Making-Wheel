const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const optionInput = document.getElementById('optionInput');
const addOptionBtn = document.getElementById('addOptionBtn');
const clearAllBtn = document.getElementById('clearAllBtn');
const optionList = document.getElementById('optionList');
const spinBtn = document.getElementById('spinBtn');
const resultText = document.getElementById('resultText');

const STORAGE_KEY = 'decisionWheelOptions';
const COLORS = ['#a5b4fc', '#c7d2fe', '#f8c3ff', '#fda4af', '#fed7aa', '#83c5fd', '#c7f9cc', '#fde68a'];
const DEFAULT_OPTIONS = ['Pizza', 'Burger', 'Pasta', 'Sushi', 'Tacos'];

let options = [];
let isSpinning = false;
let rotation = 0;
let animationId = null;

function loadOptions() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    try {
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length) {
        options = parsed;
        return;
      }
    } catch (error) {
      console.warn('Failed to parse saved options', error);
    }
  }
  options = [...DEFAULT_OPTIONS];
  saveOptions();
}

function saveOptions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;
  canvas.width = rect.width * scale;
  canvas.height = rect.height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

function drawWheel() {
  const scale = window.devicePixelRatio || 1;
  const size = canvas.width / scale;
  const center = size / 2;
  const radius = center - 20;
  const segmentCount = options.length || 1;
  const anglePerSegment = (Math.PI * 2) / segmentCount;
  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.translate(center, center);
  ctx.rotate(rotation);

  for (let index = 0; index < segmentCount; index++) {
    const startAngle = index * anglePerSegment;
    const endAngle = startAngle + anglePerSegment;
    const color = COLORS[index % COLORS.length];

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    ctx.save();
    ctx.rotate(startAngle + anglePerSegment / 2);
    ctx.translate(radius * 0.65, 0);
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 15px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const text = options[index] || 'Add options';
    wrapText(ctx, text, 0, 0, 110, 18);
    ctx.restore();
  }

  ctx.restore();
  drawCenterCircle(center, radius);
}

function drawCenterCircle(center, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(center, center, radius * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(37,99,235,0.18)';
  ctx.stroke();
  ctx.restore();
}

function wrapText(context, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = context.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      context.fillText(line.trim(), x, currentY);
      line = words[n] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line.trim(), x, currentY);
}

function updateOptionList() {
  optionList.innerHTML = '';
  if (!options.length) {
    const emptyState = document.createElement('li');
    emptyState.className = 'option-item';
    emptyState.textContent = 'No options yet. Add one to spin!';
    optionList.appendChild(emptyState);
    spinBtn.disabled = true;
    spinBtn.style.opacity = '0.65';
    return;
  }
  spinBtn.disabled = false;
  spinBtn.style.opacity = '1';

  options.forEach((option, index) => {
    const li = document.createElement('li');
    li.className = 'option-item';
    const textSpan = document.createElement('span');
    textSpan.textContent = option;
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => {
      options.splice(index, 1);
      saveOptions();
      updateOptionList();
      drawWheel();
    });
    li.appendChild(textSpan);
    li.appendChild(removeBtn);
    optionList.appendChild(li);
  });
}

function addOption() {
  const value = optionInput.value.trim();
  if (!value) return;
  options.push(value);
  optionInput.value = '';
  saveOptions();
  updateOptionList();
  drawWheel();
}

function clearOptions() {
  if (!options.length) return;
  options = [];
  saveOptions();
  updateOptionList();
  drawWheel();
  resultText.textContent = 'Options cleared. Add something new to spin.';
}

function playSpinSound() {
  const context = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = context.createOscillator();
  const gainNode = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(220, context.currentTime);
  gainNode.gain.setValueAtTime(0.02, context.currentTime);
  oscillator.connect(gainNode);
  gainNode.connect(context.destination);
  oscillator.start();
  oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.5);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.8);
  oscillator.stop(context.currentTime + 0.85);
}

function createConfetti() {
  const confettiRoot = document.createElement('div');
  confettiRoot.style.position = 'fixed';
  confettiRoot.style.top = 0;
  confettiRoot.style.left = 0;
  confettiRoot.style.width = '100%';
  confettiRoot.style.height = '100%';
  confettiRoot.style.pointerEvents = 'none';
  confettiRoot.style.overflow = 'hidden';
  document.body.appendChild(confettiRoot);

  const colors = ['#a78bfa', '#f9a8d4', '#fcd34d', '#60a5fa', '#34d399'];
  for (let i = 0; i < 24; i++) {
    const conf = document.createElement('div');
    conf.style.position = 'absolute';
    conf.style.width = '10px';
    conf.style.height = '18px';
    conf.style.background = colors[i % colors.length];
    conf.style.left = Math.random() * 100 + '%';
    conf.style.top = '-20px';
    conf.style.opacity = '0.9';
    conf.style.transform = `rotate(${Math.random() * 360}deg)`;
    conf.style.borderRadius = '2px';
    conf.style.animation = `confetti-fall ${1.8 + Math.random() * 1}s ease-out forwards`;
    conf.style.animationDelay = `${Math.random() * 0.3}s`;
    confettiRoot.appendChild(conf);
  }

  setTimeout(() => document.body.removeChild(confettiRoot), 2600);
}

function spinWheel() {
  if (isSpinning || !options.length) return;
  isSpinning = true;
  spinBtn.disabled = true;
  const segmentCount = options.length;
  const randomIndex = Math.floor(Math.random() * segmentCount);
  const sliceAngle = 360 / segmentCount;
  const targetAngle = 360 * (3 + Math.random()) + (360 - randomIndex * sliceAngle - sliceAngle / 2);
  const start = performance.now();
  const duration = 3400;
  const initialRotation = rotation * (180 / Math.PI);
  const endRotation = initialRotation + targetAngle;

  playSpinSound();

  function animate(timestamp) {
    const elapsed = timestamp - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = initialRotation + (endRotation - initialRotation) * eased;
    rotation = (current * Math.PI) / 180;
    drawWheel();
    if (progress < 1) {
      animationId = requestAnimationFrame(animate);
    } else {
      isSpinning = false;
      spinBtn.disabled = false;
      rotation %= Math.PI * 2;
      const selected = getSelectedOption();
      resultText.textContent = selected ? `You should choose: ${selected}` : 'Try again with more options.';
      createConfetti();
    }
  }

  animationId = requestAnimationFrame(animate);
}

function getSelectedOption() {
  if (!options.length) return null;
  const normalized = ((rotation % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  const selectedAngle = (2 * Math.PI - normalized + Math.PI / 2) % (2 * Math.PI);
  const segmentAngle = (2 * Math.PI) / options.length;
  const index = Math.floor(selectedAngle / segmentAngle) % options.length;
  return options[index];
}

optionInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    addOption();
  }
});
addOptionBtn.addEventListener('click', addOption);
clearAllBtn.addEventListener('click', clearOptions);
spinBtn.addEventListener('click', spinWheel);

window.addEventListener('resize', () => {
  resizeCanvas();
  drawWheel();
});

loadOptions();
updateOptionList();
resizeCanvas();
requestAnimationFrame(drawWheel);
