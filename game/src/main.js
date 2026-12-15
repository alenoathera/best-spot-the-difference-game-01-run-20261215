import { attachInputHandlers } from './input.js';
import { TwinSceneRenderer } from './render.js';
import {
  applyHint,
  computeStars,
  createGameState,
  evaluateSpotClick,
  getAccuracyPercent,
  getRemainingCount,
  tickGameState,
} from './rules.js';
import { SCENES } from './scenes/index.js';
import { buildShotPreset, parseLaunchParams } from './shots.js';
import { SoundEngine } from './sound.js';

const dom = {
  leftCanvas: document.getElementById('canvas-left'),
  rightCanvas: document.getElementById('canvas-right'),
  hudLevelName: document.getElementById('hud-level-name'),
  hudRemaining: document.getElementById('hud-remaining'),
  hudFoundOf: document.getElementById('hud-found-of'),
  hudPips: document.getElementById('hud-pips'),
  statTimerBox: document.getElementById('stat-timer-box'),
  hudTimer: document.getElementById('hud-timer'),
  hudStreak: document.getElementById('hud-streak'),
  hudScore: document.getElementById('hud-score'),
  hudFeedback: document.getElementById('hud-feedback'),
  hudSeed: document.getElementById('hud-seed'),
  hintCooldown: document.getElementById('hint-cooldown'),
  muteLabel: document.getElementById('mute-label'),
  btnLevels: document.getElementById('btn-levels'),
  btnMute: document.getElementById('btn-mute'),
  btnHint: document.getElementById('btn-hint'),
  btnRestart: document.getElementById('btn-restart'),
  overlayTitle: document.getElementById('overlay-title'),
  levelGrid: document.getElementById('level-grid'),
  btnPlaySelected: document.getElementById('btn-play-selected'),
  overlayEnd: document.getElementById('overlay-end'),
  endBadge: document.getElementById('end-badge'),
  endHeading: document.getElementById('end-heading'),
  endStars: document.getElementById('end-stars'),
  endFound: document.getElementById('end-found'),
  endTime: document.getElementById('end-time'),
  endAccuracy: document.getElementById('end-accuracy'),
  endStreak: document.getElementById('end-streak'),
  endScore: document.getElementById('end-score'),
  endHints: document.getElementById('end-hints'),
  btnNextLevel: document.getElementById('btn-next-level'),
  btnReplay: document.getElementById('btn-replay'),
  btnToMenu: document.getElementById('btn-to-menu'),
};

const sound = new SoundEngine();
const renderer = new TwinSceneRenderer(dom.leftCanvas, dom.rightCanvas);
const launch = parseLaunchParams(window.location.search);

let selectedLevelIndex = launch.level;
let state = createGameState(selectedLevelIndex, launch.seed, 'title');
let isFrozenShot = false;
let frozenAnimTime = 0;

function formatClock(seconds) {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function renderLevelCards() {
  dom.levelGrid.innerHTML = '';
  SCENES.forEach((scene, idx) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `level-card${idx === selectedLevelIndex ? ' selected' : ''}`;
    card.innerHTML = `
      <div class="level-card-top">
        <span class="level-card-title">${scene.levelNumber}. ${scene.name}</span>
        <span class="level-card-diff">${scene.difficulty}</span>
      </div>
      <div class="level-card-desc">${scene.description}</div>
      <div class="level-card-meta">
        <span>${scene.targetCount} differences</span>
        <span>${formatClock(scene.timeLimit)} timer</span>
      </div>
    `;
    card.addEventListener('click', () => {
      selectedLevelIndex = idx;
      renderLevelCards();
    });
    card.addEventListener('dblclick', () => {
      selectedLevelIndex = idx;
      startLevel(idx);
    });
    dom.levelGrid.appendChild(card);
  });
}

function syncHud() {
  const total = state.differences.length;
  const remaining = getRemainingCount(state);
  const found = total - remaining;

  dom.hudLevelName.textContent = `Lv.${state.scene.levelNumber} · ${state.scene.name}`;
  dom.hudRemaining.textContent = String(remaining);
  dom.hudFoundOf.textContent = `${found} / ${total} found`;
  dom.hudTimer.textContent = formatClock(state.timeLeft);
  dom.hudStreak.textContent = `${Math.max(1, state.streak)}x`;
  dom.hudScore.textContent = state.score.toLocaleString('en-US');
  dom.hudSeed.textContent = `Seed #${state.seed}`;

  dom.statTimerBox.classList.toggle('warn', state.timeLeft <= 25 && state.timeLeft > 10);
  dom.statTimerBox.classList.toggle('danger', state.timeLeft <= 10);

  dom.hudFeedback.textContent = state.lastMessage;
  dom.hudFeedback.className = `feedback-banner ${state.lastMessageTone}`;

  // Rebuild or update difference pips
  if (dom.hudPips.childElementCount !== total) {
    dom.hudPips.innerHTML = '';
    for (let i = 0; i < total; i++) {
      const pip = document.createElement('span');
      pip.className = 'pip';
      dom.hudPips.appendChild(pip);
    }
  }
  const pips = dom.hudPips.children;
  for (let i = 0; i < total; i++) {
    pips[i].classList.toggle('found', i < found);
  }

  // Hint button cooldown display
  if (state.hintCooldown > 0) {
    dom.btnHint.disabled = true;
    dom.hintCooldown.textContent = `(${Math.ceil(state.hintCooldown)}s)`;
  } else {
    dom.btnHint.disabled = state.status !== 'playing';
    dom.hintCooldown.textContent = '';
  }

  dom.muteLabel.textContent = sound.muted ? 'Muted' : 'SFX On';
}

