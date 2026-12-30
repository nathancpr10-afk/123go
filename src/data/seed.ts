import type { Account, DB, Dish, Review, Vendor, CategoryId } from "../lib/types";
import { QUARTIERS } from "../lib/geo";
import attieke from "../assets/attieke.webp";
import foutou from "../assets/foutou.webp";
import rizGras from "../assets/riz_gras.webp";
import pouletBraise from "../assets/poulet_braise.webp";
import brochettes from "../assets/brochettes.webp";
import alloco from "../assets/alloco.webp";
import pizza from "../assets/pizza.webp";
import burger from "../assets/burger.webp";
import sandwich from "../assets/sandwich.webp";

export const DEMO_ACCOUNT = { identifier: "70112233", password: "demo1234", label: "70 11 22 33" };
const DEMO_HASH = "0f5fa024863964f71ec0da83ffd5d357c7ba3b2f16f49b67b1d3b6a89e6b639c";

const day = 86_400_000;
const ago = (d: number) => new Date(Date.now() - d * day).toISOString();
const ahead = (d: number) => new Date(Date.now() + d * day).toISOString();

const MON_SAT = [1, 2, 3, 4, 5, 6];
const ALL = [0, 1, 2, 3, 4, 5, 6];

interface VSeed {
  id: string; name: string; description: string; category: CategoryId; quartier: string; landmark: string;
  phone: string; days: number[]; open: string; close: string; verified: boolean; color: string; expires: number;
  forceClosed?: boolean;
}

const V: VSeed[] = [
  { id: "v1", name: "Chez Mariam", description: "Attiéké et poisson braisé préparés chaque matin. Le poisson est grillé à la commande, avec oignons, tomates et piment à part. Cuisine familiale depuis 2014.", category: "attieke", quartier: "Zogona", landmark: "À côté de la pharmacie, derrière le marché de Zogona", phone: "70112233", days: MON_SAT, open: "10:00", close: "21:00", verified: true, color: "#173D32", expires: 19 },
  { id: "v2", name: "Tantie Awa — Foutou & Tô", description: "Foutou, tô et sauces maison : graine, gombo, arachide. On pile le foutou tous les jours à partir de 10 h.", category: "foutou", quartier: "Gounghin", landmark: "Face à l'école primaire, rue des Hibiscus", phone: "76445566", days: MON_SAT, open: "11:00", close: "20:00", verified: true, color: "#6B7A2A", expires: 40 },
  { id: "v3", name: "Le Coin du Riz", description: "Riz gras, riz sauce arachide et plats du jour à petits prix. Service rapide pour les pauses déjeuner.", category: "riz", quartier: "Patte d'Oie", landmark: "Carrefour de la Patte d'Oie, près de la station", phone: "65778899", days: MON_SAT, open: "07:00", close: "16:00", verified: false, color: "#9A3412", expires: 12 },
  { id: "v4", name: "Braise 226", description: "Poulet braisé, brochettes et grillades au charbon de bois, de la tombée de la nuit jusqu'à tard.", category: "grillades", quartier: "Dassasgho", landmark: "Sur la route principale, après le rond-point", phone: "74203040", days: ALL, open: "17:00", close: "23:30", verified: true, color: "#202020", expires: 25 },
  { id: "v5", name: "Pizzeria Sahel", description: "Pizzas au feu de bois, burgers maison et sandwichs. À emporter, prêts en 15 minutes.", category: "fastfood", quartier: "Ouaga 2000", landmark: "Boulevard de la Jeunesse, à côté de la boulangerie", phone: "78901234", days: ALL, open: "11:00", close: "23:00", verified: true, color: "#2F5D50", expires: 33 },
  { id: "v6", name: "Burger Kôrô", description: "Burgers, frites et sandwichs de quartier. Le double burger est la spécialité de la maison.", category: "fastfood", quartier: "Wemtenga", landmark: "En face du terrain de basket", phone: "71556677", days: [2, 3, 4, 5, 6, 0], open: "10:00", close: "22:00", verified: false, color: "#7C4A21", expires: 8 },
  { id: "v7", name: "Maquis Le Baobab", description: "Maquis de quartier : brochettes, poisson braisé et attiéké, à emporter ou à déguster sur place.", category: "grillades", quartier: "Tanghin", landmark: "Sous le grand baobab, près du dispensaire", phone: "72889900", days: MON_SAT, open: "12:00", close: "22:00", verified: false, color: "#B3321A", expires: 21 },
];

