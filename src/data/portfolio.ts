import academiaSpartansImg from '@/assets/projects/academia-spartans.jpg'
import dontStopImg from '@/assets/projects/dont-stop.jpg'
import encantadasImg from '@/assets/projects/encantadas.jpg'
import oficina043Img from '@/assets/projects/oficina-403.jpg'
import surfBurguerImg from '@/assets/projects/surf-burguer.jpg'
import thiagoAdvinculaImg from '@/assets/projects/thiago-advincula.jpg'
import valeDasAraucariasImg from '@/assets/projects/vale-das-araucarias.jpg'

export interface WebProject {
  id: string
  index: string
  name: string
  category: string
  url: string
  domain: string
  image: string
  summary: string
  tags: string[]
  accent: string
  year: string
}

export interface EngineeringHighlight {
  id: string
  badge: string
  title: string
  description: string
  stack: string[]
  accent: string
  highlightNote: string
}

export interface TimelineEntry {
  id: string
  period: string
  role: string
  org: string
  type: 'Experiência' | 'Formação'
  description: string
  skills: string[]
}

export interface EngineeringNote {
  topic: string
  title: string
  takeaway: string
  url: string
}

export const PROFILE = {
  name: 'Lucas Pivovar',
  shortName: 'LP',
  role: 'Desenvolvedor Full Stack',
  headlineStack: 'Vue.js · TypeScript · Node.js · NestJS',
  location: 'Curitiba, PR, Brasil',
  email: 'lucaspivovarcaetano@gmail.com',
  whatsappDisplay: '(41) 98818-8085',
  whatsappUrl:
    'https://wa.me/5541988188085?text=Ol%C3%A1%20Lucas%2C%20vi%20seu%20portf%C3%B3lio%20e%20gostaria%20de%20conversar!',
  linkedin: 'https://www.linkedin.com/in/lucaspivovar/',
  manifesto:
    'Cada projeto merece identidade própria. Prefiro fugir do padrão genérico, pensar no design com autenticidade e construir o código com base sólida para funcionar bem de verdade.',
  bioLead:
    'Desenvolvedor Full Stack especializado em arquitetar e construir aplicações web de ponta a ponta, unindo design autêntico com personalidade, front-end fluido e back-end seguro.',
  bioSecondary:
    'Atuo hoje como Full Stack Independente entregando produtos digitais e integrações completas para empresas e marcas, com bagagem em produção pela Rappu Digital, Técnico em Desenvolvimento de Sistemas (3 anos) e graduando em ADS pela PUCPR.',
}

export const PROCESS_PILLARS = [
  {
    code: '01',
    title: 'Design autêntico & identidade',
    description:
      'Fujo de layouts genéricos. Cada projeto nasce com direção visual própria, tipografia pensada e micro-interações que traduzem a personalidade real da marca.',
  },
  {
    code: '02',
    title: 'Arquitetura & contratos claros',
    description:
      'Antes de sair codando, alinho modelo de dados, contratos de API, fluxos síncronos vs assíncronos e regras de negócio para entregar com previsibilidade.',
  },
  {
    code: '03',
    title: 'Performance & produção real',
    description:
      'Front-end rápido em Vue 3 + TypeScript + GSAP conectado a back-ends seguros em NestJS ou Laravel com Docker, idempotência e cuidado com LGPD.',
  },
] as const

export const STACK_GROUPS = [
  {
    id: 'frontend',
    label: 'Front-end',
    items: [
      'Vue 3 (Composition API)',
      'Vue 2',
      'TypeScript',
      'JavaScript ES6+',
      'Pinia / Vuex',
      'Vue Router',
      'Tailwind CSS',
      'GSAP',
      'HTML5 / CSS3',
      'Core Web Vitals & SEO',
    ],
  },
  {
    id: 'backend',
    label: 'Back-end & APIs',
    items: [
      'Node.js',
      'NestJS',
      'PHP',
      'Laravel',
      'APIs RESTful',
      'JWT & OAuth',
      'Idempotência & Filas',
      'Clean Architecture',
      'SOLID',
      'Integração de Sistemas',
    ],
  },
  {
    id: 'data',
    label: 'Dados, Mobile & Infra',
    items: [
      'PostgreSQL',
      'MySQL',
      'IndexedDB (Offline-First)',
      'Prisma',
      'TypeORM',
      'Eloquent',
      'Capacitor (Android)',
      'Docker',
      'Git & GitHub',
      'Python',
    ],
  },
] as const

export const MARQUEE_ITEMS = [
  'VUE 3',
  'TYPESCRIPT',
  'NESTJS',
  'NODE.JS',
  'LARAVEL',
  'POSTGRESQL',
  'DOCKER',
  'CAPACITOR',
  'CLEAN ARCHITECTURE',
  'REST APIS',
]

