"use strict";

/* ---------- Данные ---------- */
const WORKS = [
  { name: "Строительство дома",   min: 380, max: 520, days: 1.2 },
  { name: "Капитальный ремонт",   min: 140, max: 200, days: 0.9 },
  { name: "Косметический ремонт", min: 60,  max: 90,  days: 0.4 },
  { name: "Фундамент",            min: 80,  max: 120, days: 0.3 },
  { name: "Кровля",               min: 35,  max: 55,  days: 0.25 },
  { name: "Фасад",                min: 45,  max: 70,  days: 0.35 }
];
const CURRENCY = "$";

const PROJECTS = [
  { title: "Дом 220 м², газоблок",      cat: "Дома",   year: 2025, color: "#b0452c", shape: "house" },
  { title: "Квартира 86 м², капремонт", cat: "Ремонт", year: 2025, color: "#4a6a80", shape: "flat" },
  { title: "Офис 140 м², open space",   cat: "Ремонт", year: 2024, color: "#6b7f5a", shape: "flat" },
  { title: "Коттедж 310 м², два этажа", cat: "Дома",   year: 2024, color: "#8a6a3b", shape: "house" },
  { title: "Фасад торгового центра",    cat: "Фасады", year: 2024, color: "#5b6770", shape: "facade" },
  { title: "Кровля частного дома",      cat: "Фасады", year: 2023, color: "#3d4d5c", shape: "house" }
];

const TITLES = { home: "Главная", services: "Услуги", portfolio: "Портфолио", about: "О нас", estimate: "Смета" };

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const easeOut = (p) => 1 - Math.pow(1 - p, 3);

$("#year").textContent = new Date().getFullYear();

/* ---------- Страницы и переход с «занавесом» ---------- */
const pages = $$(".page");
const curtain = $("#curtain");
const curtainTitle = $("#curtainTitle");
const IN_MS = 540;   /* сколько занавес закрывается */
const OUT_MS = 560;  /* сколько занавес открывается */

let current = null, busy = false, queued = null;

/* Элементам страницы назначаем класс .rise и порядковый номер для каскадного появления */
const RISE =
  ".wrap > :not(.grid):not(.facts):not(.hero):not(.two):not(.calc), " +
  ".hero > :not(.hero-copy), .hero-copy > *, .grid > *, .facts > *, .two > *, .calc > *";
pages.forEach((page) => {
  $$(RISE, page).forEach((el, i) => {
    el.classList.add("rise");
    el.style.setProperty("--i", Math.min(i, 9));
  });
});

const idFromHash = () => {
  const id = location.hash.slice(1);
  return TITLES[id] ? id : "home";
};

