import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInitialRacks,
  clampAndCollideActor,
  computeAccuracy,
  determineWinner,
  doesItemMatchSlot,
  ensurePromptItemsOnRacks,
  evaluateGrab,
  findNearestRack,
  formatTime,
  generatePrompt,
  getMallObstacles,
} from './rules';
import { ActivePrompt, DIFFICULTY_CONFIGS } from './types';

function makeSeededRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

test('formatTime formats countdown mm:ss cleanly', () => {
  assert.equal(formatTime(75), '1:15');
  assert.equal(formatTime(60), '1:00');
  assert.equal(formatTime(9.2), '0:10');
  assert.equal(formatTime(0), '0:00');
  assert.equal(formatTime(-5), '0:00');
});

test('generatePrompt respects difficulty size and color matching rules', () => {
  const rng = makeSeededRng(42);
  const easy = generatePrompt('easy', 1, rng);
  assert.equal(easy.slots.length, DIFFICULTY_CONFIGS.easy.promptSize);
  assert.equal(easy.matchColor, false);
  assert.ok(easy.slots.every((s) => s.color === null));

  const normal = generatePrompt('normal', 1, rng);
  assert.equal(normal.slots.length, DIFFICULTY_CONFIGS.normal.promptSize);
  assert.equal(normal.matchColor, true);
  assert.ok(normal.slots.every((s) => s.color !== null));

  const hard = generatePrompt('hard', 1, rng);
  assert.equal(hard.slots.length, DIFFICULTY_CONFIGS.hard.promptSize);
  assert.equal(hard.matchColor, true);
  assert.equal(new Set(hard.slots.map((s) => s.kind)).size, hard.slots.length);
});

test('evaluateGrab handles correct, duplicate, wrong, and set completion', () => {
  const prompt: ActivePrompt = {
    setNumber: 1,
    matchColor: true,
    slots: [
      { id: '1', kind: 'hoodie', color: 'red', collected: false },
      { id: '2', kind: 'jeans', color: 'blue', collected: false },
    ],
  };

  // Wrong color of right kind
  const wrongColor = evaluateGrab(prompt, { kind: 'hoodie', color: 'green' }, 'normal');
  assert.equal(wrongColor.outcome, 'wrong');
  assert.equal(wrongColor.pointsDelta, -DIFFICULTY_CONFIGS.normal.wrongPenalty);
  assert.equal(wrongColor.setCompleted, false);

  // Correct first item
  const correct1 = evaluateGrab(prompt, { kind: 'hoodie', color: 'red' }, 'normal');
  assert.equal(correct1.outcome, 'correct');
  assert.equal(correct1.pointsDelta, DIFFICULTY_CONFIGS.normal.correctPoints);
  assert.equal(correct1.setCompleted, false);
  assert.equal(correct1.updatedSlots[0].collected, true);

  // Duplicate pick of already collected item
  const after1: ActivePrompt = { ...prompt, slots: correct1.updatedSlots };
  const dup = evaluateGrab(after1, { kind: 'hoodie', color: 'red' }, 'normal');
  assert.equal(dup.outcome, 'duplicate');
  assert.equal(dup.pointsDelta, 0);

  // Final item completes the set with bonus
  const correct2 = evaluateGrab(after1, { kind: 'jeans', color: 'blue' }, 'normal');
  assert.equal(correct2.outcome, 'correct');
  assert.equal(correct2.setCompleted, true);
  assert.equal(
    correct2.pointsDelta,
    DIFFICULTY_CONFIGS.normal.correctPoints + DIFFICULTY_CONFIGS.normal.setBonus
  );
});

test('easy mode ignores color when evaluating match', () => {
  const prompt: ActivePrompt = {
    setNumber: 1,
    matchColor: false,
    slots: [
      { id: '1', kind: 'tshirt', color: null, collected: false },
      { id: '2', kind: 'cap', color: null, collected: false },
    ],
  };
  const res = evaluateGrab(prompt, { kind: 'tshirt', color: 'purple' }, 'easy');
  assert.equal(res.outcome, 'correct');
});

test('ensurePromptItemsOnRacks guarantees all needed items exist on active racks', () => {
  const rng = makeSeededRng(100);
  const racks = buildInitialRacks(rng);
  const p1 = generatePrompt('hard', 1, rng);
  const p2 = generatePrompt('hard', 1, rng);

  ensurePromptItemsOnRacks(racks, [p1, p2], rng);

  for (const prompt of [p1, p2]) {
    for (const slot of prompt.slots) {
      const found = racks.some(
        (r) => r.respawnTimer <= 0 && doesItemMatchSlot(r.item, slot)
      );
      assert.equal(found, true, `Expected rack for ${slot.kind} ${slot.color}`);
    }
  }
});

test('clampAndCollideActor keeps players outside central fountain and inside bounds', () => {
  const obstacles = getMallObstacles();
  const racks = buildInitialRacks(makeSeededRng(7));
  const fountain = obstacles.find((o) => o.id === 'fountain')!;
  const centerX = fountain.x + fountain.w / 2;
  const centerY = fountain.y + fountain.h / 2;

  const pushed = clampAndCollideActor(centerX, centerY, 8, obstacles, racks);
  const insideFountain =
    pushed.x > fountain.x &&
    pushed.x < fountain.x + fountain.w &&
    pushed.y > fountain.y &&
    pushed.y < fountain.y + fountain.h;
  assert.equal(insideFountain, false);

  const clamped = clampAndCollideActor(-50, 999, 8, obstacles, racks);
  assert.ok(clamped.x >= 24);
  assert.ok(clamped.y <= 282);
});

test('findNearestRack ignores respawning racks and returns closest active rack', () => {
  const racks = buildInitialRacks(makeSeededRng(12));
  const target = racks[0];
  target.respawnTimer = 0;
  assert.equal(findNearestRack(target.x + 10, target.y, racks, 28)?.id, target.id);
  target.respawnTimer = 2;
  assert.notEqual(findNearestRack(target.x + 10, target.y, racks, 28)?.id, target.id);
});

test('determineWinner and computeAccuracy return expected outcomes', () => {
  assert.equal(determineWinner(500, 300, 3, 2), 'player');
  assert.equal(determineWinner(200, 450, 2, 3), 'bot');
  assert.equal(determineWinner(300, 300, 4, 2), 'player');
  assert.equal(determineWinner(300, 300, 2, 2), 'draw');
  assert.equal(computeAccuracy(3, 1), 75);
  assert.equal(computeAccuracy(0, 0), 0);
});
