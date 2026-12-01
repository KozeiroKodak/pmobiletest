const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const res = path.join(root, 'android/app/src/main/res');
const manifest = fs.readFileSync(path.join(root, 'android/app/src/main/AndroidManifest.xml'), 'utf8');
const gradle = fs.readFileSync(path.join(root, 'android/app/build.gradle'), 'utf8');
const icon = path.join(res, 'drawable-nodpi/pmobile_launcher_monochrome.webp');
const originalCba = path.join(res, 'drawable-nodpi/pmobile_identity.webp');

test('PMobile principal mantém packageId e ícones fixos independentes das skins', () => {
  assert.ok(manifest.includes('android:icon="@mipmap/pmobile_launcher"'));
  assert.ok(manifest.includes('android:roundIcon="@mipmap/pmobile_launcher_round"'));
  assert.ok(gradle.includes('applicationId otaPreview ? "com.pmobile.preview" : "com.pmobile.app"'));
  assert.ok(gradle.includes('versionCode 127'));
  assert.ok(gradle.includes('versionName "1.08"'));
  assert.ok(!manifest.includes('tema-global'));
});

test('Launcher usa a arte PMOBILE monocromática aprovada com hash estável', () => {
  const bytes = fs.readFileSync(icon);
  assert.ok(bytes.length > 4000);
  assert.equal(bytes.subarray(0,4).toString('ascii'), 'RIFF');
  assert.equal(bytes.subarray(8,12).toString('ascii'), 'WEBP');
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),
    '8e492110cb12d98a4521c61479cc8468e40307a7d34fcabc334e3cfae4fc906d');
  assert.ok(fs.statSync(originalCba).size > 0, 'Arte CBA original preservada dentro do PMobile');
});

test('Android 8+ usa o mesmo WebP na área segura do launcher normal e redondo', () => {
  const foreground = fs.readFileSync(path.join(res,'drawable/pmobile_launcher_foreground.xml'),'utf8');
  assert.ok(foreground.includes('@drawable/pmobile_launcher_monochrome'));
  assert.ok(foreground.includes('insetLeft="16dp"'));
  for (const name of ['pmobile_launcher.xml','pmobile_launcher_round.xml']) {
    const xml = fs.readFileSync(path.join(res,'mipmap-anydpi-v26',name),'utf8');
    assert.ok(xml.includes('<adaptive-icon'));
    assert.ok(xml.includes('background android:drawable="@android:color/black"'));
    assert.ok(xml.includes('foreground android:drawable="@drawable/pmobile_launcher_foreground"'));
    assert.ok(!xml.includes('pmobile_identity'));
  }
});

test('Android legado usa a mesma arte sem voltar ao ícone antigo CBA', () => {
  for (const name of ['pmobile_launcher.xml','pmobile_launcher_round.xml']) {
    const xml = fs.readFileSync(path.join(res,'mipmap-anydpi',name),'utf8');
    assert.ok(xml.includes('<bitmap'));
    assert.ok(xml.includes('android:src="@drawable/pmobile_launcher_monochrome"'));
    assert.ok(!xml.includes('pmobile_identity'));
  }
});

test('O seletor CSS não troca o ícone instalado no Android', () => {
  const source = fs.readFileSync(path.join(root,'tema-global.js'),'utf8');
  assert.ok(!source.includes('pmobile_launcher_monochrome'));
  assert.ok(!source.includes('pmobile_launcher_foreground'));
});
