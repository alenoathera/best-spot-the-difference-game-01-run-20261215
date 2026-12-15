import { createRng } from './rng.js';
import { SCENES, buildLevelDifferences, getSceneByIndex } from './scenes/index.js';

export const WRONG_CLICK_PENALTY_SECONDS = 5;
export const HINT_COOLDOWN_SECONDS = 15;
export const HINT_DURATION_SECONDS = 5.5;
export const HIT_PADDING = 8;

function distSq(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

function matchDistanceSq(diff, x, y) {
  const radius = diff.r + HIT_PADDING;
  const rSq = radius * radius;
  let best = Infinity;
  const d1 = distSq(x, y, diff.x, diff.y);
  if (d1 <= rSq) best = d1;
  if (diff.altX !== undefined && diff.altY !== undefined) {
    const d2 = distSq(x, y, diff.altX, diff.altY);
    if (d2 <= rSq && d2 < best) best = d2;
  }
  return best;
}

function matchesDiff(diff, x, y) {
  return matchDistanceSq(diff, x, y) < Infinity;
}

export function createGameState(levelIndex, seed, initialStatus = 'playing') {
  const safeIndex = ((levelIndex % SCENES.length) + SCENES.length) % SCENES.length;
  const scene = getSceneByIndex(safeIndex);
  const levelSeed = (Number(seed) || 1) + safeIndex * 101;
  const rng = createRng(levelSeed);
  const { differences, diffFlags } = buildLevelDifferences(scene, rng);

  return {
    seed: Number(seed) || 1,
    levelIndex: safeIndex,
    scene,
    differences,
    diffFlags,
    status: initialStatus,
    timeLimit: scene.timeLimit,
    timeLeft: scene.timeLimit,
    elapsed: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    clicks: 0,
    hits: 0,
    hintsUsed: 0,
    hintCooldown: 0,
    activeHint: null,
    bursts: [],
    misses: [],
    cursor: { x: 300, y: 280, visible: false },
    pointer: { x: 300, y: 280, active: false, panel: 'left' },
    lastMessage: 'Find all subtle changes between the twin scenes.',
    lastMessageTone: 'neutral',
  };
}

export function getRemainingCount(state) {
  let remaining = 0;
  for (const diff of state.differences) {
    if (!diff.found) remaining++;
  }
  return remaining;
}

export function getAccuracyPercent(state) {
  if (state.clicks === 0) return 100;
  return Math.round((state.hits / state.clicks) * 100);
}

export function computeStars(state) {
  if (state.status !== 'won') return 0;
  const acc = getAccuracyPercent(state);
  if (acc >= 80 && state.hintsUsed <= 1 && state.timeLeft >= 20) return 3;
  if (acc >= 55 || state.timeLeft >= 8) return 2;
  return 1;
}

export function evaluateSpotClick(state, x, y, panelSide = 'left') {
  if (state.status !== 'playing') {
    return { kind: 'ignored' };
  }

  // Prefer the closest unfound difference before falling back to already-found rings.
  let bestDiff = null;
  let bestDistSq = Infinity;
  for (const diff of state.differences) {
    if (diff.found) continue;
    const dSq = matchDistanceSq(diff, x, y);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestDiff = diff;
    }
  }

  if (bestDiff) {
    const diff = bestDiff;
    diff.found = true;
    state.hits += 1;
    state.clicks += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const multiplier = Math.min(state.streak, 5);
    const points = 150 * multiplier;
    state.score += points;
    state.activeHint = null;

    state.bursts.push({
      x: diff.x,
      y: diff.y,
      label: diff.label,
      points,
      ttl: 1.25,
      maxTtl: 1.25,
    });

    const remaining = getRemainingCount(state);
    if (remaining === 0) {
      const timeBonus = Math.round(state.timeLeft) * 15;
      state.score += timeBonus;
      state.status = 'won';
      state.lastMessage = `Scene cleared! +${timeBonus} time bonus`;
      state.lastMessageTone = 'hit';
      return { kind: 'won', diff, points, timeBonus, streak: state.streak };
    }

    state.lastMessage = `Found: ${diff.label} (+${points})`;
    state.lastMessageTone = 'hit';
    return { kind: 'hit', diff, points, streak: state.streak, remaining };
  }

  // If no unfound difference matched, check already-found spots so re-clicking never penalizes.
  for (const diff of state.differences) {
    if (diff.found && matchesDiff(diff, x, y)) {
      state.lastMessage = `Already spotted: ${diff.label}`;
      state.lastMessageTone = 'neutral';
      return { kind: 'already_found', diff };
    }
  }

  state.clicks += 1;
  state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_CLICK_PENALTY_SECONDS);
  state.misses.push({
    x,
    y,
    panelSide,
    ttl: 0.75,
    maxTtl: 0.75,
  });

  if (state.timeLeft <= 0) {
    state.status = 'lost';
    state.lastMessage = 'Time expired! Try again.';
    state.lastMessageTone = 'miss';
    return { kind: 'lost' };
  }

  state.lastMessage = `No difference there! -${WRONG_CLICK_PENALTY_SECONDS}s penalty`;
  state.lastMessageTone = 'miss';
  return { kind: 'miss' };
}

export function applyHint(state) {
  if (state.status !== 'playing' || state.hintCooldown > 0) {
    return null;
  }
  const target = state.differences.find((d) => !d.found);
  if (!target) {
    return null;
  }

  // Offset the hint circle center so it pulses a general region rather than pinpointing the exact center.
  const angle = (state.hintsUsed * 2.1 + state.levelIndex * 1.3) % (Math.PI * 2);
  const offsetDist = 26;
  const cx = Math.max(82, Math.min(518, target.x + Math.cos(angle) * offsetDist));
  const cy = Math.max(82, Math.min(478, target.y + Math.sin(angle) * offsetDist));

  state.hintsUsed += 1;
  state.hintCooldown = HINT_COOLDOWN_SECONDS;
  state.activeHint = {
    cx,
    cy,
    r: 78,
    ttl: HINT_DURATION_SECONDS,
    maxTtl: HINT_DURATION_SECONDS,
  };
  state.lastMessage = 'Hint active: inspect the pulsing amber region.';
  state.lastMessageTone = 'hint';
  return state.activeHint;
}

export function tickGameState(state, dt) {
  if (state.bursts.length > 0) {
    for (const b of state.bursts) b.ttl -= dt;
    state.bursts = state.bursts.filter((b) => b.ttl > 0);
  }
  if (state.misses.length > 0) {
    for (const m of state.misses) m.ttl -= dt;
    state.misses = state.misses.filter((m) => m.ttl > 0);
  }

  if (state.status !== 'playing') {
    return false;
  }

  state.elapsed += dt;
  state.timeLeft = Math.max(0, state.timeLeft - dt);

  if (state.hintCooldown > 0) {
    state.hintCooldown = Math.max(0, state.hintCooldown - dt);
  }
  if (state.activeHint) {
    state.activeHint.ttl -= dt;
    if (state.activeHint.ttl <= 0) {
      state.activeHint = null;
    }
  }

  if (state.timeLeft <= 0) {
    state.status = 'lost';
    state.lastMessage = 'Time expired! Inspect what remained or try again.';
    state.lastMessageTone = 'miss';
    return true;
  }
  return false;
}
