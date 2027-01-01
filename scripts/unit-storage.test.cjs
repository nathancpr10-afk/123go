const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'lib', 'storage.ts'), 'utf8');
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

class MemoryStorage {
  constructor(entries = {}) { this.values = new Map(Object.entries(entries)); }
  get length() { return this.values.size; }
  key(index) { return [...this.values.keys()][index] ?? null; }
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, String(value)); }
  removeItem(key) { this.values.delete(key); }
  clear() { this.values.clear(); }
}

function loadStorage({ legacy = {}, current = {}, sessionLegacy = {}, sessionCurrent = {} } = {}) {
  const localStorage = new MemoryStorage(current);
  const sessionStorage = new MemoryStorage(sessionCurrent);
  for (const [key, value] of Object.entries(legacy)) localStorage.setItem(key, value);
  for (const [key, value] of Object.entries(sessionLegacy)) sessionStorage.setItem(key, value);
  const sandbox = { localStorage, sessionStorage, console };
  sandbox.globalThis = sandbox;
  sandbox.module = { exports: {} };
  sandbox.exports = sandbox.module.exports;
  vm.runInNewContext(javascript, sandbox, { filename: 'storage.ts' });
  return { localStorage, sessionStorage, api: sandbox.module.exports };
}

function json(value) { return JSON.parse(JSON.stringify(value)); }

test('migre les anciennes clés et les catégories sans écraser une clé nouvelle', () => {
  const legacyDb = {
    vendors: [{ id: 'v1', category: 'riz' }],
    dishes: [{ id: 'd1', category: 'riz' }],
    favorites: { guest: { dishes: ['d1'], vendors: ['v1'] } },
  };
  const { localStorage, sessionStorage } = loadStorage({
    legacy: {
      '123go:db:v1': JSON.stringify(legacyDb),
      '123go:theme': 'dark',
      '123go:recent': '["d1"]',
    },
    current: { 'ou-manger:theme': 'light' },
    sessionLegacy: { '123go:clientMode': '1' },
  });

  const migrated = JSON.parse(localStorage.getItem('ou-manger:db:v1'));
  assert.equal(migrated.vendors[0].category, 'local');
  assert.equal(migrated.dishes[0].category, 'local');
  assert.equal(migrated.favorites.guest.dishes[0], 'd1');
  assert.equal(localStorage.getItem('123go:db:v1'), null);
  assert.equal(localStorage.getItem('ou-manger:recent'), '["d1"]');
  assert.equal(localStorage.getItem('ou-manger:theme'), 'light');
  assert.equal(localStorage.getItem('123go:theme'), 'dark');
  assert.equal(sessionStorage.getItem('ou-manger:clientMode'), '1');
});

test('archive les identifiants vendeurs historiques sans supprimer la source', () => {
  const db = { favorites: { guest: { dishes: ['d1'], vendors: ['v1', 'v1', 'v2'] } } };
  const { localStorage, api } = loadStorage({ current: { 'ou-manger:db:v1': JSON.stringify(db) } });
  const key = 'ou-manger:vendor-favorites-archive:v1';
  const archive = JSON.parse(localStorage.getItem(key));
  assert.deepEqual(archive.guest.vendors, ['v1', 'v2']);
  assert.deepEqual(JSON.parse(localStorage.getItem('ou-manger:db:v1')).favorites.guest.vendors, ['v1', 'v1', 'v2']);

  api.migrateStorage();
  assert.deepEqual(JSON.parse(localStorage.getItem(key)), archive);
});

test('une donnée illisible ne bloque pas le démarrage de la migration', () => {
  const { api } = loadStorage({ current: { 'ou-manger:db:v1': '{invalide' } });
  assert.doesNotThrow(() => api.migrateStorage());
});
