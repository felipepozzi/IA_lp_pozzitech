'use strict';

// Smoke test: sobe o server numa porta efêmera e valida as rotas críticas.
// Uso: node scripts/smoke-test.js

const { spawn } = require('child_process');
const path = require('path');
const { projects } = require('../src/content/projects');
const { getAllPublicProjects, validationErrors } = require('../src/lib/projects');

const PORT = process.env.SMOKE_PORT || 9998;
const BASE = `http://localhost:${PORT}`;

const checks = [
  { path: '/', expect: 200 },
  { path: '/privacidade', expect: 200 },
  { path: '/termos', expect: 200 },
  { path: '/sitemap.xml', expect: 200 },
  { path: '/trabalhos', expect: 200 },
  ...getAllPublicProjects().map((p) => ({ path: p.detailPath, expect: 200 })),
  ...projects.filter((p) => !p.isPublic).map((p) => ({ path: `/trabalhos/${p.slug}`, expect: 404 })),
  { path: '/rota-que-nao-existe-xyz', expect: 404 },
  { path: '/api/chat/init?sessionId=smoketest-' + Date.now(), expect: 200 },
];

function waitForServer(timeoutMs) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const tryOnce = () => {
      fetch(BASE + '/')
        .then(() => resolve())
        .catch((err) => {
          if (Date.now() - start > timeoutMs) return reject(err);
          setTimeout(tryOnce, 300);
        });
    };
    tryOnce();
  });
}

async function runChecks() {
  let failures = 0;
  for (const check of checks) {
    try {
      const res = await fetch(BASE + check.path, { redirect: 'manual' });
      const ok = res.status === check.expect;
      console.log(`${ok ? '✓' : '✗'} ${check.path} -> ${res.status} (esperado ${check.expect})`);
      if (!ok) failures++;
    } catch (err) {
      console.log(`✗ ${check.path} -> erro: ${err.message}`);
      failures++;
    }
  }
  return failures + (await checkTrabalhosPrivacy());
}

// Critério de aceite do PRD: anônimo não vaza nome/url; isPublic:false não aparece em lugar nenhum.
async function checkTrabalhosPrivacy() {
  let failures = 0;
  if (validationErrors.length) {
    console.log(`✗ projects.js com projeto(s) inválido(s): ${JSON.stringify(validationErrors)}`);
    failures++;
  }
  const pages = ['/', '/trabalhos', '/sitemap.xml', ...getAllPublicProjects().map((p) => p.detailPath)];
  const html = {};
  for (const pg of pages) html[pg] = await (await fetch(BASE + pg)).text();

  const forbidden = [];
  for (const p of projects) {
    if (p.clientDisplay === 'anonymous' || !p.isPublic) {
      forbidden.push({ why: `nome de ${p.slug}`, text: p.title });
      if (p.url) forbidden.push({ why: `url de ${p.slug}`, text: new URL(p.url).hostname });
      if (p.demoUrl) forbidden.push({ why: `demoUrl de ${p.slug}`, text: new URL(p.demoUrl).hostname });
    }
    if (!p.isPublic) {
      forbidden.push({ why: `slug oculto ${p.slug}`, text: `/trabalhos/${p.slug}` });
      if (p.anonymousTitle) forbidden.push({ why: `título oculto ${p.slug}`, text: p.anonymousTitle });
    }
  }
  for (const [pg, body] of Object.entries(html)) {
    const lower = body.toLowerCase();
    for (const f of forbidden) {
      if (lower.includes(f.text.toLowerCase())) {
        console.log(`✗ vazamento em ${pg}: ${f.why} ("${f.text}")`);
        failures++;
      }
    }
  }
  if (!failures) console.log(`✓ trabalhos: nenhum vazamento de anônimo/oculto em ${pages.length} páginas`);
  return failures;
}

async function main() {
  const proc = spawn('node', ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, PORT: String(PORT) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let serverOutput = '';
  proc.stdout.on('data', (d) => (serverOutput += d.toString()));
  proc.stderr.on('data', (d) => (serverOutput += d.toString()));

  let failures = 1;
  try {
    await waitForServer(8000);
    failures = await runChecks();
  } catch (err) {
    console.log(`✗ Server não subiu a tempo: ${err.message}`);
    console.log(serverOutput);
  } finally {
    proc.kill();
  }

  if (failures > 0) {
    console.log(`\n${failures} verificação(ões) falharam.`);
    process.exit(1);
  }
  console.log('\nTudo certo — smoke test passou.');
}

main();
