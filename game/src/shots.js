import { applyHint, createGameState, getRemainingCount } from './rules.js';

export function parseLaunchParams(search = '') {
  const params = new URLSearchParams(search);
  const rawSeed = Number(params.get('seed'));
  const seed = Number.isFinite(rawSeed) && rawSeed > 0 ? Math.floor(rawSeed) : 1;
  const shot = params.get('shot') || '';
  const rawLevel = Number(params.get('level'));
  const level = Number.isFinite(rawLevel) && rawLevel >= 1 ? Math.floor(rawLevel) - 1 : 0;
  return { seed, shot, level };
}

/**
 * Configures deterministic screenshot states for ?shot=cover|title|hard|end.
 * Returns null during normal interactive play.
 */
export function buildShotPreset(shot, seed) {
  if (!shot) return null;

  if (shot === 'title') {
    const state = createGameState(0, seed, 'title');
    return { state, overlay: 'title', animTime: 0.4 };
  }

  if (shot === 'cover') {
    // Mid-hunt Harbor Lighthouse: 3 found markers spread across sky, lighthouse, and pier; 5 remaining.
    const state = createGameState(1, seed, 'playing');
    const coverIndices = [1, 3, 7].filter((i) => i < state.differences.length);
    for (const idx of coverIndices) {
      state.differences[idx].found = true;
    }
    const lastFound = state.differences[coverIndices[coverIndices.length - 1]];
    state.hits = coverIndices.length;
    state.clicks = coverIndices.length;
    state.streak = coverIndices.length;
    state.bestStreak = coverIndices.length;
    state.score = 900;
    state.timeLeft = 68;
    state.elapsed = 37;
    state.lastMessage = `Found: ${lastFound.label} (+450) · ${getRemainingCount(state)} left`;
    state.lastMessageTone = 'hit';
    return { state, overlay: 'none', animTime: 1.2 };
  }

  if (shot === 'hard') {
    // Master level (Astronomer's Observatory): 4 well-spaced found spots, 8 left, clear hint region, low timer.
    const state = createGameState(3, seed, 'playing');
    const hardIndices = [0, 1, 3, 10].filter((i) => i < state.differences.length);
    for (const idx of hardIndices) {
      state.differences[idx].found = true;
    }
    state.hits = hardIndices.length;
    state.clicks = hardIndices.length + 1;
    state.streak = 2;
    state.bestStreak = 3;
    state.score = 1050;
    state.timeLeft = 24;
    state.elapsed = 111;
    applyHint(state);
    return { state, overlay: 'none', animTime: 0.85 };
  }

  if (shot === 'end') {
    // Completed Parlor scene with all 6 differences marked and results modal open.
    const state = createGameState(0, seed, 'won');
    for (const diff of state.differences) {
      diff.found = true;
    }
    state.hits = state.differences.length;
    state.clicks = state.differences.length + 1;
    state.streak = 4;
    state.bestStreak = 4;
    state.timeLeft = 44;
    state.elapsed = 46;
    state.score = 2610;
    state.lastMessage = 'Scene cleared! +660 time bonus';
    state.lastMessageTone = 'hit';
    return { state, overlay: 'end', animTime: 1.0 };
  }

  return null;
}
