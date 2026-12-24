const test = require("node:test");
const assert = require("node:assert/strict");
const { createGame, shuffle } = require("../assets/scripts/game.js");

// Returns the positions of each value, for example { 1: [0, 7], ... }.
function positions(game) {
  return Object.groupBy(game.cards.keys(), (i) => game.cards[i].value);
}

test("deals six pairs, all face down", () => {
  const game = createGame();
  assert.equal(game.cards.length, 12);
  assert.ok(Object.values(positions(game)).every((p) => p.length === 2));
  assert.ok(game.cards.every((card) => card.state === "down"));
});

test("shuffle is fair and leaves its input alone", () => {
  const input = [1, 2, 3];
  const counts = {};
  // Walk evenly over every random outcome instead of sampling.
  for (const a of [0, 1, 2]) {
    for (const b of [0, 1]) {
      const rolls = [(a + 0.5) / 3, (b + 0.5) / 2];
      const key = shuffle(input, () => rolls.shift()).join("");
      counts[key] = (counts[key] || 0) + 1;
    }
  }
  assert.deepEqual(input, [1, 2, 3]);
  assert.deepEqual(Object.values(counts), [1, 1, 1, 1, 1, 1]);
});

test("clicking the same card twice does nothing", () => {
  const game = createGame();
  assert.equal(game.flip(0), "first");
  assert.equal(game.flip(0), "ignored");
  assert.equal(game.cards[0].state, "up");
  assert.equal(game.moves(), 0);
});

test("a move is two cards, and a miss turns both back", () => {
  const game = createGame();
  const { 1: [a], 2: [b] } = positions(game);
  game.flip(a);
  assert.equal(game.flip(b), "miss");
  assert.equal(game.moves(), 1);
  game.settle();
  assert.equal(game.cards[a].state, "down");
  assert.equal(game.cards[b].state, "down");
});

test("a quick third card closes the missed pair and stays open", () => {
  const game = createGame();
  const { 1: [a], 2: [b], 3: [c] } = positions(game);
  game.flip(a);
  game.flip(b);
  assert.equal(game.flip(c), "first");
  game.settle(); // a late timer must not close it
  assert.deepEqual([a, b, c].map((i) => game.cards[i].state), ["down", "down", "up"]);
});

test("a third card straight after a match is not swept up with it", () => {
  const game = createGame();
  const { 1: [a, b], 2: [c, d] } = positions(game);
  game.flip(a);
  assert.equal(game.flip(b), "match");
  assert.equal(game.flip(c), "first");
  assert.equal(game.cards[c].state, "up");
  assert.equal(game.flip(a), "ignored");
  assert.equal(game.flip(d), "match");
});

test("finding every pair wins", () => {
  const game = createGame();
  const results = Object.values(positions(game)).map(([a, b]) => {
    game.flip(a);
    return game.flip(b);
  });
  assert.deepEqual(results, ["match", "match", "match", "match", "match", "won"]);
  assert.equal(game.moves(), 6);
  assert.equal(game.found(), 6);
});