export const WEB_PROJECTS: WebProject[] = [
  {
    id: 'thiago-advincula',
    index: '01',
    name: 'Thiago Advincula Switch',
    category: 'E-commerce · Nintendo Switch',
    url: 'https://thiago-advincula-switch.vercel.app/',
    domain: 'thiago-advincula-switch.vercel.app',
    image: thiagoAdvinculaImg,
    summary:
      'Loja de consoles Nintendo Switch (OLED, V2 e Lite) com revisão técnica, carrinho interativo e identidade vibrante inspirada no universo Nintendo.',
    tags: ['Catálogo & Carrinho', 'Nintendo UI', 'Front-end'],
    accent: '#e60012',
    year: '2025',
  },
  {
    id: 'encantadas',
    index: '02',
    name: 'Coleção Encantadas',
    category: 'Joalheria Óptica · Luxo',
    url: 'https://encantadas.vercel.app/',
    domain: 'encantadas.vercel.app',
    image: encantadasImg,
    summary:
      'Experiência digital para coleção de joalheria óptica em ouro 18K e acetato italiano, com direção editorial sofisticada e provador virtual no rosto.',
    tags: ['Provador Virtual', 'Design Editorial', 'E-commerce'],
    accent: '#9a7b4f',
    year: '2025',
  },
  {
    id: 'oficina-403',
    index: '03',
    name: 'Oficina 043',
    category: 'Automotivo & Estética',
    url: 'https://oficina-403.vercel.app/',
    domain: 'oficina-403.vercel.app',
    image: oficina043Img,
    summary:
      'Site para oficina de funilaria, pintura e estética automotiva em Santa Felicidade (Curitiba), com antes e depois e fluxo ágil de orçamento via WhatsApp.',
    tags: ['Conversão', 'UI Premium', 'WhatsApp'],
    accent: '#ca9a2e',
    year: '2025',
  },
  {
    id: 'surf-burguer',
    index: '04',
    name: 'Surf Burguer Lanches',
    category: 'Gastronomia & Delivery',
    url: 'https://surf-burguer.vercel.app/',
    domain: 'surf-burguer.vercel.app',
    image: surfBurguerImg,
    summary:
      'Cardápio digital para hamburgueria artesanal no Alto Boqueirão com sacola de pedidos, combos família e envio direto pelo WhatsApp.',
    tags: ['Cardápio Digital', 'Sacola', 'Mobile UX'],
    accent: '#eab308',
    year: '2025',
  },
  {
    id: 'academia-spartans',
    index: '05',
    name: 'Academia Spartans',
    category: 'Fitness · Em Produção',
    url: 'https://www.academiaspartans.com.br/',
    domain: 'academiaspartans.com.br',
    image: academiaSpartansImg,
    summary:
      'Site oficial em produção para academia de musculação no Tatuquara (Curitiba), destacando estrutura, planos claros e agendamento de aula experimental.',
    tags: ['Produção', 'SEO Local', 'Conversão'],
    accent: '#dc2626',
    year: '2025',
  },
  {
    id: 'dont-stop',
    index: '06',
    name: "Academia Don't Stop",
    category: 'Fitness & Portal do Aluno',
    url: 'https://dont-stop-one.vercel.app/',
    domain: 'dont-stop-one.vercel.app',
    image: dontStopImg,
    summary:
      'Plataforma para academia de musculação e hipertrofia em Araucária com visual de alto impacto, planos, equipe e área dedicada ao mensalista.',
    tags: ['Área do Mensalista', 'Performance', 'Web App'],
    accent: '#dc2626',
    year: '2025',
  },
  {
    id: 'vale-das-araucarias',
    index: '07',
    name: 'Vale das Araucárias',
    category: 'Institucional · Atendimento 24h',
    url: 'https://funeraria-vale-das-araucarias.vercel.app/',
    domain: 'funeraria-vale-das-araucarias.vercel.app',
    image: valeDasAraucariasImg,
    summary:
      'Site institucional acolhedor para assistência funerária 24h e planos familiares em Araucária e RMC, priorizando clareza, respeito e contato imediato.',
    tags: ['Institucional', 'Acessibilidade', 'UX'],
    accent: '#115e59',
    year: '2025',
  },
]

