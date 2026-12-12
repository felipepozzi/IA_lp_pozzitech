'use strict';

// Verifica url/demoUrl dos trabalhos públicos e nomeados (HEAD, fallback GET).
// AVISA, nunca quebra: sai sempre com código 0. Roda no deploy.sh (best-effort).
// Uso: npm run check:links

const { _validProjects } = require('../src/lib/projects');

const TIMEOUT_MS = 10000;

async function probe(url) {
  for (const method of ['HEAD', 'GET']) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, { method, redirect: 'follow', signal: ctrl.signal });
      if (res.ok) return { ok: true, status: res.status };
      if (method === 'GET') return { ok: false, status: res.status };
    } catch (err) {
      if (method === 'GET') return { ok: false, status: err.name === 'AbortError' ? 'timeout' : err.message };
    } finally {
      clearTimeout(timer);
    }
  }
  return { ok: false, status: 'erro' };
}

async function main() {
  const targets = [];
  for (const p of _validProjects) {
    if (!p.isPublic || p.clientDisplay !== 'named') continue;
    if (p.url) targets.push({ slug: p.slug, kind: 'url', url: p.url });
    if (p.demoUrl) targets.push({ slug: p.slug, kind: 'demoUrl', url: p.demoUrl });
  }

  const results = await Promise.all(targets.map(async (t) => ({ ...t, ...(await probe(t.url)) })));
  let broken = 0;
  for (const r of results) {
    console.log(`${r.ok ? '✓' : '⚠'} [${r.slug}] ${r.kind} ${r.url} -> ${r.status}`);
    if (!r.ok) broken++;
  }
  console.log(broken ? `\n⚠ ${broken} link(s) com problema nos Trabalhos (não bloqueia o deploy).` : '\n✓ Todos os links dos Trabalhos respondem.');
}

main().catch((err) => {
  console.error('⚠ check-links falhou:', err.message);
}).finally(() => process.exit(0));
