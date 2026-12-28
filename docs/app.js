"use strict";

const $ = (id) => document.getElementById(id);
function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}
const steps = [$("step-1"), $("step-2"), $("step-3")];
let result = null, isSample = false;

$("notice").textContent = RULES.notice;
RULES.signs.forEach((sign) => {
  const box = el("input", { type: "checkbox", value: sign.id, id: `sign-${sign.id}` });
  $(sign.group === "injury" ? "signs-injury" : sign.level === "emergency" ? "signs-emergency" : "signs-other").append(el("label", {}, box, el("span", {}, sign.label)));
});
const ticked = () => [...document.querySelectorAll("#step-1 input:checked")].map((box) => box.value);

function show(number, focus = true) {
  steps.forEach((step, i) => { step.hidden = i !== number; });
  [...document.querySelectorAll(".progress li")].forEach((li, i) => {
    li.className = i < number ? "done" : "";
    if (i === number) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
  });
  if (focus) {
    const heading = steps[number].querySelector("h2");
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    document.querySelector(".progress").scrollIntoView({ block: "start" });
  }
}
function adviceBox(level, signs) {
  const [heading, words] = RULES.advice[level];
  const box = el("div", { class: `advice ${level}` }, el("h2", {}, heading), el("p", {}, words));
  if (signs.length) box.append(el("p", {}, `Because of: ${signs.map((id) => SIGNS[id].label.toLowerCase()).join("; ")}.`));
  return box;
}

$("step-1").addEventListener("change", () => $("stop").replaceChildren());
$("step-1").addEventListener("submit", (event) => {
  event.preventDefault();
  const serious = ticked().filter((id) => SIGNS[id].level === "emergency");
  if (serious.length) $("stop").replaceChildren(adviceBox("emergency", serious)); else show(1);
});

/* ---------- Photo ---------- */
let photoUrl = null;
async function setPhoto(file) {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoUrl = null;
  $("photo-view").hidden = true;
  $("photo-note").textContent = "";
  if (!file) return;
  try {
    const problems = await photoProblems(file);
    photoUrl = URL.createObjectURL(file);
    $("photo-view").src = photoUrl;
    $("photo-view").alt = isSample ? "Drawing of a red, flaky patch, made for this sample" : "Your photo";
    $("photo-view").hidden = false;
    $("photo-note").textContent = problems.join(" ") || "The photo looks clear enough to use.";
  } catch {
    $("photo-note").textContent = "This photo could not be opened. Try a JPEG or PNG file.";
  }
}
$("photo").addEventListener("change", () => { isSample = false; setPhoto($("photo").files[0]); });

let earlierUrl = null;
$("earlier").addEventListener("change", () => {
  if (earlierUrl) URL.revokeObjectURL(earlierUrl);
  earlierUrl = $("earlier").files[0] ? URL.createObjectURL($("earlier").files[0]) : null;
});

/* ---------- Summary ---------- */
const FIELDS = [["where", "Where"], ["since", "Started"], ["words", "In my words"], ["tried", "Tried or changed"]];
$("step-2").addEventListener("submit", (event) => {
  event.preventDefault();
  if (!$("words").value.trim()) { $("words").value = ""; $("words").reportValidity(); return; }
  const found = checkDescription(FIELDS.map(([id]) => $(id).value).join(". "));
  const signs = [...new Set([...ticked(), ...found.signs])];
  result = { level: worst(signs.map((id) => SIGNS[id].level)), signs };
  $("advice").replaceChildren(adviceBox(result.level, signs));
  $("summary").replaceChildren(el("dl", {}, ...FIELDS.filter(([id]) => $(id).value.trim())
    .flatMap(([id, label]) => [el("dt", {}, label), el("dd", {}, $(id).value.trim())])));
  const photos = [[earlierUrl, "Your earlier photo", $("earlier-date").value.trim() || "Earlier"], [photoUrl, $("photo-view").alt, "Now"]].filter(([url]) => url);
  $("summary").append(el("div", { class: "photos" }, ...photos.map(([src, alt, caption]) =>
    el("figure", {}, el("img", { src, alt }), el("figcaption", {}, caption)))));
  $("reminder").hidden = !["none", "soon"].includes(result.level);
  $("example-ai").hidden = !isSample || result.level === "emergency";
  show(2);
});
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  el("a", { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("save").addEventListener("click", () => {
  const [heading, words] = RULES.advice[result.level];
  const lines = [`Skin concern summary, ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`, ""];
  FIELDS.filter(([id]) => $(id).value.trim()).forEach(([id, label]) => lines.push(`${label}: ${$(id).value.trim()}`));
  lines.push("", `Urgency check: ${heading}. ${words}`, ...result.signs.map((id) => `- ${SIGNS[id].label}`), "", "Questions to ask",
    ...[...$("ask").children].map((li) => `- ${li.textContent}`), "", RULES.notice);
  download("skin-concern-summary.txt", `${lines.join("\n")}\n`, "text/plain");
});
const isoDate = (date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
function daysFromNow(days) { const date = new Date(); date.setDate(date.getDate() + days); return isoDate(date); }
$("remind-date").min = daysFromNow(1);
$("remind").addEventListener("click", () => {
  if (!$("remind-date").value || !$("remind-date").reportValidity()) return;
  const stamp = `${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`;
  download("reminder.ics", ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Skin Concern Helper//EN", "BEGIN:VEVENT",
    `UID:${stamp}@skin-concern-helper`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${$("remind-date").value.replaceAll("-", "")}`,
    "SUMMARY:Check again and take a new photo", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n"), "text/calendar");
});
$("print").addEventListener("click", () => window.print());

function reset() {
  $("step-1").reset(); $("step-2").reset(); $("stop").replaceChildren();
  isSample = false;
  setPhoto(null);
  if (earlierUrl) URL.revokeObjectURL(earlierUrl);
  earlierUrl = null;
  $("remind-date").value = daysFromNow(14);
}
$("again").addEventListener("click", () => { reset(); show(0); });
document.querySelectorAll(".back").forEach((button) => button.addEventListener("click", () => show(steps.findIndex((s) => !s.hidden) - 1)));
$("sample").addEventListener("click", () => {
  reset();
  isSample = true;
  $("where").value = "Inside of the left elbow";
  $("since").value = "Ten days ago";
  $("words").value = "A dry, red patch that itches, mostly at night. It has not grown. No fever and no swelling.";
  $("tried").value = "Started a new soap the week before";
  show(1);
  // Drawing the picture through an image element also works when the page is opened as a file.
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = image.width; canvas.height = image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    try { canvas.toBlob((blob) => { if (isSample) setPhoto(blob); }); } catch { $("photo-note").textContent = "The sample photo needs the live page."; }
  };
  image.src = "sample.jpg";
});
$("remind-date").value = daysFromNow(14);
show(0, false);
