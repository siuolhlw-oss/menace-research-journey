/* Progressive enhancements; every chapter remains readable without JavaScript. */
"use strict";

function transformSquare(index, rotation, reflected) {
  let row = Math.floor(index / 3);
  let col = index % 3;
  if (reflected) col = 2 - col;
  for (let turn = 0; turn < rotation; turn += 1) [row, col] = [col, 2 - row];
  return row * 3 + col;
}

function equivalentOpeningMoves(move) {
  const large = Math.floor(move / 10) - 1;
  const small = move % 10 - 1;
  if (large < 0 || large > 8 || small < 0 || small > 8) throw new RangeError("位置兩位數皆須為 1–9");
  const moves = new Set();
  for (const reflected of [false, true]) {
    for (let rotation = 0; rotation < 4; rotation += 1) {
      moves.add((transformSquare(large, rotation, reflected) + 1) * 10 + transformSquare(small, rotation, reflected) + 1);
    }
  }
  return [...moves].sort((a, b) => a - b);
}

function normalizedText(value) {
  return value.normalize("NFKC").toLocaleLowerCase("zh-TW").replace(/[，,]/g, "");
}

if (typeof document !== "undefined") {
  const chapters = [...document.querySelectorAll(".chapter")];
  const search = document.getElementById("search");
  const clear = document.getElementById("clear-search");
  const status = document.getElementById("search-status");
  const empty = document.getElementById("no-results");
  const nav = [...document.querySelectorAll(".chapter-nav a")];
  const progress = document.getElementById("reading-progress");
  const searchable = new Map(chapters.map(chapter => [chapter, normalizedText(`${chapter.textContent} ${chapter.dataset.search}`)]));

  function updateSearch() {
    const words = normalizedText(search.value.trim()).split(/\s+/).filter(Boolean);
    let count = 0;
    chapters.forEach(chapter => {
      const match = words.every(word => searchable.get(chapter).includes(word));
      chapter.hidden = !match;
      if (match) count += 1;
    });
    clear.hidden = !search.value;
    empty.hidden = count !== 0;
    status.textContent = words.length ? `找到 ${count} 個階段（共 ${chapters.length} 個）` : `顯示全部 ${chapters.length} 個階段`;
    updateReading();
  }

  function updateReading() {
    const available = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${available > 0 ? Math.min(100, Math.max(0, window.scrollY / available * 100)) : 0}%`;
    const visible = chapters.filter(chapter => !chapter.hidden);
    let current = visible[0];
    for (const chapter of visible) if (chapter.getBoundingClientRect().top <= window.innerHeight * 0.35) current = chapter;
    nav.forEach(link => {
      if (current && link.hash === `#${current.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  search.addEventListener("input", updateSearch);
  clear.addEventListener("click", () => { search.value = ""; updateSearch(); search.focus(); });
  search.addEventListener("keydown", event => {
    if (event.key === "Escape") { search.value = ""; updateSearch(); }
  });
  document.querySelectorAll('a[href^="#stage-"]').forEach(link => {
    link.addEventListener("click", () => {
      if (search.value) { search.value = ""; updateSearch(); }
    });
  });
  let queued = false;
  window.addEventListener("scroll", () => {
    if (!queued) {
      queued = true;
      window.requestAnimationFrame(() => { updateReading(); queued = false; });
    }
  }, { passive: true });
  window.addEventListener("resize", updateReading);
  document.addEventListener("toggle", updateReading, true);
  document.getElementById("search-tools").hidden = false;

  const board = document.getElementById("equivalence-board");
  const cells = new Map();
  for (let large = 1; large <= 9; large += 1) {
    const little = document.createElement("div");
    little.className = "little-board";
    for (let small = 1; small <= 9; small += 1) {
      const cell = document.createElement("span");
      cell.className = "board-cell";
      const move = large * 10 + small;
      cell.textContent = String(move);
      cell.setAttribute("aria-label", `位置 ${move}`);
      cells.set(move, cell);
      little.appendChild(cell);
    }
    board.appendChild(little);
  }
  const choices = [...document.querySelectorAll("[data-move]")];
  function selectOpening(move) {
    const group = equivalentOpeningMoves(move);
    cells.forEach((cell, value) => {
      cell.classList.toggle("selected", group.includes(value));
      cell.setAttribute("aria-label", `位置 ${value}${group.includes(value) ? "，目前所選等價類" : ""}`);
    });
    choices.forEach(button => button.setAttribute("aria-pressed", String(Number(button.dataset.move) === move)));
    document.getElementById("prob-current").textContent = `${group.length} / 81`;
    document.getElementById("board-explainer").textContent = `${move} 的等價類包含 ${group.length} 格：${group.join("、")}。橘色為整盤同步旋轉、鏡射所對應的位置。`;
    board.setAttribute("aria-label", `空盤 ${move} 等價類，包含 ${group.length} 個位置：${group.join("、")}`);
  }
  choices.forEach(button => button.addEventListener("click", () => selectOpening(Number(button.dataset.move))));
  document.getElementById("lab-choices").hidden = false;
  selectOpening(55);
  updateReading();
}

if (typeof module !== "undefined" && module.exports) module.exports = { equivalentOpeningMoves, normalizedText };
