const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const res = path.join(root, 'android/app/src/main/res');
const manifest = fs.readFileSync(path.join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
const gradle = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
const icon = path.join(res, 'drawable-nodpi/pmobile_launcher_monochrome.webp');
const logoCba = path.join(res, 'drawable-nodpi/pmobile_identity.webp');

test('Aplicativo principal mantém packageId e referência ao mesmo launcher para todas as skins', () => {
  assert.match(manifest, /android:icon="@mipmap\\/pmobile_launcher"/);
  assert.match(manifest, /android:roundIcon="@mipmap\\/pmobile_launcher_round"/);
  assert.match(gradle, /applicationId otaPreview \\? "com\\.pmobile\\.preview" : "com\\.pmobile\\.app"/);
  assert.match(gradle, /versionCode 127/);
  assert.match(gradle, /versionName "1\\.08"/);
  assert.doesNotMatch(manifest, /tema-global|SkinCba|SkinMono|SkinCyan/i);
});

test('Ícone aprovado é um WebP próprio, monocromático e não usa imagem CBA', () => {
  const b = fs.readFileSync(icon);
  assert.ok(b.length > 4000, 'Arte real deve estar presente');
  assert.equal(b.subarray(0,4).toString('ascii'), 'RIFF');
  assert.equal(b.subarray(8,12).toString('ascii'), 'WEBP');
  // Hash do recurso aprovado para impedir troca silenciosa da arte.
  const crypto = require('node:crypto');
  assert.equal(crypto.createHash('sha256').update(b).digest('hex'),
    '8e492110cb12d98a4521c61479cc8468e40307a7d34fcabc334e3cfae4fc906d');
  assert.ok(fs.statSync(logoCba).size > 0, 'Logomarca original CBA preservada');
});

test('Android 8+ usa ícone monocromático e máscara adaptativa sem sobreposição CBA', () => {
  const foreground = fs.readFileSync(path.join(res,'drawable/pmobile_launcher_foreground.xml'),'utf8');
  assert.match(foreground, /@drawable\\/pmobile_launcher_monochrome/);
  assert.match(foreground, /insetLeft="16dp"/);
  for (const name of ['pmobile_launcher.xml','pmobile_launcher_round.xml']) {
    const xml = fs.readFileSync(path.join(res,'mipmap-anydpi-v26',name),'utf8');
    assert.match(xml, /<adaptive-icon/);
    assert.match(xml, /<background android:drawable="@android:color\\/black"/);
    assert.match(xml, /<foreground android:drawable="@drawable\\/pmobile_launcher_foreground"/);
    assert.doesNotMatch(xml, /pmobile_identity|ic_launcher_background|ic_launcher_foreground/);
  }
});

test('Android legado usa o mesmo ícone monocromático', () => {
  for (const name of ['pmobile_launcher.xml','pmobile_launcher_round.xml']) {
    const xml = fs.readFileSync(path.join(res,'mipmap-anydpi',name),'utf8');
    assert.match(xml, /<bitmap/);
    assert.match(xml, /android:src="@drawable\\/pmobile_launcher_monochrome"/);
    assert.doesNotMatch(xml, /pmobile_identity/);
  }
});

test('O launcher Android é independente das escolhas de skin Web', () => {
  const source = fs.readFileSync(path.join(root,'tema-global.js'),'utf8');
  assert.doesNotMatch(source, /pmobile_launcher_monochrome|pmobile_launcher_foreground/);
  const home = fs.readFileSync(path.join(root,'inicio-modelo9.css'),'utf8');
  assert.doesNotMatch(home,/pmobile_launcher_monochrome/);
});
