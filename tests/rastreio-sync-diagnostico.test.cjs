const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("rastreioimportacao.js", "utf8");
const match = source.match(/function diagnosticarIdentificadoresSincronizacaoRastreio\([\s\S]*?\n}\n\nfunction formatarDiagnosticoIdentificadoresRastreio\([\s\S]*?\n}\n/);
assert.ok(match, "Funções de diagnóstico de identificadores devem existir");

const context = {};
vm.createContext(context);
vm.runInContext(match[0], context);

const diagnosticar = context.diagnosticarIdentificadoresSincronizacaoRastreio;
const formatar = context.formatarDiagnosticoIdentificadoresRastreio;

test("aceita linhas com identidade completa", () => {
  const d = diagnosticar([
    { linha_origem: 14, notas_fiscais: "20448", cliente: "NAVEGANTES", transportadora: "ABC" }
  ]);
  assert.equal(d.totalInvalidas, 0);
  assert.equal(formatar(d), "");
});

test("informa a linha exata quando transportadora está vazia", () => {
  const d = diagnosticar([
    { linha_origem: 10037, notas_fiscais: "99999", cliente: "CLIENTE TESTE", transportadora: "   " }
  ]);
  assert.equal(d.totalInvalidas, 1);
  assert.equal(d.invalidas[0].linha, 10037);
  assert.deepEqual(Array.from(d.invalidas[0].problemas), ["Transportadora vazia"]);
  assert.match(formatar(d), /Linha 10037: Transportadora vazia/);
});

test("informa NF e cliente vazios sem perder a linha", () => {
  const d = diagnosticar([
    { linha_origem: 10038, notas_fiscais: "", cliente: "", transportadora: "TRANSP" }
  ]);
  assert.equal(d.totalInvalidas, 1);
  assert.match(formatar(d), /Linha 10038/);
  assert.match(formatar(d), /Nota Fiscal vazia/);
  assert.match(formatar(d), /Cliente vazio/);
});

test("detecta linha_origem repetida antes da RPC", () => {
  const d = diagnosticar([
    { linha_origem: 10040, notas_fiscais: "1", cliente: "A", transportadora: "T" },
    { linha_origem: 10040, notas_fiscais: "2", cliente: "B", transportadora: "T" }
  ]);
  assert.equal(d.totalInvalidas, 1);
  assert.match(formatar(d), /Linha 10040: linha repetida/);
});

test("diagnóstico é executado antes do RPC de sincronização", () => {
  const call = source.indexOf("diagnosticarIdentificadoresSincronizacaoRastreio(lotePreparado.resultado)");
  const rpc = source.indexOf('rpc("pmobile_rastreio_sincronizar_fonte_v2"');
  assert.ok(call >= 0, "diagnóstico deve ser chamado no fluxo OneDrive");
  assert.ok(rpc >= 0, "RPC v2 deve existir");
  assert.ok(call < rpc, "diagnóstico deve ocorrer antes do envio ao Supabase");
});
