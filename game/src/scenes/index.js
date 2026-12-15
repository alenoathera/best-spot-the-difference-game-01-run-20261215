import { pickSubsetWithRng } from '../rng.js';
import { parlorScene } from './parlor.js';
import { harborScene } from './harbor.js';
import { conservatoryScene } from './conservatory.js';
import { observatoryScene } from './observatory.js';

export const SCENES = [
  parlorScene,
  harborScene,
  conservatoryScene,
  observatoryScene,
];

export function getSceneById(id) {
  return SCENES.find((scene) => scene.id === id) ?? SCENES[0];
}

export function getSceneByIndex(index) {
  const safe = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  return SCENES[safe];
}

/**
 * Selects a deterministic set of differences for the scene using `rng`
 * and builds the `diffFlags` map used to render Panel B.
 */
export function buildLevelDifferences(scene, rng) {
  const selected = pickSubsetWithRng(scene.differences, scene.targetCount, rng);
  const diffFlags = {};
  for (const diff of selected) {
    diffFlags[diff.id] = true;
  }
  return {
    differences: selected.map((d) => ({ ...d, found: false })),
    diffFlags,
  };
}
