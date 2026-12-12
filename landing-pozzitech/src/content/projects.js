'use strict';

// ─────────────────────────────────────────────────────────────
// Seção "Trabalhos" — fonte única de dados.
// Novo projeto = novo objeto aqui (+ `npm run capture:trabalhos` se for
// `named` com `url`). Nenhum componente precisa mudar.
//
// Regras (ver src/lib/projects.js → getPublicProject):
//  - isPublic: false → não aparece em lugar nenhum (home, /trabalhos, detalhe, sitemap)
//  - clientDisplay: "anonymous" → usa anonymousTitle; url, demoUrl e media são removidos.
//    O slug precisa ser NEUTRO (nunca conter o nome do cliente) — é validado no boot.
//  - Sem métrica inventada: só fatos que a página/repo do projeto sustenta.
// ─────────────────────────────────────────────────────────────

/**
 * @typedef {"produto" | "cliente"} ProjectGroup
 * @typedef {"imobiliario" | "ia-automacao" | "ferramentas" | "varejo-fiscal" | "marca-conteudo" | "agentes-infra"} ProjectCategory
 * @typedef {"no-ar" | "demo" | "em-construcao" | "privado"} ProjectStatus
 *
 * @typedef {Object} ProjectMedia
 * @property {string} src   caminho público, ex.: /img/trabalhos/{slug}/desktop.webp
 * @property {string} alt
 * @property {"desktop" | "mobile"} kind
 *
 * @typedef {Object} Project
 * @property {string} slug                 neutro quando anonymous
 * @property {ProjectGroup} group          "produto" = produto Pozzitech | "cliente" = projeto para cliente
 * @property {ProjectCategory} category
 * @property {ProjectStatus} status
 * @property {"named" | "anonymous"} clientDisplay
 * @property {string} title                usado quando named (NUNCA sai do servidor quando anonymous)
 * @property {string} [anonymousTitle]     obrigatório quando anonymous
 * @property {string} summary              1-2 frases, só fatos verificáveis
 * @property {string[]} highlights         3-5 bullets curtos, sem métrica inventada
 * @property {string[]} stack
 * @property {string} [url]                omitido automaticamente quando anonymous
 * @property {string} [demoUrl]
 * @property {ProjectMedia[]} [media]      se omitido, é detectado em src/public/img/trabalhos/{slug}/
 * @property {boolean} featured            aparece na home (máx. 6)
 * @property {number} order
 * @property {boolean} isPublic
 */