export const seedVendors: Vendor[] = V.map((s) => {
  const pos = QUARTIERS[s.quartier];
  return {
    id: s.id, ownerId: s.id === "v1" ? "acc_demo" : `acc_${s.id}`, name: s.name, description: s.description, category: s.category,
    quartier: s.quartier, city: "Ouagadougou", landmark: s.landmark,
    lat: pos.lat + (parseInt(s.id.slice(1)) % 3) * 0.0017, lng: pos.lng - (parseInt(s.id.slice(1)) % 2) * 0.0013,
    preciseLocation: false, phone: s.phone, hours: { days: s.days, open: s.open, close: s.close },
    forceClosed: s.forceClosed ?? false, verified: s.verified, color: s.color, createdAt: ago(200),
    subscription: { plan: "Formule de démonstration", expiresAt: ahead(s.expires), isDemo: true }, isDemo: true,
  };
});

type DSeed = [id: string, vendor: string, name: string, description: string, price: number, category: CategoryId, photo?: string, available?: boolean];

const D: DSeed[] = [
  ["d1", "v1", "Attiéké poisson braisé", "Poisson capitaine grillé, attiéké fin, oignons, tomates, concombre et sauce pimentée à part.", 2000, "attieke", attieke],
  ["d2", "v1", "Poisson frit & légumes sautés", "Poisson frit bien croustillant avec ses légumes sautés à l'huile.", 2500, "attieke", attieke],
  ["d3", "v1", "Attiéké poulet braisé", "Cuisse de poulet braisée, attiéké et crudités. Servi avec le piment maison.", 2000, "attieke", pouletBraise],
  ["d4", "v1", "Poisson sauce tomate, manioc & banane", "Poisson mijoté en sauce tomate relevée, accompagné de manioc et de banane.", 2500, "attieke", attieke],
  ["d5", "v1", "Alloco", "Bananes plantains frites, dorées, en portion à partager.", 500, "attieke", alloco, false],
  ["d6", "v2", "Foutou sauce graine", "Foutou pilé du jour, sauce graine avec viande et poisson fumé.", 1500, "foutou", foutou],
  ["d7", "v2", "Tô sauce gombo", "Tô de mil à la texture souple, sauce gombo onctueuse.", 800, "foutou", foutou],
  ["d8", "v2", "Haricots et légumes", "Haricots mijotés à l'huile, accompagnés de légumes. Option végétarienne.", 700, "foutou", alloco],
  ["d9", "v3", "Riz gras au poulet", "Riz cuit dans un bouillon parfumé, morceau de poulet, carottes et chou.", 1500, "riz", rizGras],
  ["d10", "v3", "Riz sauce arachide", "Riz blanc, sauce arachide veloutée et viande de bœuf.", 900, "riz", foutou],
  ["d11", "v3", "Riz gras & alloco", "Riz gras accompagné d'alloco doré, sauce pimentée.", 1200, "riz", rizGras],
  ["d12", "v3", "Riz sauce tomate & œuf", "Le plat de tous les jours : riz, sauce tomate, œuf dur.", 700, "riz", rizGras],
  ["d13", "v4", "Poulet braisé (demi)", "Demi-poulet braisé au charbon, mariné toute la nuit, oignons et moutarde.", 3000, "grillades", pouletBraise],
  ["d14", "v4", "Brochettes de bœuf (4 pièces)", "Brochettes tendres grillées sur braise, épices du pays.", 800, "grillades", brochettes],
  ["d15", "v4", "Poulet braisé & frites", "Poulet braisé avec frites croustillantes et salade.", 3500, "grillades", pouletBraise],
  ["d16", "v4", "Plateau grillades mixtes", "Poulet, brochettes et poisson braisé à partager à deux.", 4500, "grillades", brochettes],
  ["d17", "v5", "Pizza poulet-poivrons", "Pâte fine, mozzarella, poulet grillé et poivrons.", 4500, "fastfood", pizza],
  ["d18", "v5", "Burger cheese maison", "Steak haché, cheddar fondu, sauce maison, pain brioché.", 2500, "fastfood", burger],
  ["d19", "v5", "Sandwich poulet crudités", "Baguette croustillante, poulet, crudités et sauce légère.", 1500, "fastfood", sandwich],
  ["d20", "v6", "Double burger & frites", "Deux steaks, fromage, oignons caramélisés et frites maison.", 2800, "fastfood", burger],
  ["d21", "v6", "Sandwich œuf-oignons", "Le classique du matin : omelette, oignons, mayonnaise.", 600, "fastfood", sandwich],
  ["d22", "v6", "Plateau de 3 sandwichs", "Trois sandwichs garnis variés, idéal pour un déjeuner entre amis.", 1800, "fastfood", sandwich],
  ["d23", "v7", "Brochettes mixtes (6 pièces)", "Bœuf, mouton et foie grillés, servis avec oignons et piment.", 1200, "grillades", brochettes],
  ["d24", "v7", "Poisson braisé & attiéké", "Poisson entier braisé, attiéké, sauce tomate-oignon.", 3000, "attieke", attieke],
];

