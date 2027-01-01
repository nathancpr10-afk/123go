// Chaque format est composé séparément (jamais étiré). Usage : node brand/generer.cjs (nécessite sharp).
const sharp = require("sharp"), fs = require("fs"), path = require("path");
const R = path.join(__dirname, ".."), TC = "#A34A2A";
const O = (a) => `<circle cx="256" cy="256" r="168" ${a}/>`, M = (a) => `<path d="M190 344 V196 L256 300 L322 196 V344" ${a}/>`;
const src = fs.readFileSync(path.join(__dirname, "om-icone-liquid-glass.svg"), "utf8");
const defs = src.match(/<defs>([\s\S]*?)<\/defs>/)[1] + `<linearGradient id="terre" gradientUnits="userSpaceOnUse" x1="0" y1="180" x2="0" y2="360"><stop offset="0" stop-color="#BC5A36"/><stop offset=".45" stop-color="${TC}"/><stop offset="1" stop-color="${TC}"/></linearGradient><radialGradient id="lueur" cx=".3" cy=".2" r=".9"><stop offset="0" stop-color="#3A4149"/><stop offset="1" stop-color="#17191B"/></radialGradient>`;
const trait = 'fill="none" stroke-width="44" stroke-linejoin="round" stroke-linecap="round"';
const marque = (echelle) => `<g transform="translate(256 256) scale(${echelle}) translate(-256 -256)">
<g opacity=".55" filter="url(#flou)" transform="translate(0 14)">${O(`${trait} stroke="#000"`)}${M(`${trait} stroke="#000"`)}</g>
<g filter="url(#relief)">${O(`${trait} stroke="url(#verre)"`)}</g>${M(`${trait} stroke="url(#terre)"`)}
<g transform="translate(-9 -9)" fill="none" stroke="url(#reflet)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${O("")}${M("")}</g></g>`;
const svg = (corps, w = 512, h = 512) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs>${defs}</defs>${corps}</svg>`;
const fond = (rx) => `<rect width="512" height="512" rx="${rx}" fill="#17191B"/><rect width="512" height="512" rx="${rx}" fill="url(#lueur)" opacity=".7"/>`;
const icone = svg(fond(112) + marque(0.78));
const pleine = svg(fond(0) + marque(0.74));       // Apple : le système arrondit
const masquable = svg(fond(0) + marque(0.62));    // Android : tout reste dans la zone sûre
const petit = svg(`${fond(112)}${O('fill="none" stroke="#F2F5F7" stroke-width="56"')}<path d="M180 340 V190 L256 300 L332 190 V340" fill="none" stroke="#B5532F" stroke-width="56" stroke-linejoin="round" stroke-linecap="round"/>`);
const mono = svg(`${O(`${trait} stroke="#000"`)}${M(`${trait} stroke="#000"`)}`);
const nom = (c) => `<text x="590" y="318" font-family="Fraunces, Georgia, serif" font-weight="700" font-size="190" fill="${c}">Où <tspan fill="${c === "#FFFFFF" ? "#D9714A" : TC}">Manger</tspan></text>`;
const horizontal = (c) => svg(`<g>${fond(112)}${marque(0.78)}</g>${nom(c)}`, 1660, 512);
(async () => {
  const ecrire = (f, s) => fs.writeFileSync(path.join(R, f), s);
  ecrire("brand/om-icone.svg", icone); ecrire("brand/om-masquable.svg", masquable); ecrire("brand/om-favicon.svg", petit);
  ecrire("brand/om-monochrome.svg", mono); ecrire("brand/om-horizontal-clair.svg", horizontal("#242424")); ecrire("brand/om-horizontal-sombre.svg", horizontal("#FFFFFF"));
  for (const [n, t, s] of [["icon-192", 192, icone], ["icon-512", 512, icone], ["icon-maskable-512", 512, masquable], ["apple-touch-icon", 180, pleine], ["favicon-32", 32, petit], ["icon-monochrome-512", 512, mono]])
    await sharp(Buffer.from(s), { density: 144 }).resize(t, t).png({ compressionLevel: 9 }).toFile(path.join(R, `public/${n}.png`));
  const partage = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><defs>${defs}</defs><rect width="1200" height="630" fill="#F4F4F2"/>
  <g transform="translate(450 70) scale(.586)">${fond(112)}${marque(0.78)}</g>
  <text x="600" y="495" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-weight="700" font-size="92" fill="#242424">Où <tspan fill="${TC}">Manger</tspan></text>
  <text x="600" y="560" text-anchor="middle" font-family="sans-serif" font-size="34" fill="#626262">Plats et maquis près de chez toi</text></svg>`;
  await sharp(Buffer.from(partage)).jpeg({ quality: 88 }).toFile(path.join(R, "public/partage.jpg"));
})();
