const {
  BASE,
  CONTENT_UPDATED,
  organizationSchema,
  serviceSchema,
  geoServiceSchema,
  faqSchema,
} = require('../lib/seo');
const { faqCategoria, faqLgpdSeguranca, faqOperacional, faqGeo } = require('../lib/faq-data');
const {
  getFeaturedProjects,
  getAllPublicProjects,
  getPublicProjectBySlug,
  buildGrid,
  projectSchema,
} = require('../lib/projects');

// lastmod real por rota do sitemap. NÃO usar uma data global: lastmod inflado
// em todas as URLs faz o crawler perder confiança no sinal. Atualizar MANUALMENTE
// só a data da rota cujo conteúdo mudou (ex.: mexeu no /geo → bumpa '/geo').
const PAGE_UPDATED = {
  '/': '2026-12-11',
  '/geo': '2026-07-02',
  '/privacidade': '2026-07-02',
  '/termos': '2026-07-02',
  '/checklist-ia-pme': '2026-09-05',
  '/diagnostico': '2026-09-05',
  // Vale pra /trabalhos e todas as /trabalhos/{slug}: bumpar ao editar src/content/projects.js
  '/trabalhos': '2026-12-11',
};

const sharedLocals = {
  meta: {
    title: 'Pozzitech | Automação com IA para Empresas — Diagnóstico Gratuito',
    description: 'Transforme processos manuais em máquinas de eficiência com IA. Consultoria especializada em automação, atendimento com IA e CRM. Agende seu diagnóstico gratuito.',
    url: BASE,
    image: `${BASE}/og-image.jpg`,
    keywords: 'automação com IA, consultoria automação, chatbot, CRM automatizado, diagnóstico estratégico, redução de custos, inteligência artificial empresas',
  },
  whatsapp: {
    // 5511912840493 = WABA com chatbot recepcionista (roda no Pozzi Imob). Não trocar.
    // A mensagem PRECISA conter a palavra "Pozzitech" — é o marcador de origem do lead.
    number: process.env.WHATSAPP_NUMBER || '5511912840493',
    message: process.env.WHATSAPP_MESSAGE || 'Olá! Vim pela Pozzitech e gostaria de um diagnóstico gratuito de Automação com IA.',
  },
  calendly: {
    url: 'https://calendly.com/felipepozzi/30min',
  },
  contentUpdated: CONTENT_UPDATED,
};

// FAQ da home: quebra-objeção (conversão) + perguntas de categoria e LGPD (citação por LLMs)
const homeFaqs = [...faqOperacional, ...faqCategoria, ...faqLgpdSeguranca];

