"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { transformPixels } = require("../transform.js");

// Each pixel gets its own colour and alpha so that any mix-up shows.
const pixel = (id) => [id, id + 50, id + 100, id * 40];
const image = (width, height, ids) => ({
  width,
  height,
  data: new Uint8ClampedArray(ids.flatMap(pixel)),
});
const source = () => image(3, 2, [1, 2, 3, 4, 5, 6]);
const apply = (names, start = source()) => names.reduce(transformPixels, start);

test("quarter turns swap the sides and move every pixel", () => {
  assert.deepEqual(apply(["right"]), image(2, 3, [4, 1, 5, 2, 6, 3]));
  assert.deepEqual(apply(["left"]), image(2, 3, [3, 6, 2, 5, 1, 4]));
});

test("flips mirror columns or rows", () => {
  assert.deepEqual(apply(["horizontal"]), image(3, 2, [3, 2, 1, 6, 5, 4]));
  assert.deepEqual(apply(["vertical"]), image(3, 2, [4, 5, 6, 1, 2, 3]));
});

test("repeated steps return to the starting pixels", () => {
  for (const names of [
    ["right", "right", "right", "right"],
    ["left", "right"],
    ["horizontal", "horizontal"],
    ["vertical", "vertical"],
  ])
    assert.deepEqual(apply(names), source(), names.join());
});

test("two quarter turns equal both flips", () => {
  assert.deepEqual(apply(["right", "right"]), apply(["horizontal", "vertical"]));
});

test("single rows and single pixels work", () => {
  assert.deepEqual(apply(["right"], image(3, 1, [1, 2, 3])), image(1, 3, [1, 2, 3]));
  assert.deepEqual(apply(["left"], image(1, 1, [5])), image(1, 1, [5]));
});

test("the source buffer is not changed", () => {
  const start = source();
  apply(["right"], start);
  assert.deepEqual(start, source());
});

test("invalid requests are refused", () => {
  assert.throws(() => apply(["diagonal"]), /Unknown transform/);
  assert.throws(() => apply(["toString"]), /Unknown transform/);
  assert.throws(() => transformPixels({ ...source(), width: 4 }, "left"), /does not match/);
});
