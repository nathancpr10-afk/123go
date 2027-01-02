import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeIdentifier, formatPhone, norm } from "../../src/lib/format.ts";
import { openStatus } from "../../src/lib/hours.ts";
import { dataUrlToBlob } from "../../src/lib/supabase.ts";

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