const homeController = {
  index(req, res) {
    res.render('index', {
      ...sharedLocals,
      testimonials: [],
      trabalhos: {
        grid: buildGrid(getFeaturedProjects()),
        hasMore: getAllPublicProjects().length > getFeaturedProjects().length,
      },
      faqs: homeFaqs,
      schemas: [organizationSchema, serviceSchema, faqSchema(homeFaqs)],
    });
  },

  geo(req, res) {
    res.render('geo', {
      ...sharedLocals,
      meta: {
        ...sharedLocals.meta,
        title: 'Auditoria de Visibilidade em IA (GEO) | Pozzitech',
        description: 'Sua empresa aparece quando perguntam ao ChatGPT, Gemini ou Perplexity sobre o seu segmento? Auditoria de Visibilidade em IA por R$ 1.500, relatório em até 5 dias úteis.',
        url: `${BASE}/geo`,
        keywords: 'GEO, Generative Engine Optimization, aparecer no ChatGPT, visibilidade em IA, auditoria GEO, SEO para IA, citação em IA',
      },
      whatsapp: {
        ...sharedLocals.whatsapp,
        // Mantém o marcador de origem "Pozzitech" (ver comentário em sharedLocals)
        message: 'Olá! Vim pela Pozzitech e quero saber se minha empresa aparece nas respostas de IA (Auditoria GEO).',
      },
      faqs: faqGeo,
      schemas: [organizationSchema, geoServiceSchema, faqSchema(faqGeo)],
    });
  },

  privacy(req, res) {
    res.render('privacy', {
      ...sharedLocals,
      meta: {
        ...sharedLocals.meta,
        title: 'Política de Privacidade | Pozzitech',
        description: 'Saiba como a Pozzitech coleta, utiliza e protege seus dados pessoais, em conformidade com a LGPD.',
        url: `${BASE}/privacidade`,
      },
      schemas: [organizationSchema],
    });
  },

  terms(req, res) {
    res.render('terms', {
      ...sharedLocals,
      meta: {
        ...sharedLocals.meta,
        title: 'Termos de Uso | Pozzitech',
        description: 'Termos e condições de uso do site Pozzitech. Leia antes de utilizar nossos serviços.',
        url: `${BASE}/termos`,
      },
      schemas: [organizationSchema],
    });
  },

  checklistIaPme(req, res) {
    res.render('checklist-ia-pme', {
      ...sharedLocals,
      meta: {
        ...sharedLocals.meta,
        title: 'Checklist de Automação com IA para PMEs | Pozzitech',
        description: 'Checklist prático pra descobrir o que automatizar primeiro na sua empresa com IA: atendimento, processos internos, marketing e vendas. Material gratuito.',
        url: `${BASE}/checklist-ia-pme`,
        keywords: 'checklist automação IA, automação para PME, o que automatizar primeiro, IA para pequenas empresas, automação WhatsApp',
      },
      whatsapp: {
        ...sharedLocals.whatsapp,
        // Mantém o marcador de origem "Pozzitech" (ver comentário em sharedLocals)
        message: 'Olá! Vim pelo checklist de automação da Pozzitech e quero meu diagnóstico gratuito.',
      },
      schemas: [organizationSchema],
    });
  },

  diagnostico(req, res) {
    res.render('diagnostico', {
      ...sharedLocals,
      meta: {
        ...sharedLocals.meta,
        title: 'Diagnóstico gratuito — sua empresa precisa de automação com IA? | Pozzitech',
        description: 'Autodiagnóstico rápido para PMEs: 8 sinais de que sua operação está perdendo tempo e dinheiro com trabalho manual — e o que automatizar primeiro com IA.',
        url: `${BASE}/diagnostico`,
        keywords: 'diagnóstico automação IA, minha empresa precisa de IA, automação para PME, diagnóstico gratuito automação, sinais para automatizar',
      },
      whatsapp: {
        ...sharedLocals.whatsapp,
        // Mantém o marcador de origem "Pozzitech" (ver comentário em sharedLocals)
        message: 'Olá! Vim pelo diagnóstico da Pozzitech e quero analisar a automação da minha empresa.',
      },
      schemas: [organizationSchema],
    });
  },

  trabalhos(req, res) {
    res.render('trabalhos', {
      ...sharedLocals,
      meta: {
        ...sharedLocals.meta,
        title: 'Trabalhos | Pozzitech',
        description: 'Produtos próprios e projetos para PMEs brasileiras construídos pela Pozzitech: plataformas com IA, ferramentas, automação e sistemas sob medida.',
        url: `${BASE}/trabalhos`,
      },
      grid: buildGrid(getAllPublicProjects()),
      schemas: [organizationSchema],
    });
  },

  trabalho(req, res, next) {
    // isPublic: false e slugs desconhecidos caem no 404 padrão
    const p = getPublicProjectBySlug(req.params.slug);
    if (!p) return next();
    res.render('trabalho', {
      ...sharedLocals,
      p,
      meta: {
        ...sharedLocals.meta,
        title: `${p.title} — Trabalhos | Pozzitech`,
        description: p.summary,
        url: `${BASE}${p.detailPath}`,
        ...(p.desktopImage
          ? { image: `${BASE}${p.desktopImage.src}`, imageWidth: 1280, imageHeight: 800 }
          : {}),
      },
      // Header, botão flutuante e CTA final já levam o contexto do projeto (com o marcador "Pozzitech")
      whatsapp: { ...sharedLocals.whatsapp, message: p.whatsappMessage },
      schemas: [organizationSchema, projectSchema(p)],
    });
  },

  sitemap(req, res) {
    const pages = [
      { loc: `${BASE}/`, path: '/', priority: '1.0' },
      { loc: `${BASE}/geo`, path: '/geo', priority: '0.9' },
      { loc: `${BASE}/checklist-ia-pme`, path: '/checklist-ia-pme', priority: '0.6' },
      { loc: `${BASE}/diagnostico`, path: '/diagnostico', priority: '0.6' },
      { loc: `${BASE}/trabalhos`, path: '/trabalhos', priority: '0.7' },
      // Só isPublic (getAllPublicProjects já filtra); slugs de anônimos são neutros
      ...getAllPublicProjects().map((p) => ({
        loc: `${BASE}${p.detailPath}`,
        path: '/trabalhos',
        priority: '0.5',
      })),
      { loc: `${BASE}/privacidade`, path: '/privacidade', priority: '0.3' },
      { loc: `${BASE}/termos`, path: '/termos', priority: '0.3' },
    ];
    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map(
        (p) =>
          `  <url><loc>${p.loc}</loc><lastmod>${PAGE_UPDATED[p.path] || CONTENT_UPDATED}</lastmod><priority>${p.priority}</priority></url>`
      ),
      '</urlset>',
    ].join('\n');
    res.type('application/xml').send(xml);
  },
};

module.exports = homeController;
