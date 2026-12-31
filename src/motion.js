// Animations progressives, sans dépendance. Coupées si l'utilisateur réduit les
// animations ou active « Économie de données ».
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const off = () => reduced.matches || document.documentElement.hasAttribute("data-lite");
const EASE = "cubic-bezier(.22,1,.36,1)";

// 1. Apparition des cartes au défilement
if ("IntersectionObserver" in window && Element.prototype.animate) {
  const seen = new WeakSet();
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      if (off()) continue;
      e.target.animate(
        [{ opacity: 0, translate: "0 28px", scale: ".96" }, { opacity: 1, translate: "0 0", scale: "1" }],
        { duration: 420, delay: Math.min(i++, 5) * 60, easing: EASE, fill: "backwards" },
      );
    }
  }, { threshold: 0.08 });
  const scan = () => {
    for (const el of document.querySelectorAll("main article, main li, main section")) {
      // Le fil Découvrir est plein écran et snappé : aucune animation d'entrée
      // ne doit modifier son opacity, son échelle ou ses coins pendant le scroll.
      // On exclut aussi la section parente, qui contient tout le fil.
      if (el.closest(".fil") || el.querySelector(".fil")) continue;
      if (!seen.has(el)) { seen.add(el); io.observe(el); }
    }
  };
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  }).observe(document.getElementById("root"), { childList: true, subtree: true });
  scan();
}

// 2. Onde autour du cœur quand on ajoute un favori
document.addEventListener("click", (e) => {
  const btn = e.target.closest?.('button[aria-label*="favoris" i], button.fav-barre');
  if (!btn || off() || btn.getAttribute("aria-pressed") === "true" || /^Retirer/.test(btn.getAttribute("aria-label") || "")) return;
  const r = btn.getBoundingClientRect();
  const ring = document.createElement("span");
  ring.className = "heart-ring";
  ring.setAttribute("aria-hidden", "true");
  ring.style.left = `${r.left + r.width / 2}px`;
  ring.style.top = `${r.top + r.height / 2}px`;
  document.body.append(ring);
  ring.animate([{ scale: ".4", opacity: 1 }, { scale: "1.8", opacity: 0 }], { duration: 500, easing: EASE })
    .finished.finally(() => ring.remove());
}, true);

// 3. Tuiles de carte non chargées (réseau lent / hors ligne) : pas d'icône cassée
const tile = (e, show) => {
  const t = e.target;
  if (t.tagName === "IMG" && t.src.includes("tile.openstreetmap.org")) t.style.visibility = show ? "" : "hidden";
};
document.addEventListener("error", (e) => tile(e, false), true);
document.addEventListener("load", (e) => tile(e, true), true);

// 4. Liquid Glass : enrichir les quais React existants, sans créer de seconde navigation.
// L'indicateur est aria-hidden ; les liens natifs gardent leur route, leur libellé et
// leur attribut aria-current pour le clavier et les lecteurs d'écran.
const liquidQuais = new Set();
const liquidObservers = new WeakMap();
let liquidFrame = 0;

const liquidPosition = (quai) => {
  const active = Array.from(quai.children).find((el) => el.matches('a[aria-current="page"]'));
  if (!active || !active.getClientRects().length) {
    quai.style.setProperty("--quai-indicator-opacity", "0");
    return;
  }
  const frame = quai.getBoundingClientRect();
  const target = active.getBoundingClientRect();
  // Le containing block d'un enfant absolu est la zone de padding du quai.
  const x = target.left - frame.left - quai.clientLeft;
  const y = target.top - frame.top - quai.clientTop;
  quai.style.setProperty("--quai-indicator-x", `${x}px`);
  quai.style.setProperty("--quai-indicator-y", `${y}px`);
  quai.style.setProperty("--quai-indicator-width", `${target.width}px`);
  quai.style.setProperty("--quai-indicator-height", `${target.height}px`);
  quai.style.setProperty("--quai-indicator-opacity", "1");
};

const liquidScan = () => {
  liquidFrame = 0;
  for (const quai of [...liquidQuais]) {
    if (!quai.isConnected) {
      liquidObservers.get(quai)?.disconnect();
      liquidQuais.delete(quai);
    }
  }
  for (const quai of document.querySelectorAll(".quai")) {
    if (!liquidQuais.has(quai)) {
      quai.classList.add("liquid-glass");
      const indicator = document.createElement("span");
      indicator.className = "quai-indicator";
      indicator.setAttribute("aria-hidden", "true");
      quai.prepend(indicator);
      liquidQuais.add(quai);
      const observer = new MutationObserver(liquidQueue);
      observer.observe(quai, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-current"],
      });
      liquidObservers.set(quai, observer);
      liquidPosition(quai);
      requestAnimationFrame(() => quai.classList.add("is-ready"));
    } else {
      liquidPosition(quai);
    }
  }
};

const liquidQueue = () => {
  if (liquidFrame) return;
  liquidFrame = requestAnimationFrame(liquidScan);
};

const liquidRoot = document.getElementById("root");
if (liquidRoot) {
  // Détecte aussi le remplacement du quai lors d'un changement de route.
  new MutationObserver(liquidQueue).observe(liquidRoot, { childList: true, subtree: true });
}
window.addEventListener("resize", liquidQueue, { passive: true });
window.addEventListener("hashchange", liquidQueue);
document.fonts?.ready.then(() => liquidQueue()).catch(() => {});
liquidQueue();
