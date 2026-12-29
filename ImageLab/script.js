"use strict";
const get = (id) => document.getElementById(id);

const canvas = get("canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
let original = null;
// The source pixels after any turns, before colour adjustments.
let turned = null;
let source = null;
function validateImage(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type))
    throw Error("Select a PNG, JPEG or WebP file.");
  if (!file.size || file.size > 10 * 1024 * 1024)
    throw Error("Select a non-empty file up to 10 MiB.");
}
async function loadImage() {
  const file = get("file").files[0];
  if (!file) return;
  get("file").value = "";
  get("error").textContent = "";
  get("choose").disabled = true;
  get("tools").disabled = true;
  let bitmap;
  try {
    validateImage(file);
    bitmap = await createImageBitmap(file).catch(() => {
      throw Error("Cannot decode this file. Choose another image.");
    });
    if (
      bitmap.width * bitmap.height > 12000000 ||
      Math.max(bitmap.width, bitmap.height) > 8192
    )
      throw Error(
        "Resize to 12 megapixels or less with neither side above 8,192 pixels.",
      );
    displayImage(bitmap, file);
  } catch (error) {
    get("error").textContent = error.message;
  } finally {
    if (bitmap) bitmap.close();
    get("choose").disabled = false;
    get("tools").disabled = !original;
  }
}
function drawImageToCanvas(bitmap) {
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  context.drawImage(bitmap, 0, 0);
  original = context.getImageData(0, 0, canvas.width, canvas.height);
}
function updateImageInfo() {
  get("info").textContent =
    source.name +
    " · " +
    canvas.width +
    " × " +
    canvas.height +
    " px · " +
    source.size.toLocaleString() +
    " bytes";
}
function displayImage(bitmap, file) {
  drawImageToCanvas(bitmap);
  source = file;
  get("empty").hidden = true;
  canvas.hidden = false;
  get("choose").textContent = "Replace Image";
  resetImage();
}
function applyGrayscale(r, g, b) {
  return Math.round(0.299 * r + 0.587 * g + 0.114 * b);
}
function adjustBrightness() {
  const amount = Number(get("brightness").value);
  get("value").textContent = amount;
  // Always work from a fresh copy. Alpha is the fourth byte and stays untouched.
  const frame = new ImageData(
    new Uint8ClampedArray(turned.data),
    turned.width,
    turned.height,
  );
  const data = frame.data;
  const gray = get("gray").checked;
  for (let i = 0; i < data.length; i += 4) {
    if (gray)
      data[i] =
        data[i + 1] =
        data[i + 2] =
          applyGrayscale(data[i], data[i + 1], data[i + 2]);
    data[i] += amount;
    data[i + 1] += amount;
    data[i + 2] += amount;
  }
  showFrame(frame);
}
function showFrame(frame) {
  if (canvas.width !== frame.width || canvas.height !== frame.height) {
    canvas.width = frame.width;
    canvas.height = frame.height;
  }
  context.putImageData(frame, 0, 0);
  updateImageInfo();
}
function turnImage(event) {
  turned = transformPixels(turned, event.currentTarget.dataset.turn);
  adjustBrightness();
}
function resetImage() {
  get("brightness").value = 0;
  get("gray").checked = false;
  get("value").textContent = "0";
  turned = original;
  showFrame(original);
}
function downloadImage() {
  canvas.toBlob((blob) => {
    if (!blob) {
      get("error").textContent = "Export failed. Try a smaller file.";
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "ImageLab.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }, "image/png");
}
get("choose").addEventListener("click", () => get("file").click());
get("file").addEventListener("change", loadImage);
get("brightness").addEventListener("input", adjustBrightness);
get("gray").addEventListener("change", adjustBrightness);
for (const button of document.querySelectorAll("[data-turn]"))
  button.addEventListener("click", turnImage);
get("reset").addEventListener("click", resetImage);
get("download").addEventListener("click", downloadImage);
