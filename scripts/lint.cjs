// Contrôle syntaxique local, sans nouvelle dépendance. Le typage est séparé dans `typecheck`.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const ts = require('typescript');

const root = path.join(__dirname, '..');
const files = [];
function collect(relative, predicate) {
  const absolute = path.join(root, relative);
  const stat = fs.statSync(absolute);
  if (stat.isFile()) {
    if (predicate(absolute)) files.push(absolute);
    return;
  }
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
    if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
    collect(path.join(relative, entry.name), predicate);
  }
}
const isTypeScript = file => /\.tsx?$/.test(file) && !/\.d\.ts$/.test(file);
const isJavaScript = file => /\.(?:js|cjs|mjs)$/.test(file);
collect('src', file => isTypeScript(file) || isJavaScript(file));
collect('scripts', file => isJavaScript(file));
collect('public/sw.js', isJavaScript);
collect('vite.config.ts', isTypeScript);

let failed = 0;
let typescriptFiles = 0;
let javascriptFiles = 0;
for (const file of files.sort()) {
  const relative = path.relative(root, file);
  if (isTypeScript(file)) {
    typescriptFiles += 1;
    const result = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
      fileName: file,
      reportDiagnostics: true,
      compilerOptions: {
        target: ts.ScriptTarget.ES2020,
        module: ts.ModuleKind.ESNext,
        jsx: ts.JsxEmit.ReactJSX,
      },
    });
    for (const diagnostic of result.diagnostics ?? []) {
      if (diagnostic.category !== ts.DiagnosticCategory.Error) continue;
      failed += 1;
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
      console.error(`${relative}: ${message}`);
    }
    continue;
  }
  javascriptFiles += 1;
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) {
    failed += 1;
    console.error(`${relative}: ${(result.stderr || result.stdout || 'erreur de syntaxe').trim()}`);
  }
}
console.log(`Lint syntaxique : ${typescriptFiles} fichiers TS/TSX, ${javascriptFiles} fichiers JavaScript.`);
if (failed) {
  console.error(`${failed} erreur(s) de syntaxe.`);
  process.exitCode = 1;
} else {
  console.log('Aucune erreur de syntaxe détectée.');
}