export const ENGINEERING_HIGHLIGHTS: EngineeringHighlight[] = [
  {
    id: 'treinopro',
    badge: 'Mobile Offline-First · Em desenvolvimento',
    title: 'TreinoPro (Android)',
    description:
      'Aplicativo nativo Android para criação de planos de treino, histórico de cargas, gráficos de frequência/peso e cronômetro de descanso, funcionando 100% offline com persistência local em IndexedDB e camadas desacopladas em Clean Architecture e SOLID.',
    stack: ['Vue 3', 'TypeScript', 'Capacitor 8', 'IndexedDB', 'SOLID'],
    accent: '#16a34a',
    highlightNote: 'Arquitetura pronta para sincronizar com API na nuvem sem reescrever telas.',
  },
  {
    id: 'secure-forms',
    badge: 'Open Source · AI Agent Skill',
    title: 'secure-fullstack-forms',
    description:
      'Skill agnóstica de framework (/secure-form e /audit-forms) que audita e blinda formulários ponta a ponta contra Mass Assignment, SQL Injection, XSS, ausência de validação de schema e double-submit em múltiplas stacks.',
    stack: ['Security', 'Vue / React', 'NestJS / Laravel', 'Rate Limit & CSRF'],
    accent: '#e60012',
    highlightNote: 'Publicada em código aberto com instalação via npx skills add.',
  },
]

export const ENGINEERING_NOTES: EngineeringNote[] = [
  {
    topic: 'API Design',
    title: 'Idempotency Keys em checkouts e webhooks',
    takeaway: 'Como evitar pedidos duplicados em retries concorrentes garantindo consistência no banco.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7530785994758090752/',
  },
  {
    topic: 'LGPD / GDPR',
    title: 'Consentimento real, redação de logs e anonimização',
    takeaway: 'Injetar analytics só após opt-in, redact no Pino e anonimizar PII sem quebrar FKs.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7531183851532873728/',
  },
  {
    topic: 'System Design',
    title: 'Contratos claros antes de abrir o editor',
    takeaway: '30 minutos alinhando modelo de dados, sync vs async e paginação economizam dias de retrabalho.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7531547246023249920/',
  },
  {
    topic: 'DevOps & Git',
    title: 'Paridade com Docker e segurança com --force-with-lease',
    takeaway: 'Deploys previsíveis sem depender da máquina local e proteção contra sobrescrever commits do time.',
    url: 'https://www.linkedin.com/feed/update/urn:li:activity:7532501458978738176/',
  },
]

export const TIMELINE: TimelineEntry[] = [
  {
    id: 'freelance',
    period: 'Atual',
    role: 'Desenvolvedor Full Stack Independente',
    org: 'Freelance / Contractor · Curitiba, PR',
    type: 'Experiência',
    description:
      'Projetando e entregando sistemas web completos, produtos digitais sob medida, landing pages de alta performance e integrações ponta a ponta para empresas e marcas.',
    skills: ['Vue 3', 'TypeScript', 'Node.js', 'NestJS', 'Laravel'],
  },
  {
    id: 'rappu',
    period: 'Anteriormente',
    role: 'Desenvolvedor Full Stack',
    org: 'Rappu Digital',
    type: 'Experiência',
    description:
      'Desenvolvimento Full Stack de aplicações web em produção, unindo arquitetura limpa no back-end, modelagem relacional, alta performance técnica e foco rigoroso em UX.',
    skills: ['Vue.js', 'REST APIs', 'PHP / Laravel', 'PostgreSQL / MySQL'],
  },
  {
    id: 'pucpr',
    period: '2026 a 2028',
    role: 'Análise e Desenvolvimento de Sistemas (CST)',
    org: 'Pontifícia Universidade Católica do Paraná (PUCPR)',
    type: 'Formação',
    description:
      'Graduação tecnológica aprofundando engenharia de software, arquitetura de sistemas, banco de dados e desenvolvimento full stack.',
    skills: ['Engenharia de Software', 'Python', 'Front-end & Back-end'],
  },
  {
    id: 'tecnico',
    period: '2023 a 2025',
    role: 'Técnico em Desenvolvimento de Sistemas',
    org: 'Educação Profissional Pública do Paraná (3 anos)',
    type: 'Formação',
    description:
      'Formação técnica sólida de 3 anos em programação, modelagem de dados, desenvolvimento web e experiência do usuário (UX).',
    skills: ['Desenvolvimento Web', 'SQL', 'UX', 'Lógica & Estruturas'],
  },
]

export const RECOMMENDATION = {
  quote:
    'Desde o começo ele sempre foi muito curioso e impetuoso para aprender e se desenvolver cada vez mais. É muito gratificante poder acompanhá-lo em sua jornada, sua evolução é incrível. Hoje em dia se tornou cada vez mais difícil encontrar pessoas iguais a ele, que realmente amam nossa área. Indico ele sem pensar duas vezes, com toda certeza irá agregar onde quer que esteja.',
  author: 'Leandro Pivovar',
  role: 'Mentor · Desenvolvedor PHP | Python | Node.js | Vue',
  date: 'Maio de 2025',
}
