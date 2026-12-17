// Testes não destrutivos — Normas Operacionais Universais v1 (Missão Treinamento 03, a36332e7).
// Somente leitura do repositório; nenhuma alteração de arquivos, banco ou rede.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

test('governança: normas operacionais universais N1–N10 presentes', () => {
  const doc = read('docs/governance/NORMAS_OPERACIONAIS.md');
  // Formato do documento de repositório: cabeçalhos "## N<n> — "; no AGENTS.md do workspace: "**N<n> — **".
  for (let n = 1; n <= 10; n++) {
    assert.ok(doc.includes(`## N${n} — `) || doc.includes(`**N${n} — `), `norma N${n} ausente`);
  }
});

test('normas: redação universal e lições ancoradas', () => {
  const doc = read('docs/governance/NORMAS_OPERACIONAIS.md');
  assert.match(doc, /independentes? de fornecedor/i);
  assert.match(doc, /N1[\s\S]{0,400}check-runs/);
  assert.match(doc, /N3[\s\S]{0,400}supervisor/i);
  assert.match(doc, /N5[\s\S]{0,400}p_admin_credencial/);
  assert.match(doc, /N7[\s\S]{0,400}portugu[eê]s brasileiro/i);
  assert.match(doc, /N10[\s\S]{0,400}credenciais/i);
});

test('governança: cinco documentos da Produção 02 permanecem', () => {
  for (const f of ['MTP.md', 'QUALITY_GATE.md', 'TOKEN_ECONOMY.md', 'RECOVERY.md', 'MISSION_PROTOCOL.md']) {
    assert.ok(fs.existsSync(path.join(root, 'docs', 'governance', f)), `ausente: ${f}`);
  }
});

test('gate: workflow PIM continua em pull_request com job integridade (premissa de N1/N9)', () => {
  const w = read('.github/workflows/pim-global.yml');
  assert.match(w, /pull_request/);
  assert.ok(w.includes('integridade'));
});
