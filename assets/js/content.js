/* ==========================================================================
   content.js — 全站内容唯一数据源（Single Source of Truth）
   --------------------------------------------------------------------------
   · 公司品牌：moltoken（摩尔词元）—— AI 与数字产品定制化生成 OPC
   · 创始人：Tzi（中文名：T子，全称 ID：emolTzi）
   · 首页聚焦「产品作品展示 + 商业定制服务 + 公司引导」，
     关于创始人与 OPC 多智能体运行原理置于独立页面 pages/about.html。
   ========================================================================== */

export const site = {
  year: 2026,
  brand: 'moltoken',
  brandZh: '摩尔词元',
  title: 'moltoken · 摩尔词元 — AI 与数字产品定制工作室',
  handle: 'emolTzi',
};

export const profile = {
  name: 'Tzi',
  nameZh: 'T子',
  handle: 'emolTzi',
  monogram: 'M',
  role: 'moltoken · 摩尔词元 创始人',
  roleLatin: 'Founder of moltoken · AI & Digital Product Customization OPC',
  tagline: '由 AI 与多智能体驱动的互联网数字产品定制 OPC——从商业网站、Web 3D 交互内容到 AI 原生应用，直接交付可上线的成品。',
  availability: '开放商业产品定制 · Web 3D 交互 · AI 工作流落地',
  focus: ['数字产品定制生成', 'Web 3D 交互体验', 'AI 原生应用交付'],
  school: '云南大学',
  college: '软件学院',
  major: '数字媒体技术',
  city: '昆明',
  cityCode: 'KMG',
  timezone: 'Asia/Shanghai',
  email: 'tziquantum@gmail.com',
  links: {
    bilibili: 'https://space.bilibili.com/487167344',
    github: 'https://github.com/emolTzi',
  },
};

/* 首页 6 大展示章节：先看公司与作品，再引导进入 pages/about.html 了解 OPC 原理与创始人 */
export const sections = [
  { id: 'hero',     label: '序',   latin: 'Intro',    gl: { shape: 'brand',  intensity: 1.0 } },
  { id: 'works',    label: '作品', latin: 'Showcase', gl: { shape: 'wave',   intensity: 0.48 } },
  { id: 'services', label: '定制', latin: 'Services', gl: { shape: 'sphere', intensity: 0.52 } },
  { id: 'company',  label: '关于', latin: 'Company',  gl: { shape: 'planet', intensity: 0.52 } },
  { id: 'portal',   label: '入口', latin: 'Index',    gl: { shape: 'tunnel', intensity: 0.60 } },
  { id: 'contact',  label: '合作', latin: 'Contact',  gl: { shape: 'galaxy', intensity: 0.60 } },
];

