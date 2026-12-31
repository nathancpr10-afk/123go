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
