import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeIdentifier, formatPhone, norm } from "../../src/lib/format.ts";
import { openStatus } from "../../src/lib/hours.ts";
import { dataUrlToBlob } from "../../src/lib/supabase.ts";
import { fitWithin, dataUrlByteSize, qualityLadder, MAX_PHOTO_BYTES } from "../../src/lib/image.ts";

const h = { days: [0, 1, 2, 3, 4, 5, 6], open: "18:00", close: "02:00" };
const at = (hh: number) => new Date(2027, 0, 6, hh, 0);

test("numéros du Burkina acceptés sous plusieurs formes", () => {
  for (const v of ["70 11 22 33", "+22670112233", "0022670112233", "70-11-22-33"]) assert.equal(normalizeIdentifier(v)?.value, "70112233");
});
test("identifiants invalides refusés", () => {
  for (const v of ["", "123", "abc@", "7011223344", "<script>"]) assert.equal(normalizeIdentifier(v), null);
});
test("e-mail mis en minuscules", () => assert.equal(normalizeIdentifier(" A@B.co ")?.value, "a@b.co"));
test("affichage du téléphone et recherche sans accents", () => {
  assert.equal(formatPhone("70112233"), "+226 70 11 22 33");
  assert.equal(norm(" Attiéké "), "attieke");
});
test("horaires de nuit", () => {
  assert.equal(openStatus({ hours: h }, at(23)).open, true);
  assert.equal(openStatus({ hours: h }, at(1)).open, true);
  assert.equal(openStatus({ hours: h }, at(12)).open, false);
});
test("fermeture forcée prioritaire", () => assert.equal(openStatus({ hours: h, forceClosed: true }, at(23)).open, false));

test("photo data URL decodee sans fetch (les photos partent enfin vers le stockage)", async () => {
  // JPEG minimal : signature FF D8 FF E0 + corps quelconque.
  const bytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 250]);
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  const blob = dataUrlToBlob(`data:image/jpeg;base64,${btoa(binary)}`);
  assert.equal(blob.type, "image/jpeg");
  assert.equal(blob.size, bytes.length);
  const roundTrip = new Uint8Array(await blob.arrayBuffer());
  assert.deepEqual([...roundTrip], [...bytes]);
});

test("redimensionnement : ratio d'origine conserve, jamais etire ni agrandi", () => {
  assert.deepEqual(fitWithin(4000, 3000, 1600), { width: 1600, height: 1200 });
  assert.deepEqual(fitWithin(3000, 4000, 1600), { width: 1200, height: 1600 });
  assert.deepEqual(fitWithin(800, 600, 1600), { width: 800, height: 600 });
  const r = fitWithin(4032, 3024, 1600);
  assert.equal(r.width / r.height, 4032 / 3024);
});

test("poids d'une data URL et plafond d'encodage", () => {
  const bytes = new Uint8Array([1, 2, 3, 4, 5]);
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  const url = `data:image/webp;base64,${btoa(binary)}`;
  assert.equal(dataUrlByteSize(url), 5);
  assert.ok(MAX_PHOTO_BYTES <= 512 * 1024);
  const ladder = qualityLadder(0.82);
  assert.equal(ladder[0], 0.82);
  assert.ok(ladder.every((q) => q >= 0.5 && q <= 0.88));
  assert.ok(ladder.every((q, i) => i === 0 || q < ladder[i - 1]));
});