/* 首页精选作品陈列：聚焦商业产品与落地成果，不堆砌底层技术原理 */
export const works = [
  {
    id: 'dragonmine',
    index: '01',
    title: '祈愿龙珠',
    titleLatin: 'DragonMine Z',
    kicker: '商业化定制游戏产品 · 独立研发与全链路运营',
    badges: [
      { text: '已实现商业盈利', tone: 'gold' },
      { text: '生产服稳定运营中', tone: 'live' },
    ],
    points: [
      { k: '产品定位', v: '面向龙珠与沙盒玩家的深度定制魔改商业服务器（Minecraft 1.20.1），涵盖原创玩法数值、任务剧情体系、双端客户端整合包与商业化营收闭环。' },
      { k: '交付品质', v: '全量构建 3000+ 自动化验证关卡保障线上版本稳定性，容器化云端集群稳定迭代至 qy0.1.4，并配备跨端增量更新与自动化社群服务。' },
    ],
    tags: ['定制游戏产品', '商业闭环', '3000+ 测试保障', '双端分发', '持续盈利'],
    links: [
      { label: '项目主页', href: '' },
      { label: '产品宣传片', href: '' },
    ],
    visual: 'pipeline',
  },
  {
    id: 'textbook',
    index: '02',
    title: '《医用物理学》数字教材',
    titleLatin: 'Interactive Medical Physics',
    kicker: '哈尔滨医科大学合作项目 · 高校出版级 Web 3D 交互产品',
    badges: [{ text: '出版级交付 · 2026', tone: 'gold' }],
    points: [
      { k: '核心交付', v: '为权威医学物理数字教材定制六大可交互物理仿真模块：泊肃叶定律、文丘里流量计、皮托管、虹吸现象（2D/3D 双视角）、多普勒效应与简谐振动合成。' },
      { k: '使用体验', v: '浏览器即开即用、支持三维模型拖拽与公式联动，并封装为零外部依赖的离线单文件组件，满足课堂教学与出版分发严苛要求。' },
    ],
    tags: ['Web 3D 仿真', '高校数字教材', '交互演示矩阵', '离线单文件'],
    links: [{ label: '进入演示合集', href: 'pages/textbook.html' }],
    visual: 'demos',
  },
  {
    id: 'genesis',
    index: '03',
    title: '《创世纪元》',
    titleLatin: 'Genesis Epoch · AI Civilization Lab',
    kicker: 'Web 3D 实时交互数字作品 · 科幻与元宇宙赛道',
    badges: [{ text: '数字交互作品 · 2026', tone: 'live' }],
    points: [
      { k: '体验设计', v: '以「知识即权限」为核心交互机制的实时 3D 宇宙演化体验——观众可逐层调控物理常数、行星宜居条件与生命跃迁概率，直观感受文明诞生的微茫奇迹。' },
      { k: '智能导览', v: '内置确定性数值推演内核与大模型实时讲解向导，将硬核天体物理与交互视觉融为一体，离线单文件即可流畅运行。' },
    ],
    tags: ['Web 3D 交互', '实时粒子与天体', '大模型导览', '离线运行'],
    links: [{ label: '作品预览', href: '' }],
    visual: 'cosmos',
  },
];

/* 首页定制服务与公司成果指标 */
export const services = {
  lead: '无需组建庞大外包团队——摩尔词元以 AI 原生工作流为你定制高质感互联网产品与数字体验。',
  items: [
    {
      index: '01',
      icon: 'product',
      title: '商业官网与交互品牌站',
      latin: 'Brand & Web Showcase',
      desc: '为创始人、工作室与前沿产品打造极具辨识度的交互官网、产品发布页与高转化商业门户。',
      deliverable: '视觉定调 · 交互动效 · 极速上线',
    },
    {
      index: '02',
      icon: 'agents',
      title: 'AI 原生应用与智能体定制',
      latin: 'AI Products & Agents',
      desc: '定制垂直场景 AI 应用、自动客服/运营机器人与企业级多智能体工作流，直接解决真实业务需求。',
      deliverable: '场景落地 · 工作流集成 · 可控交付',
    },
    {
      index: '03',
      icon: 'webgl',
      title: 'Web 3D 仿真与互动数字内容',
      latin: 'WebGL & Interactive 3D',
      desc: '打造浏览器端实时 3D 产品展示、物理/科学教学仿真、数字展厅及零依赖离线单文件交互课件。',
      deliverable: '实时 3D 建模 · 交互演示 · 离线打包',
    },
    {
      index: '04',
      icon: 'infra',
      title: '游戏服务器与商业化全案',
      latin: 'Server & Ops Delivery',
      desc: '覆盖大型模组定制、容器化服务器集群部署、客户端分发渠道与社群运营机器人的全链路技术方案。',
      deliverable: '模组研发 · 集群托管 · 商业化支撑',
    },
  ],
  stats: [
    { value: 100,  prefix: '',  suffix: '%', label: '全链路独立商业闭环', note: '产品 · 设计 · 研发 · 上线' },
    { value: 6,    prefix: '',  suffix: '+', label: '出版级 Web 3D 仿真模块', note: '医用物理学数字教材矩阵' },
    { value: 3000, prefix: '',  suffix: '+', label: '例自动化测试防线', note: '保障商业线上产品稳定' },
    { value: 20,   prefix: '≈', suffix: '',  label: '个 AI 智能体并行产能', note: '一人即是一家高效产品公司' },
  ],
};

