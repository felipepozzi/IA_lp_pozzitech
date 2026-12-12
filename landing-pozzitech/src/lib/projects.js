'use strict';

// Regras de render da seção "Trabalhos". getPublicProject() é a ÚNICA porta
// por onde um projeto chega às views: nada lê src/content/projects.js direto.

const fs = require('fs');
const path = require('path');
const { BASE } = require('./seo');
const {
  projects,
  CATEGORY_LABELS,
  STATUS_LABELS,
  GROUP_LABELS,
} = require('../content/projects');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const MAX_FEATURED = 6;
const GROUPS = ['produto', 'cliente'];
const SOFTWARE_CATEGORIES = new Set(['imobiliario', 'ferramentas', 'ia-automacao']);

function slugify(str) {
  return String(str)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// ── Validação (fail closed: projeto inválido NÃO renderiza) ──
function validate(p) {
  const errors = [];
  if (!p.slug || slugify(p.slug) !== p.slug) errors.push('slug inválido (use kebab-case)');
  if (!GROUP_LABELS[p.group]) errors.push(`group desconhecido: ${p.group}`);
  if (!CATEGORY_LABELS[p.category]) errors.push(`category desconhecida: ${p.category}`);
  if (!STATUS_LABELS[p.status]) errors.push(`status desconhecido: ${p.status}`);
  if (!p.summary) errors.push('summary vazio');
  if (p.clientDisplay === 'anonymous') {
    if (!p.anonymousTitle) errors.push('anonymous sem anonymousTitle');
    // Slug neutro: nenhuma palavra (4+ letras) do nome real pode aparecer no slug
    const leaked = slugify(p.title)
      .split('-')
      .filter((w) => w.length >= 4 && p.slug.split('-').includes(w));
    if (leaked.length) errors.push(`slug de projeto anônimo contém o nome do cliente: ${leaked.join(', ')}`);
  } else if (p.clientDisplay !== 'named') {
    errors.push(`clientDisplay desconhecido: ${p.clientDisplay}`);
  }
  return errors;
}

const validationErrors = [];
const seenSlugs = new Set();
const validProjects = projects.filter((p) => {
  const errors = validate(p);
  if (seenSlugs.has(p.slug)) errors.push('slug duplicado');
  seenSlugs.add(p.slug);
  if (errors.length) {
    validationErrors.push({ slug: p.slug, errors });
    console.error(`[trabalhos] projeto "${p.slug}" ignorado: ${errors.join('; ')}`);
    return false;
  }
  return true;
});

// ── Mídia: explícita em projects.js, ou detectada em public/img/trabalhos/{slug}/ ──
function detectMedia(p, publicTitle) {
  if (p.media && p.media.length) return p.media;
  const found = [];
  for (const kind of ['desktop', 'mobile']) {
    const rel = `/img/trabalhos/${p.slug}/${kind}.webp`; // fora de /trabalhos/: não colide com a rota de detalhe
    if (fs.existsSync(path.join(PUBLIC_DIR, rel))) {
      found.push({
        src: rel,
        kind,
        alt: `Tela ${kind === 'desktop' ? 'no computador' : 'no celular'} do ${publicTitle}`,
      });
    }
  }
  return found;
}

function withUtm(url, slug) {
  const u = new URL(url);
  u.searchParams.set('utm_source', 'pozzitech');
  u.searchParams.set('utm_medium', 'portfolio');
  u.searchParams.set('utm_campaign', slug);
  return u.toString();
}

/**
 * Projeção pública de um projeto. Para anônimos: título genérico, sem url,
 * sem demoUrl, sem mídia. O nome real (`title`) nunca sai daqui.
 */
function getPublicProject(p) {
  if (!p || !p.isPublic) return null;
  const anonymous = p.clientDisplay === 'anonymous';
  const title = anonymous ? p.anonymousTitle : p.title;
  const url = !anonymous && p.url ? withUtm(p.url, p.slug) : null;
  const demoUrl = !anonymous && p.demoUrl ? withUtm(p.demoUrl, p.slug) : null;
  const media = anonymous ? [] : detectMedia(p, title);
  const stack = p.stack || [];

  return {
    slug: p.slug,
    group: p.group,
    groupLabel: GROUP_LABELS[p.group],
    category: p.category,
    categoryLabel: CATEGORY_LABELS[p.category].label,
    categoryIcon: CATEGORY_LABELS[p.category].icon,
    status: p.status,
    statusLabel: STATUS_LABELS[p.status],
    anonymous,
    title,
    summary: p.summary,
    highlights: p.highlights || [],
    stack,
    url,
    demoUrl,
    rawUrl: !anonymous && p.url ? p.url : null, // só pro JSON-LD (sem UTM)
    media,
    desktopImage: media.find((m) => m.kind === 'desktop') || null,
    mobileImage: media.find((m) => m.kind === 'mobile') || null,
    featured: !!p.featured,
    order: p.order,
    detailPath: `/trabalhos/${p.slug}`,
    whatsappMessage: whatsappMessageFor({ title }),
  };
}

const publicProjects = validProjects
  .map(getPublicProject)
  .filter(Boolean)
  .sort((a, b) => a.order - b.order);

function getFeaturedProjects() {
  return publicProjects.filter((p) => p.featured).slice(0, MAX_FEATURED);
}

function getAllPublicProjects() {
  return publicProjects;
}

function getPublicProjectBySlug(slug) {
  return publicProjects.find((p) => p.slug === slug) || null;
}

/** Agrupa em blocos ("Produtos Pozzitech", "Projetos para clientes") e lista as categorias presentes. */
function buildGrid(list) {
  const blocks = GROUPS.map((group) => ({
    group,
    label: GROUP_LABELS[group],
    items: list.filter((p) => p.group === group),
  })).filter((b) => b.items.length);
  const categories = Object.entries(CATEGORY_LABELS)
    .filter(([key]) => list.some((p) => p.category === key))
    .map(([key, v]) => ({ key, label: v.label }));
  return { blocks, categories };
}

// Mesmo formato de link dos CTAs da landing (wa.me/{número}?text=...).
// A mensagem precisa conter "Pozzitech" — é o marcador de origem do lead no chatbot.
function whatsappMessageFor(p) {
  return `Olá! Vi o projeto "${p.title}" no site da Pozzitech e gostaria de uma conversa sobre algo parecido.`;
}

function whatsappLink(number, message) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** JSON-LD da página de detalhe. Anônimos: sem url do projeto, sem nome de cliente. */
function projectSchema(p) {
  const isSoftware = SOFTWARE_CATEGORIES.has(p.category) && !!p.rawUrl;
  const schema = {
    '@context': 'https://schema.org',
    '@type': isSoftware ? 'SoftwareApplication' : 'CreativeWork',
    name: p.title,
    description: p.summary,
    creator: { '@id': `${BASE}/#org` },
    mainEntityOfPage: `${BASE}${p.detailPath}`,
    keywords: p.stack.join(', '),
  };
  if (p.rawUrl) schema.url = p.rawUrl;
  if (p.desktopImage) schema.image = `${BASE}${p.desktopImage.src}`;
  if (isSoftware) {
    schema.applicationCategory = 'BusinessApplication';
    schema.operatingSystem = 'Web';
  }
  return schema;
}

module.exports = {
  getPublicProject,
  getFeaturedProjects,
  getAllPublicProjects,
  getPublicProjectBySlug,
  buildGrid,
  whatsappMessageFor,
  whatsappLink,
  projectSchema,
  validationErrors,
  // usados pelos scripts de captura/verificação
  _validProjects: validProjects,
};
