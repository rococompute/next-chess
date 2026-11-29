import assert from "node:assert/strict";
import { test } from "node:test";
import { Chess } from "chess.js";

test("the pinned rules engine is available offline", () => {
  const game = new Chess();
  assert.equal(game.moves().length, 20);
  game.move("e4");
  assert.equal(game.turn(), "b");
});
