"use strict";

// For each output position, give the source position. w and h are source sizes.
const turns = {
  left: { swap: true, from: (x, y, w) => [w - 1 - y, x] },
  right: { swap: true, from: (x, y, w, h) => [y, h - 1 - x] },
  horizontal: { swap: false, from: (x, y, w) => [w - 1 - x, y] },
  vertical: { swap: false, from: (x, y, w, h) => [x, h - 1 - y] },
};

// Return a new pixel buffer. Whole RGBA pixels move, so no value is recalculated.
function transformPixels(image, name) {
  if (!Object.hasOwn(turns, name)) throw Error("Unknown transform: " + name);
  const { width: w, height: h } = image;
  if (image.data.length !== w * h * 4)
    throw Error("Pixel data does not match the image size.");
  const { swap, from } = turns[name];
  const width = swap ? h : w;
  const height = swap ? w : h;
  const source = new Uint32Array(image.data.buffer, image.data.byteOffset, w * h);
  const target = new Uint32Array(w * h);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const [sourceX, sourceY] = from(x, y, w, h);
      target[y * width + x] = source[sourceY * w + sourceX];
    }
  }
  return { width, height, data: new Uint8ClampedArray(target.buffer) };
}

if (typeof module !== "undefined") module.exports = { transformPixels };