/* 首页公司概览卡片（引导至 pages/about.html 深入了解原理与创始人 Tzi） */
export const company = {
  name: 'moltoken',
  nameZh: '摩尔词元',
  headline: '一个人，用一整支 AI 工程编队做产品。',
  summary: 'moltoken（摩尔词元）是由 Tzi（T子 / emolTzi）创立的互联网 AI 与数字产品定制 OPC（One-Person Company）。我们把繁琐的需求拆解、研发、测试、运维与内容发布交给结构化协作的智能体矩阵，让你直接对接创始人本人，以极高性价比获得工业级交付。',
  highlights: [
    '创始人直接对接，零层层转包与沟通损耗',
    '多智能体并行工程，压缩从想法到上线的周期',
    '所有底层架构原理、20+ 智能体拓扑与创始人档案已整理至独立页面',
  ],
  ctaLabel: '深入了解 moltoken 原理与创始人 Tzi',
  ctaHref: 'pages/about.html',
};

/* 传送门 */
export const portal = [
  { kind: '数字教材', title: '《医用物理学》交互演示', desc: '流体力学与振动波动六大 WebGL 实时物理仿真系统（离线单文件工程）。', href: 'pages/textbook.html', feature: true },
  { kind: '公司与创始人', title: 'moltoken 原理与创始人 Tzi', desc: '深入了解 20+ 多智能体 OPC 架构、治理协议、工程管线与创始人档案。', href: 'pages/about.html' },
  { kind: '代码仓库', title: 'GitHub · emolTzi', desc: '开源项目、工程实验与技术基础设施源码。', href: profile.links.github },
  { kind: '视频频道', title: 'B 站频道', desc: '产品实机演示、宣传片与数字内容归档。', href: profile.links.bilibili },
  { kind: '商业产品', title: '祈愿龙珠 DragonMine Z', desc: '高完成度 Minecraft 龙珠主题魔改商业服务器。', href: '' },
  { kind: '数字作品', title: '创世纪元', desc: 'AI 文明诞生概率实验室 · Web 3D 实时交互体验。', href: '' },
];

export const contact = {
  kicker: 'moltoken · 摩尔词元 — Open for Commissions',
  titleLines: ['有想要落地的数字产品？', '直接向摩尔词元下单。'],
  scopes: ['商业官网与交互页面', 'AI 应用与智能体定制', 'Web 3D 仿真课件', '游戏模组与服务器全案'],
  note: '欢迎企业团队、创业者、科研高校及独立品牌联系 moltoken（摩尔词元），通常 24 小时内由创始人 Tzi 直接回复。',
};

