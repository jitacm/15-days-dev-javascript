"use strict";
const get = (id) => document.getElementById(id);
const canvas = get("canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
let original = null;
function validateImage(file) {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw Error("Select a PNG, JPEG or WebP file.");
  if (!file.size || file.size > 10 * 1024 * 1024) throw Error("Select a non-empty file up to 10 MiB.");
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
    bitmap = await createImageBitmap(file).catch(() => { throw Error("Cannot decode this file. Choose another image."); });
    if (bitmap.width * bitmap.height > 12000000 || Math.max(bitmap.width, bitmap.height) > 8192) throw Error("Resize to 12 megapixels or less with neither side above 8,192 pixels.");
    displayImage(bitmap, file);
  } catch (error) { get("error").textContent = error.message; }
  finally {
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
function updateImageInfo(file) {
  get("info").textContent = file.name + " · " + canvas.width + " × " + canvas.height + " px · " + file.size.toLocaleString() + " bytes";
}
function displayImage(bitmap, file) {
  drawImageToCanvas(bitmap);
  updateImageInfo(file);
  get("empty").hidden = true;
  canvas.hidden = false;
  get("choose").textContent = "Replace Image";
  resetImage();
}
function applyGrayscale(r, g, b) { return Math.round(0.299 * r + 0.587 * g + 0.114 * b); }
function applySepia(r, g, b) {
  return [0.393 * r + 0.769 * g + 0.189 * b, 0.349 * r + 0.686 * g + 0.168 * b, 0.272 * r + 0.534 * g + 0.131 * b];
}
function adjustBrightness() {
  const amount = Number(get("brightness").value);
  get("value").textContent = amount;
  const frame = new ImageData(new Uint8ClampedArray(original.data), canvas.width, canvas.height);
  const data = frame.data;
  const gray = get("gray").checked;
  const sepia = get("sepia").checked;
  for (let i = 0; i < data.length; i += 4) {
    if (gray) {
      data[i] = data[i + 1] = data[i + 2] = applyGrayscale(data[i], data[i + 1], data[i + 2]);
    } else if (sepia) {
      const [r, g, b] = applySepia(data[i], data[i + 1], data[i + 2]);
      data[i] = r; data[i + 1] = g; data[i + 2] = b;
    }
    data[i] += amount; data[i + 1] += amount; data[i + 2] += amount;
  }
  context.putImageData(frame, 0, 0);
}
function resetImage() {
  get("brightness").value = 0;
  get("gray").checked = false;
  get("sepia").checked = false;
  get("value").textContent = "0";
  context.putImageData(original, 0, 0);
}
function downloadImage() {
  canvas.toBlob((blob) => {
    if (!blob) { get("error").textContent = "Export failed. Try a smaller file."; return; }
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
get("gray").addEventListener("change", () => { if (get("gray").checked) get("sepia").checked = false; adjustBrightness(); });
get("sepia").addEventListener("change", () => { if (get("sepia").checked) get("gray").checked = false; adjustBrightness(); });
get("reset").addEventListener("click", resetImage);
get("download").addEventListener("click", downloadImage);