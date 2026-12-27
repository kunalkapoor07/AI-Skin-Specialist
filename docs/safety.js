/* The same steps as safety.py, with the same rules. tests/test_site.py compares the two. */
"use strict";

const SIGNS = Object.fromEntries(RULES.signs.map((sign) => [sign.id, sign]));
const LEVELS = ["none", "soon", "urgent", "emergency"];
const worst = (levels) => levels.reduce((a, b) => (LEVELS.indexOf(b) > LEVELS.indexOf(a) ? b : a), "none");
const clean = (text) => text.replaceAll("\u2019", "'").toLowerCase().split(/\s+/).filter(Boolean).join(" ");

/* A sign denied just before it, as in "no fever", does not count. */
function hasSign(sign, text) {
  return sign.find.some((pattern) => [...text.matchAll(new RegExp(pattern, "gi"))].some((match) => {
    const before = text.slice(0, match.index).split(new RegExp(RULES.clause, "i")).at(-1);
    return sign.keeps_negation || !new RegExp(RULES.negation, "i").test(before);
  }));
}
function checkDescription(raw) {
  const text = clean(raw);
  const signs = RULES.signs.filter((sign) => hasSign(sign, text)).map((sign) => sign.id);
  return { level: worst(signs.map((id) => SIGNS[id].level)), signs };
}

/* ---------- Photo checks, as in photo.py ---------- */
const PHOTO = { side: 400, dark: 60, bright: 215, blur: 12, size: 512 };
async function photoProblems(file) {
  const bitmap = await createImageBitmap(file);
  const shortest = Math.min(bitmap.width, bitmap.height);
  const scale = Math.min(1, PHOTO.size / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  const w = canvas.width = Math.max(3, Math.round(bitmap.width * scale));
  const h = canvas.height = Math.max(3, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d", { willReadFrequently: true });
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, w, h);
  const data = context.getImageData(0, 0, w, h).data;
  const grey = new Float32Array(w * h);
  for (let i = 0; i < grey.length; i += 1) grey[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  const light = grey.reduce((a, b) => a + b, 0) / grey.length;
  let sum = 0, squares = 0, count = 0;
  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const i = y * w + x;
      const edge = Math.max(-128, Math.min(127, grey[i - 1] + grey[i + 1] + grey[i - w] + grey[i + w] - 4 * grey[i]));
      sum += edge; squares += edge * edge; count += 1;
    }
  }
  const detail = squares / count - (sum / count) ** 2;
  const problems = [];
  if (shortest < PHOTO.side) problems.push("The photo is small. Move closer or use the original file.");
  if (light < PHOTO.dark) problems.push("The photo is dark. Take it again near a window or lamp.");
  else if (light > PHOTO.bright) problems.push("The photo is very bright. Turn off the flash or step out of direct sun.");
  if (detail < PHOTO.blur) problems.push("The photo may be blurred. Hold the phone steady and tap the area to focus.");
  return problems;
}
