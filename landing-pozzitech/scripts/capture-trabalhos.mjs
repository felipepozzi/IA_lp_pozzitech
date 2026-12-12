// Captura screenshots dos trabalhos `named` com `url` → WebP em
// src/public/img/trabalhos/{slug}/{desktop,mobile}.webp (fora de /trabalhos pra não colidir com a rota)
//
// Roda MANUALMENTE, nunca no build (o build não pode depender de sites externos).
// Playwright e sharp não são dependências do projeto (pra não pesar a imagem Docker):
//
//   npm i --no-save playwright sharp && npx playwright install chromium
//   (ou: NODE_PATH=../../ia_imob_pozzibon/node_modules npm run capture:trabalhos)
//   npm run capture:trabalhos              # todos
//   npm run capture:trabalhos -- calc-colmeia   # só um slug
//
// Anônimos NÃO são capturados (usam o placeholder de gradiente).
// Depois de capturar: commitar as imagens e fazer deploy (a detecção é no boot).

import { createRequire } from 'module';
import { mkdir } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, '..', 'src', 'public', 'img', 'trabalhos');

const VIEWPORTS = {
  desktop: { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};

async function loadDeps() {
  // require (e não import) respeita NODE_PATH: dá pra reaproveitar o node_modules
  // de outro projeto que já tenha playwright + sharp, sem instalar nada aqui.
  try {
    const { chromium } = require('playwright');
    const sharp = require('sharp');
    return { chromium, sharp };
  } catch {
    console.error('Faltam dependências. Rode:\n  npm i --no-save playwright sharp && npx playwright install chromium\n' +
      'ou reaproveite outro projeto:\n  NODE_PATH=../../ia_imob_pozzibon/node_modules npm run capture:trabalhos');
    process.exit(1);
  }
}

async function main() {
  const { _validProjects } = require('../src/lib/projects.js');
  const only = process.argv[2];
  const targets = _validProjects.filter(
    (p) => p.clientDisplay === 'named' && p.url && (!only || p.slug === only)
  );
  if (!targets.length) {
    console.log(only ? `Nenhum projeto named com url e slug "${only}".` : 'Nenhum projeto para capturar.');
    return;
  }

  const { chromium, sharp } = await loadDeps();
  const browser = await chromium.launch();
  let failures = 0;

  try {
    for (const p of targets) {
      const dir = path.join(OUT_DIR, p.slug);
      await mkdir(dir, { recursive: true });
      for (const [kind, viewport] of Object.entries(VIEWPORTS)) {
        const { width, height, ...ctxOpts } = viewport;
        const context = await browser.newContext({ viewport: { width, height }, ...ctxOpts, locale: 'pt-BR' });
        const page = await context.newPage();
        try {
          await page.goto(p.url, { waitUntil: 'load', timeout: 45000 });
          // Sites com conexão sempre aberta (analytics, captcha) nunca ficam "idle":
          // espera a rede acalmar por no máx. 8s e segue.
          await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(1500); // animações de entrada
          // Esconde banner de cookies e botões flutuantes (WhatsApp, chat): todo
          // elemento fixed/sticky que não está no topo. O header fica.
          await page.evaluate(() => {
            for (const el of document.querySelectorAll('body *')) {
              const pos = getComputedStyle(el).position;
              if ((pos === 'fixed' || pos === 'sticky') && el.getBoundingClientRect().top > 120) {
                el.style.setProperty('display', 'none', 'important');
              }
            }
          });
          await page.waitForTimeout(300);
          const png = await page.screenshot({ type: 'png', fullPage: false });
          const out = path.join(dir, `${kind}.webp`);
          await sharp(png).resize({ width }).webp({ quality: 80 }).toFile(out);
          console.log(`✓ ${p.slug} ${kind} → ${path.relative(process.cwd(), out)}`);
        } catch (err) {
          failures++;
          console.error(`✗ ${p.slug} ${kind}: ${err.message}`);
        } finally {
          await context.close();
        }
      }
    }
  } finally {
    await browser.close();
  }
  if (failures) process.exitCode = 1;
}

main();