/* Мгновенно показать страницу */
function show(id) {
  pages.forEach((p) => {
    p.classList.remove("run");
    p.classList.toggle("active", p.dataset.page === id);
  });
  $$("[data-link]").forEach((a) => {
    if (a.dataset.link === id) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.title = `${TITLES[id]} — Опора`;
  scrollTo(0, 0);
  current = id;

  const page = $(`[data-page="${id}"]`);
  void page.offsetWidth;          /* перезапуск анимаций */
  page.classList.add("run");

  const heading = $("h1, h2", page);
  if (heading) { heading.setAttribute("tabindex", "-1"); heading.focus({ preventScroll: true }); }
}

/* Показать страницу с анимацией занавеса */
function go(id) {
  if (id === current) return;
  if (busy) { queued = id; return; }
  if (reduceMotion || current === null) { show(id); return; }

  busy = true;
  curtainTitle.textContent = TITLES[id];
  curtain.className = "curtain in";

  setTimeout(() => {
    show(id);
    curtain.className = "curtain out";

    setTimeout(() => {
      curtain.className = "curtain reset";
      void curtain.offsetWidth;
      curtain.className = "curtain";
      busy = false;
      if (queued && queued !== current) { const next = queued; queued = null; go(next); }
      else queued = null;
    }, OUT_MS);
  }, IN_MS);
}

addEventListener("hashchange", () => go(idFromHash()));
go(idFromHash());

/* ---------- Портфолио ---------- */
function projectArt(p) {
  const c = p.color;
  let shape = "";
  if (p.shape === "house") {
    shape = `<path d="M50 120V70L120 25L190 70V120Z" fill="${c}"/><rect x="105" y="85" width="30" height="35" fill="#f8f9f6"/><rect x="62" y="80" width="24" height="22" fill="#f8f9f6"/><rect x="154" y="80" width="24" height="22" fill="#f8f9f6"/>`;
  } else if (p.shape === "flat") {
    shape = `<rect x="30" y="30" width="180" height="90" fill="none" stroke="${c}" stroke-width="5"/><path d="M110 30V80H30M110 80H150V120M150 75H210" stroke="${c}" stroke-width="5" fill="none"/>`;
  } else {
    const windows = [0, 1, 2, 3, 4].map((i) =>
      `<rect x="${52 + i * 30}" y="40" width="20" height="26" fill="#f8f9f6"/><rect x="${52 + i * 30}" y="78" width="20" height="26" fill="#f8f9f6"/>`).join("");
    shape = `<rect x="40" y="25" width="160" height="95" fill="${c}"/>${windows}`;
  }
  return `<svg viewBox="0 0 240 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="240" height="150" fill="#d9dcd4"/><path d="M0 120H240" stroke="#14222e" stroke-width="3"/>${shape}</svg>`;
}

const filterBox = $("#filters"), projectBox = $("#projects");
const categories = ["Все", ...new Set(PROJECTS.map((p) => p.cat))];

function renderProjects(cat) {
  filterBox.innerHTML = categories
    .map((c) => `<button type="button" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join("");
  projectBox.innerHTML = PROJECTS
    .filter((p) => cat === "Все" || p.cat === cat)
    .map((p, i) => `<article class="box proj pop" style="animation-delay:${i * 60}ms">
        <div class="art">${projectArt(p)}</div>
        <div class="info"><h3>${p.title}</h3><small>${p.cat}, ${p.year} год</small></div>
      </article>`).join("");
}
filterBox.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-cat]");
  if (btn) renderProjects(btn.dataset.cat);
});
renderProjects("Все");

/* ---------- Смета ---------- */
const typeSel = $("#type"), sumEl = $("#sum"), areaInput = $("#area");
typeSel.innerHTML = WORKS.map((w, i) => `<option value="${i}">${w.name}</option>`).join("");

const money = (n) => (Math.round(n / 100) * 100).toLocaleString("ru-RU") + " " + CURRENCY;
let shown = [0, 0], raf = 0;

/* Плавное изменение суммы */
function tweenSum(lo, hi) {
  cancelAnimationFrame(raf);
  const from = shown.slice(), t0 = performance.now(), dur = reduceMotion ? 0 : 500;
  const step = (t) => {
    const p = dur ? Math.min((t - t0) / dur, 1) : 1, k = easeOut(p);
    shown = [from[0] + (lo - from[0]) * k, from[1] + (hi - from[1]) * k];
    sumEl.textContent = `${money(shown[0])} – ${money(shown[1])}`;
    if (p < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}

function calculate() {
  const area = Number(areaInput.value);
  const valid = area >= 10 && area <= 2000;
  areaInput.classList.toggle("invalid", !valid);
  $("#areaError").classList.toggle("show", !valid);
  if (!valid) {
    cancelAnimationFrame(raf); shown = [0, 0];
    sumEl.textContent = "—";
    $("#time").textContent = "";
    return;
  }
  const work = WORKS[Number(typeSel.value)];
  const level = Number($("#level").value);
  const extra = $$(".extra:checked").reduce((s, c) => s + Number(c.value), 1);
  tweenSum(area * work.min * level * extra, area * work.max * level * extra);

  const days = Math.max(5, Math.round(area * work.days * (level > 1 ? 1.15 : 1)));
  $("#time").textContent = "Ориентировочный срок: " + (days >= 45 ? `${Math.round(days / 30)} мес.` : `${days} дн.`);
}
$("#calcForm").addEventListener("input", calculate);
$("#calcForm").addEventListener("submit", (e) => e.preventDefault());
calculate();

/* Заявка */
$("#send").addEventListener("click", () => {
  const name = $("#nm").value.trim(), phone = $("#ph").value.trim();
  const ok = $("#ok");
  if (name.length < 2 || phone.replace(/\D/g, "").length < 9) {
    ok.textContent = "Введите имя и телефон (не меньше 9 цифр).";
    return;
  }
  ok.textContent = `Спасибо, ${name}! Инженер свяжется с вами.`;
  $("#nm").value = ""; $("#ph").value = "";
  /* Здесь можно отправить данные на сервер через fetch() */
});
