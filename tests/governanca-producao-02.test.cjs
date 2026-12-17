// Testes de segurança/governança NÃO destrutivos — Missão Produção 02 (bc0b7519).
// Somente leitura do repositório; nenhuma alteração de arquivos, banco ou rede.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('governança: cinco documentos restaurados existem em docs/governance/', () => {
  for (const f of [
    'docs/governance/MTP.md',
    'docs/governance/QUALITY_GATE.md',
    'docs/governance/TOKEN_ECONOMY.md',
    'docs/governance/RECOVERY.md',
    'docs/governance/MISSION_PROTOCOL.md',
  ]) assert.ok(fs.existsSync(path.join(root, f)), `ausente: ${f}`);
});

test('segurança: nenhum JWT/service_role fora de comentários em arquivos de cliente', () => {
  for (const f of ['supabase.js', 'www/supabase.js', 'rmexpress/src/api.js', 'www/rmexpress/src/api.js']) {
    const semComentarios = read(f).replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.ok(!/eyJ[A-Za-z0-9_-]{25,}/.test(semComentarios), `${f}: JWT detectado fora de comentário`);
    assert.ok(!/service_role/i.test(semComentarios), `${f}: service_role fora de comentário`);
  }
});

test('metadados: package.json main aponta para arquivo existente (ACH-08)', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.main, 'package.json sem campo main');
  assert.ok(fs.existsSync(path.join(root, pkg.main)), `main aponta para inexistente: ${pkg.main}`);
});

test('OTA: manifesto web válido (semver, sha256 64-hex, sizeBytes > 0)', () => {
  const m = JSON.parse(read('ota/manifest.json'));
  assert.match(String(m.webVersion), /^\d+\.\d+\.\d+$/);
  assert.match(String(m.sha256), /^[0-9a-f]{64}$/);
  assert.ok(Number(m.sizeBytes) > 0);
});

test('gitignore: artefatos sensíveis de assinatura/distribuição bloqueados', () => {
  const g = read('.gitignore');
  for (const p of ['*.apk', '*.jks', '*.keystore', 'keystore.properties', 'google-services.json']) {
    assert.ok(g.includes(p), `.gitignore sem proteção: ${p}`);
  }
});

test('repositório: nenhum keystore/APK/google-services versionado', () => {
  const arquivos = execSync('git ls-files', {cwd: root}).toString();
  assert.ok(!/\.(jks|keystore|apk)$/im.test(arquivos), 'artefato de assinatura/APK versionado');
  assert.ok(!/google-services\.json/i.test(arquivos), 'google-services.json versionado');
});

test('PROJECT_STATUS: seção 20 duplicada corrigida e §24 presente (ACH-06)', () => {
  const c = read('docs/PROJECT_STATUS.txt');
  const ocorrencias = (c.match(/20\. ATUALIZAÇÃO 07\/12\/2026 — DIAGNÓSTICO DE LINHA INVÁLIDA NO RASTREIO/g) || []).length;
  assert.equal(ocorrencias, 1, `título da seção 20 deve aparecer 1 vez (achado: ${ocorrencias})`);
  assert.ok(c.includes('20.1 ATUALIZAÇÃO 07/12/2026'), 'continuação 20.1 ausente');
  assert.ok(c.includes('24. 17/12/2026'), 'seção 24 (Produção 01/02) ausente');
});