function showEndModal() {
  const total = state.differences.length;
  const found = total - getRemainingCount(state);
  const won = state.status === 'won';
  const stars = computeStars(state);

  dom.endBadge.textContent = won ? 'SCENE CLEARED' : 'TIME EXPIRED';
  dom.endHeading.textContent = won
    ? stars === 3
      ? 'Master Observer!'
      : 'Sharp Eyes!'
    : 'Out of Time';

  let starHtml = '';
  for (let i = 0; i < 3; i++) {
    starHtml += i < stars ? '&#9733;' : '<span class="star-empty">&#9733;</span>';
  }
  dom.endStars.innerHTML = starHtml;

  dom.endFound.textContent = `${found} / ${total}`;
  dom.endTime.textContent = formatClock(state.timeLeft);
  dom.endAccuracy.textContent = `${getAccuracyPercent(state)}%`;
  dom.endStreak.textContent = `${Math.max(1, state.bestStreak)}x`;
  dom.endScore.textContent = state.score.toLocaleString('en-US');
  dom.endHints.textContent = String(state.hintsUsed);

  const hasNext = state.levelIndex < SCENES.length - 1;
  dom.btnNextLevel.textContent = hasNext ? 'Next Scene' : 'Play From Lv.1';
  dom.overlayEnd.classList.remove('hidden');
}

function startLevel(index) {
  isFrozenShot = false;
  selectedLevelIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  state = createGameState(selectedLevelIndex, launch.seed, 'playing');
  dom.overlayTitle.classList.add('hidden');
  dom.overlayEnd.classList.add('hidden');
  syncHud();
}

function openTitleOverlay() {
  isFrozenShot = false;
  if (state.status === 'playing') {
    state.status = 'title';
  }
  renderLevelCards();
  dom.overlayEnd.classList.add('hidden');
  dom.overlayTitle.classList.remove('hidden');
}

function handleSpotAttempt(x, y, panelSide) {
  const outcome = evaluateSpotClick(state, x, y, panelSide);
  if (outcome.kind === 'hit') {
    sound.playFind(outcome.streak);
  } else if (outcome.kind === 'won') {
    sound.playVictory();
    showEndModal();
  } else if (outcome.kind === 'miss') {
    sound.playMiss();
  } else if (outcome.kind === 'lost') {
    sound.playTimeUp();
    showEndModal();
  }
  syncHud();
}

function handleHint() {
  const hint = applyHint(state);
  if (hint) {
    sound.playHint();
    syncHud();
  }
}

function handleToggleMute() {
  sound.toggleMute();
  syncHud();
}

const updateKeyboardCursor = attachInputHandlers({
  leftCanvas: dom.leftCanvas,
  rightCanvas: dom.rightCanvas,
  getState: () => state,
  onSpotAttempt: handleSpotAttempt,
  onHint: handleHint,
  onRestart: () => startLevel(selectedLevelIndex),
  onToggleLevels: () => {
    if (dom.overlayTitle.classList.contains('hidden')) {
      openTitleOverlay();
    } else {
      startLevel(selectedLevelIndex);
    }
  },
  onToggleMute: handleToggleMute,
});

dom.btnLevels.addEventListener('click', openTitleOverlay);
dom.btnMute.addEventListener('click', handleToggleMute);
dom.btnHint.addEventListener('click', handleHint);
dom.btnRestart.addEventListener('click', () => startLevel(selectedLevelIndex));
dom.btnPlaySelected.addEventListener('click', () => startLevel(selectedLevelIndex));
dom.btnReplay.addEventListener('click', () => startLevel(selectedLevelIndex));
dom.btnToMenu.addEventListener('click', openTitleOverlay);
dom.btnNextLevel.addEventListener('click', () => {
  const nextIndex = state.levelIndex < SCENES.length - 1 ? state.levelIndex + 1 : 0;
  startLevel(nextIndex);
});

// Initialize either a deterministic ?shot= state or the interactive title screen.
const preset = buildShotPreset(launch.shot, launch.seed);
if (preset) {
  state = preset.state;
  selectedLevelIndex = state.levelIndex;
  isFrozenShot = true;
  frozenAnimTime = preset.animTime;
  renderLevelCards();
  syncHud();
  if (preset.overlay === 'title') {
    dom.overlayTitle.classList.remove('hidden');
  } else if (preset.overlay === 'end') {
    showEndModal();
  }
  renderer.render(state, frozenAnimTime);
} else {
  renderLevelCards();
  dom.overlayTitle.classList.remove('hidden');
  syncHud();
  renderer.render(state, 0);
}

let lastFrameMs = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;

  if (!isFrozenShot) {
    updateKeyboardCursor(state, dt);
    const expired = tickGameState(state, dt);
    if (expired) {
      sound.playTimeUp();
      showEndModal();
    }
    syncHud();
    renderer.render(state, nowMs / 1000);
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
