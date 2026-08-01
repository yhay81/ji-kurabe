import { record } from "/common.js";

const storageKey = "ji-kurabe:compare";
const input = document.querySelector("#sample-input");
const samples = [...document.querySelectorAll("[data-sample]")];
const compareLink = document.querySelector("#compare-link");
let timer;

const readSelection = () => {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string").slice(0, 4) : [];
  } catch {
    return [];
  }
};

let selected = readSelection();
const renderSelection = () => {
  for (const button of document.querySelectorAll("[data-compare-toggle]")) {
    const active = selected.includes(button.dataset.font);
    button.setAttribute("aria-pressed", String(active));
    button.textContent = active ? "比較から外す" : "比較へ入れる";
  }
  if (compareLink) {
    compareLink.href = `/compare?fonts=${encodeURIComponent(selected.join(","))}`;
    compareLink.textContent = selected.length
      ? `${selected.length}書体を比較`
      : "比較トレーは空です";
    compareLink.toggleAttribute("aria-disabled", selected.length < 2);
  }
};

for (const button of document.querySelectorAll("[data-compare-toggle]")) {
  button.addEventListener("click", () => {
    const slug = button.dataset.font;
    if (!slug) return;
    if (selected.includes(slug)) selected = selected.filter((item) => item !== slug);
    else if (selected.length < 4) selected = [...selected, slug];
    localStorage.setItem(storageKey, JSON.stringify(selected));
    record("font_saved", slug);
    renderSelection();
  });
}

if (input) {
  input.addEventListener("input", () => {
    const value = input.value.trim() || input.dataset.fallback || "文字を見くらべる";
    for (const sample of samples) sample.textContent = value;
    clearTimeout(timer);
    timer = setTimeout(() => record("sample_changed"), 700);
  });
}

for (const form of document.querySelectorAll("[data-filter-form]")) {
  form.addEventListener("change", () => {
    record("filtered");
    form.requestSubmit();
  });
}

if (compareLink) compareLink.addEventListener("click", () => record("compared"));
renderSelection();