/* ───────────── 以下数据供独立详情页 pages/about.html 与 pages/textbook.html 读取 ───────────── */
export const aboutPage = {
  statement: '一人即工作室。以 **多智能体编排** 与 **AI 原生工程**，把复杂构想直接推进到 **可上线、可盈利、可持续迭代** 的商业产品。',
  body: [
    '我是 T子（Tzi / emolTzi），moltoken（摩尔词元）创始人。专注 AI Agent 系统架构、AI 驱动全栈研发与 Web 3D 交互工程。在 moltoken 内部，我不设臃肿的中间管理层——从产品定义、核心架构、自动化测试到生产环境运维与商业变现，均以工程化标准一人闭环交付。',
    '日常工作流以 Codex、Claude Code、DeepSeek 与自研 OPC 多智能体协作系统为引擎，配合严谨的自动化测试门禁与容器化运维体系，先后孵化出实现盈利的游戏服务器产品「祈愿龙珠」，并交付高校出版级 WebGL 数字教材与前沿 Web 3D 交互作品。',
  ],
  tools: ['Codex', 'Claude Code', 'DeepSeek', 'Multi-Agent OPC', 'GitHub', 'Cloudflare'],
  stackGroups: [
    {
      title: 'AI 与智能体工程',
      latin: 'AI & Multi-Agent',
      items: ['Codex', 'Claude Code', 'DeepSeek', 'ChatGPT', 'Gemini', '多智能体编排'],
    },
    {
      title: '云原生与运维基建',
      latin: 'Infra & Delivery',
      items: ['GitHub', 'Cloudflare', 'Ubuntu Linux', 'Docker', '翼龙面板', '阿里云 OSS'],
    },
    {
      title: '交互与全栈技术',
      latin: 'Engineering Stack',
      items: ['TypeScript', 'Three.js / WebGL', 'Vite / Vitest', 'HTML5 Canvas', 'KaTeX', 'Java 17 / Forge', 'JUnit / GameTest'],
    },
    {
      title: '内容增长与商业洞察',
      latin: 'Media & Business',
      items: ['B 站技术内容创作', '商业产品宣发片制作', '外贸与独立变现实践'],
    },
  ],
  credential: {
    school: '云南大学',
    schoolLatin: 'Yunnan University',
    detail: '软件学院 · 数字媒体技术专业 · 驻地 昆明（UTC+8）',
  },
};

export const agents = {
  total: 20,
  root: { label: 'Tzi', sub: '架构 · 决策 · 审批' },
  lines: [
    { id: 'dragon', name: '龙珠产品线',   color: '#e9a84f', roles: ['开发', '测试', '运维', '社区运营', '宣传片发布'], extra: 0 },
    { id: 'media',  name: '自媒体增长线', color: '#7fd3ff', roles: [], extra: 6 },
    { id: 'daily',  name: '日常运营线',   color: '#c9b8ff', roles: [], extra: 6 },
  ],
  principle: '执行 bot 只向协调 bot 汇报',
  rules: [
    { title: '少打扰',               latin: 'Low interruption' },
    { title: '五态结构化汇报',       latin: 'Five-state structured reports' },
    { title: '「停止」跨重启有效',   latin: 'Stop persists across restarts' },
    { title: '不可逆操作须人工批准', latin: 'Human approval for irreversible ops' },
  ],
};

export const textbook = {
  title: '《医用物理学》数字教材',
  subtitle: '交互仿真演示合集',
  org: '哈尔滨医科大学合作项目',
  role: '交互仿真核心开发',
  year: 2026,
  intro: 'HTML5 Canvas + Three.js（WebGL）三维建模，KaTeX 公式引擎驱动；经由自研 Node.js 内联构建管线校验输出，每页均为可完全离线运行的单文件工业级教材组件。',
  demos: [
    { id: 'poiseuille', title: '泊肃叶定律',     latin: "Poiseuille's Law",   group: '流体力学',   dims: '2D / 3D', href: '' },
    { id: 'venturi',    title: '文丘里流量计',   latin: 'Venturi Meter',      group: '流体力学',   dims: '2D / 3D', href: '' },
    { id: 'pitot',      title: '皮托管',         latin: 'Pitot Tube',         group: '流体力学',   dims: '2D / 3D', href: '' },
    { id: 'siphon',     title: '虹吸现象',       latin: 'Siphon',             group: '流体力学',   dims: '2D / 3D', href: '' },
    { id: 'doppler',    title: '多普勒效应',     latin: 'Doppler Effect',     group: '振动与波动', dims: '交互演示', href: '' },
    { id: 'shm',        title: '简谐振动的合成', latin: 'Composition of SHM', group: '振动与波动', dims: '交互演示', href: '' },
  ],
};