/** @type {Project[]} */
const projects = [
  {
    slug: 'pozzi-imoveis',
    group: 'produto',
    category: 'imobiliario',
    status: 'no-ar',
    clientDisplay: 'named',
    title: 'Pozzi Imóveis',
    summary:
      'Plataforma white-label para corretores que capta e qualifica leads com IA, com atendimento por WhatsApp, landing page própria e chatbot.',
    highlights: [
      'Qualificação por IA com score e temperatura do lead',
      'Landing page por corretor em subdomínio próprio',
      'Cadência automatizada por e-mail e WhatsApp',
      'Publicação em Viva Real, ZAP e OLX',
      'Painel de transparência das ações da IA e app PWA',
    ],
    stack: ['Next.js 14', 'TypeScript', 'Tailwind', 'Supabase', 'Claude API', 'Asaas', 'Cloudflare R2'],
    url: 'https://pozzi.imb.br/',
    demoUrl: 'https://demo.pozzi.imb.br',
    featured: true,
    order: 1,
    isPublic: true,
  },
  {
    slug: 'calc-colmeia',
    group: 'produto',
    category: 'ferramentas',
    status: 'no-ar',
    clientDisplay: 'named',
    title: 'Calc Colmeia',
    summary:
      'Calculadora gratuita de custo e preço de impressão 3D para o Brasil: lê peso e tempo direto do arquivo fatiado (.3mf/.gcode), com processamento no navegador.',
    highlights: [
      'Comparação de lucro por canal: Shopee, Mercado Livre e venda direta',
      'Tarifa de energia por distribuidora, taxa de falha e margem alvo',
      'Cerca de 156 páginas de referência (comparativos, tarifas, custo por hora, guias) para SEO',
      'Funil para o Colmeia3D',
    ],
    stack: ['Next.js 16', 'React 19', 'Tailwind 4', 'Supabase', 'Vitest'],
    url: 'https://custoimpressao3d.com.br/',
    featured: true,
    order: 2,
    isPublic: true,
  },
  {
    slug: 'colmeia3d',
    group: 'produto',
    category: 'ia-automacao',
    status: 'em-construcao',
    clientDisplay: 'named',
    title: 'Colmeia3D',
    summary:
      'Gestão de fazenda de impressão 3D: fila de produção que escolhe a impressora pelo material e disponibilidade, estoque com baixa automática e custo real por impressão. Roda na rede local.',
    highlights: [
      'Fila automática por material carregado e disponibilidade',
      'Opera local: a fila continua sem internet',
      'Mesmo motor de custo da Calc Colmeia',
      'Demo pública com impressoras simuladas',
    ],
    stack: ['Node.js', 'TypeScript', 'Fastify', 'React + Vite', 'SQLite', 'MQTT', 'Telegram'],
    url: 'https://colmeia3d.com.br/',
    demoUrl: 'https://demo.colmeia3d.com.br',
    featured: true,
    order: 3,
    isPublic: true,
  },
  {
    slug: 'ecommerce-cafe-especial',
    group: 'cliente',
    category: 'marca-conteudo',
    status: 'no-ar',
    clientDisplay: 'named', // autorizado pelo cliente (confirmado pelo Felipe em 12/12/2026)
    title: 'Universo do Cinza',
    anonymousTitle: 'Loja de café especial com quadrinhos',
    summary:
      'Landing page de conversão para uma marca de café especial com HQ autoral, com pedido iniciado por WhatsApp.',
    highlights: [
      'Pedido por WhatsApp ou formulário',
      'Formulário para clientes enviarem histórias',
      'Foco em venda para todo o Brasil',
    ],
    stack: ['Next.js 16', 'Tailwind', 'Supabase', 'Resend', 'Cloudflare Turnstile', 'Docker'],
    url: 'https://universodocinza.com.br/',
    featured: true,
    order: 4,
    isPublic: true,
  },
  {
    slug: 'pdv-livraria',
    group: 'cliente',
    category: 'varejo-fiscal',
    status: 'privado',
    clientDisplay: 'anonymous',
    title: 'PDV Nuno',
    anonymousTitle: 'PDV para livraria independente',
    summary:
      'Ponto de venda local-first com maquininha integrada, controle de caixa e estoque, e sincronização com a nuvem.',
    highlights: [
      'Integração com maquininha SmartPOS (e-Rede) pela rede local',
      'Ciclo completo de venda, caixa, estoque e auditoria',
      'Relatórios e importação de produtos por CSV/XLSX',
      'Operação offline com fila de sincronização',
    ],
    stack: ['Node.js', 'Express', 'SQLite', 'Docker'],
    featured: true,
    order: 5,
    isPublic: true,
  },
  {
    slug: 'sistema-multi-agente',
    group: 'produto',
    category: 'agentes-infra',
    status: 'privado',
    clientDisplay: 'named',
    title: 'Pozzibot — sistema multi-agente',
    summary:
      'Orquestrador com agentes consultores e executores que opera a infraestrutura da Pozzitech: deploy por Telegram, monitoramento de containers e relatório diário.',
    highlights: [
      'Advisors (estratégia, segurança, SRE, marketing, diagnóstico) separados de executors',
      'Deploy por comando no Telegram',
      'Monitoramento de containers com alerta',
    ],
    stack: ['Node.js', 'PM2', 'Claude Code', 'Docker', 'Telegram'],
    featured: true,
    order: 6,
    isPublic: true,
  },
  // Apps de uso pessoal/familiar — começam ocultos (decisão do Felipe)
  {
    slug: 'precificador-artesanato',
    group: 'produto',
    category: 'ferramentas',
    status: 'privado',
    clientDisplay: 'anonymous',
    title: 'Costurinhas by Keila',
    anonymousTitle: 'Precificador para artesanato',
    summary: 'App PWA de precificação de peças com materiais normalizados, margem e taxa por canal de venda.',
    highlights: ['PWA instalável', 'Recalcula todas as peças ao mudar o preço de um material'],
    stack: ['Next.js 14', 'SQLite', 'NextAuth'],
    featured: false,
    order: 7,
    isPublic: false,
  },
  {
    slug: 'precificador-tatuagem',
    group: 'cliente',
    category: 'ferramentas',
    status: 'privado',
    clientDisplay: 'anonymous',
    title: 'CavFoxy Ink',
    anonymousTitle: 'Precificador para estúdio de tatuagem',
    summary: 'Fork do precificador adaptado a sessões, estilo, região e retoque. Aguardando deploy.',
    highlights: ['Preço por sessão e projeto fechado', 'Taxas por parcelamento'],
    stack: ['Next.js 14', 'SQLite', 'NextAuth'],
    featured: false,
    order: 8,
    isPublic: false,
  },
];

const CATEGORY_LABELS = {
  imobiliario: { label: 'Imobiliário', icon: '🏠' },
  'ia-automacao': { label: 'IA e automação', icon: '🤖' },
  ferramentas: { label: 'Ferramentas', icon: '🧮' },
  'varejo-fiscal': { label: 'Varejo e fiscal', icon: '🧾' },
  'marca-conteudo': { label: 'Marca e conteúdo', icon: '🎨' },
  'agentes-infra': { label: 'Agentes e infraestrutura', icon: '⚙️' },
};

const STATUS_LABELS = {
  'no-ar': 'No ar',
  demo: 'Demo pública',
  'em-construcao': 'Em construção',
  privado: 'Projeto privado',
};

const GROUP_LABELS = {
  produto: 'Produtos Pozzitech',
  cliente: 'Projetos para clientes',
};

module.exports = { projects, CATEGORY_LABELS, STATUS_LABELS, GROUP_LABELS };
