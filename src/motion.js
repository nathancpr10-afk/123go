// Animations progressives, sans dépendance. Coupées si l'utilisateur réduit les
// animations ou active « Économie de données ».
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const off = () => reduced.matches || document.documentElement.hasAttribute("data-lite");
const EASE = "cubic-bezier(.22,1,.36,1)";

// 1. Apparition des cartes au défilement
if ("IntersectionObserver" in window && Element.prototype.animate) {
  const seen = new WeakSet();
  const selector = "main article, main li, main section";
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      if (off()) continue;
      // transform + opacity restent sur le compositeur : pas de recalcul de
      // layout à chaque frame. Le délai est court pour éviter d'attendre.
      e.target.style.willChange = "transform, opacity";
      const animation = e.target.animate(
        [
          { opacity: 0, transform: "translate3d(0, 10px, 0) scale(.99)" },
          { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
        ],
        { duration: 260, delay: Math.min(i++, 3) * 35, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" },
      );
      animation.finished.then(
        () => { e.target.style.willChange = ""; },
        () => { e.target.style.willChange = ""; },
      );
    }
  }, { threshold: 0.08 });
  const scan = (root = document) => {
    const elements = [];
    if (root instanceof Element && root.matches(selector)) elements.push(root);
    elements.push(...root.querySelectorAll(selector));
    for (const el of elements) {
      // Le fil Découvrir est plein écran et snappé : aucune animation d'entrée
      // ne doit modifier son opacity, son échelle ou ses coins pendant le scroll.
      if (el.closest(".fil") || el.querySelector(".fil") || seen.has(el)) continue;
      seen.add(el);
      io.observe(el);
    }
  };
  // Ne scanner que les nœuds ajoutés, au lieu de parcourir toute la page à
  // chaque mise à jour React pendant un chargement.
  const pending = new Set();
  let queued = false;
  new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node instanceof Element) pending.add(node);
      }
    }
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      for (const node of pending) {
        if (node.isConnected) scan(node);
      }
      pending.clear();
    });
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