export const seedDishes: Dish[] = D.map(([id, vendorId, name, description, price, category, photo, available], i) => ({
  id, vendorId, name, description, price, category, photo, available: available ?? true, createdAt: ago(60 - i),
}));

const R: [string, string, string, number, string, string, number][] = [
  ["v1", "Aminata K.", "Gounghin", 5, "Le poisson est toujours frais et bien grillé. Je passe chaque vendredi.", "r1", 6],
  ["v1", "Souleymane O.", "Zogona", 4, "Très bon attiéké, un peu d'attente aux heures de pointe.", "r2", 14],
  ["v1", "Fatoumata B.", "Patte d'Oie", 5, "Sauce pimentée excellente, portion généreuse.", "r3", 31],
  ["v2", "Rasmané S.", "Cissin", 5, "Le meilleur foutou sauce graine du coin. Rien à dire.", "r4", 4],
  ["v2", "Salimata T.", "Gounghin", 5, "Tô tendre et sauce gombo comme à la maison.", "r5", 19],
  ["v3", "Boukary D.", "Patte d'Oie", 4, "Bon rapport qualité-prix pour le midi.", "r6", 9],
  ["v3", "Issouf Z.", "Koulouba", 3, "Correct mais le riz gras manquait un peu de sel.", "r7", 25],
  ["v4", "Adama N.", "Dassasgho", 5, "Poulet braisé parfait, bien mariné. Je recommande.", "r8", 3],
  ["v4", "Christelle P.", "Wemtenga", 4, "Brochettes très bonnes, service un peu lent le week-end.", "r9", 12],
  ["v4", "Moussa C.", "Zogona", 5, "Le plateau mixte est copieux pour deux.", "r10", 28],
  ["v5", "Nadège L.", "Ouaga 2000", 4, "Pizza prête vite et chaude, pâte fine.", "r11", 7],
  ["v5", "Habibou R.", "Zone du Bois", 5, "Burger cheese délicieux.", "r12", 21],
  ["v6", "Ismaël W.", "Wemtenga", 4, "Le double burger vaut le détour.", "r13", 10],
  ["v7", "Pascal Y.", "Tanghin", 4, "Brochettes bien épicées, ambiance sympa.", "r14", 16],
];

export const seedReviews: Review[] = R.map(([vendorId, author, quartier, rating, comment, id, d]) => ({
  id, vendorId, accountId: `demo_${id}`, author, quartier, rating, comment, createdAt: ago(d), isDemo: true,
}));

export const seedAccounts: Account[] = [
  { id: "acc_demo", name: "Mariam Ouédraogo", identifier: DEMO_ACCOUNT.identifier, passHash: DEMO_HASH, role: "vendor", vendorId: "v1" },
];

export function seedDB(): DB {
  return {
    accounts: seedAccounts, vendors: seedVendors, dishes: seedDishes, reviews: seedReviews,
    events: [], favorites: {}, sessionAccountId: null,
  };
}

/** Statistiques mensuelles de DÉMONSTRATION (mois les plus anciens → mois en cours), vendeur démo uniquement. */
export const DEMO_MONTHLY = {
  views: [212, 268, 301, 354, 420, 466],
  visits: [96, 121, 140, 163, 190, 214],
  directions: [31, 40, 52, 61, 74, 83],
  favorites: [18, 24, 29, 35, 41, 52],
  whatsapp: [22, 29, 34, 40, 47, 55],
};
