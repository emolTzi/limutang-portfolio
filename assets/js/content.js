/* ==========================================================================
   content.js — 全站内容的唯一数据源（Single Source of Truth）
   --------------------------------------------------------------------------
   · 品牌主标识：Tzi（中文名：T子，全称 ID：emolTzi）
   · 任何 href 留空 ''，会自动渲染为「即将上线」占位态；填上地址即变为可点击入口。
   · sections 数组决定章节顺序、导航名称与背景粒子状态。
   ========================================================================== */

export const site = {
  year: 2026,
  title: 'Tzi · AI Agent 架构师 & 独立产品构建者',
  brand: 'Tzi',
  handle: 'emolTzi',
};

export const profile = {
  name: 'Tzi',
  nameZh: 'T子',
  handle: 'emolTzi',
  monogram: 'Tzi',
  role: 'AI Agent 架构师 · 独立产品构建者',
  roleLatin: 'AI Agent Architect & Independent Product Builder',
  tagline: '用多智能体系统，把想法直接交付成商业产品。',
  availability: '开放商业合作 · 定制开发 · 技术顾问',
  focus: ['多智能体系统架构', 'AI 原生产品全栈交付', 'Web 3D 交互体验'],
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

/* 章节：Hero 使用 Tzi 粒子主雕塑；正文全段保持静谧景深微尘，不再随滚动乱飞 */
export const sections = [
  { id: 'hero',    label: '序',     latin: 'Intro',   gl: { shape: 'name',    intensity: 1.0 } },
  { id: 'about',   label: '关于',   latin: 'Studio',  gl: { shape: 'ambient', intensity: 0.22 } },
  { id: 'works',   label: '作品',   latin: 'Works',   gl: { shape: 'ambient', intensity: 0.24 } },
  { id: 'agents',  label: '编队',   latin: 'Agents',  gl: { shape: 'ambient', intensity: 0.24 } },
  { id: 'lab',     label: '实验室', latin: 'R&D Lab', gl: { shape: 'ambient', intensity: 0.22 } },
  { id: 'portal',  label: '入口',   latin: 'Index',   gl: { shape: 'ambient', intensity: 0.24 } },
  { id: 'contact', label: '合作',   latin: 'Contact', gl: { shape: 'ambient', intensity: 0.28 } },
];

export const about = {
  // **…** 内的文字会强调高亮；整段随滚动呈现
  statement: '一人即工作室。以 **多智能体编排** 与 **AI 原生工程**，把复杂构想直接推进到 **可上线、可盈利、可持续迭代** 的商业产品。',
  body: [
    '我是 T子（Tzi / emolTzi），专注 AI Agent 系统架构、AI 驱动全栈研发与 Web 3D 交互工程的独立构建者。不设臃肿的中间链路——从产品定义、核心架构、自动化测试到生产环境运维与商业变现，均以工程化标准一人闭环交付。',
    '核心工作流以 Codex、Claude Code、DeepSeek 与自研「一人公司（OPC）」约 20 个协同智能体为引擎，配合严谨的自动化测试门禁与容器化运维体系，曾独立孵化并商业化运营大型游戏服务器产品「祈愿龙珠」，同时交付高校出版级 WebGL 数字教材与智能穿戴 AI 应用。',
  ],
  tools: ['Codex', 'Claude Code', 'DeepSeek', 'Multi-Agent OPC', 'GitHub', 'Cloudflare'],
  stats: [
    { value: 20,   prefix: '≈', suffix: '',  label: '协同 AI 智能体矩阵', note: '三条业务线 · 分层协调架构' },
    { value: 3000, prefix: '',  suffix: '+', label: '例自动化测试门禁',   note: 'JUnit + GameTest 全量校验' },
    { value: 450,  prefix: '',  suffix: '',  label: '封精准用户召回触达', note: '分 9 批自动化运营投递' },
    { value: 100,  prefix: '',  suffix: '%', label: '全链路独立商业闭环', note: '研发 · 测试 · 运维 · 营收' },
  ],
  services: [
    {
      index: '01',
      icon: 'agents',
      title: 'AI Agent 与多智能体工作流定制',
      latin: 'Multi-Agent Systems',
      desc: '为团队或个人工作室搭建分层协调的多智能体协同系统，制定结构化汇报、权限审批与安全护栏，让 AI 真正进入生产环境。',
      deliverable: '架构设计 · 编排协议 · 自动化接管',
    },
    {
      index: '02',
      icon: 'product',
      title: 'AI 驱动 MVP 与全栈产品交付',
      latin: 'AI-Native Delivery',
      desc: '用高密度 AI 工程化开发流程，将商业构想快速转化为架构清晰、带自动化测试护城河的可上线软件产品。',
      deliverable: '产品原型 · 全栈工程 · CI/CD 上线',
    },
    {
      index: '03',
      icon: 'webgl',
      title: 'Web 3D 交互与可视化工程',
      latin: 'WebGL & Spatial UI',
      desc: '基于 Three.js、WebGL2 与 Canvas 构建高性能实时三维演示、数字教材、品牌视觉与零依赖离线交互应用。',
      deliverable: '实时 3D 引擎 · 物理仿真 · 离线单文件',
    },
    {
      index: '04',
      icon: 'infra',
      title: '游戏服务器架构与商业化运维',
      latin: 'Server & Ops Pipeline',
      desc: '覆盖大型模组定制开发、Docker 容器化集群托管、OSS 跨端分发与社群机器人自动化运营的全周期技术支撑。',
      deliverable: '模组定制 · 容器运维 · 分发与运营',
    },
  ],
};

export const works = [
  {
    id: 'dragonmine',
    index: '01',
    title: '祈愿龙珠',
    titleLatin: 'DragonMine Z',
    kicker: '独立商业产品 · 发起人 / 主架构师',
    badges: [
      { text: '已实现商业盈利', tone: 'gold' },
      { text: '生产环境稳定运行', tone: 'live' },
    ],
    points: [
      { k: '商业产品', v: '基于 Minecraft 1.20.1（Mohist / Forge 混合端）打造的龙珠题材深度魔改商业服务器，涵盖自研 Java 模组、核心数值与任务体系、生产集群与双端整合包，实现从研发到营收的完整商业闭环。' },
      { k: '工程研发', v: '确立「人机协同 + 严格验收」工程范式：Codex 负责后端逻辑、Claude Code 负责交互界面，我主导核心架构决策与实机验收；以 JUnit 与 Forge GameTest 构建 3000+ 例自动化测试作为合并硬门槛。' },
      { k: '基础设施', v: 'Ubuntu 云主机部署 Pterodactyl 翼龙面板 + Wings / Docker 容器化托管生产服，完成灰度更新、灾备巡检与日志排障（迭代至 qy0.1.4）；代码由 GitHub 分支管理，客户端增量包经阿里云 OSS 双端分发。' },
      { k: '社区增长', v: '部署 AstrBot + NapCat 智能社群机器人自动采集玩家反馈并归档需求；执行精准老玩家召回策略，分 9 批完成 450 封定向触达。' },
    ],
    tags: ['Java 17', 'Forge 1.20.1', 'Mohist', 'JUnit', 'GameTest', 'Pterodactyl', 'Docker', '阿里云 OSS', 'AstrBot'],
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
    kicker: '哈尔滨医科大学合作项目 · 交互仿真核心开发',
    badges: [{ text: '出版级交付 · 2026', tone: 'gold' }],
    points: [
      { k: '仿真矩阵', v: '为权威医学物理数字教材研发六大高精物理仿真模块：泊肃叶定律、文丘里流量计、皮托管、虹吸现象（均配备 2D/3D 双视角模型）、多普勒效应及简谐振动合成。' },
      { k: '工程突破', v: '基于 HTML5 Canvas 与 Three.js（WebGL）构建实时三维物理模型，集成 KaTeX 动态公式排版；自研 Node.js 构建管线完成静态资源全内联、署名注入与自动化校验，输出零外部依赖的离线单文件。' },
    ],
    tags: ['HTML5 Canvas', 'Three.js', 'WebGL', 'KaTeX', 'Node.js', '零依赖离线单文件'],
    links: [{ label: '进入演示合集', href: 'pages/textbook.html' }],
    visual: 'demos',
  },
  {
    id: 'opc',
    index: '03',
    title: 'Tzi OPC 一人公司系统',
    titleLatin: 'One-Person Company OS',
    kicker: '自研核心基础设施 · 多智能体协同调度平台',
    badges: [{ text: '全天候运行中', tone: 'live' }],
    points: [
      { k: '分层拓扑', v: '统筹约 20 个专职 AI 智能体，划分为产品研发、内容增长与日常运营三条独立业务线，每线设专职协调中枢（Coordinator），实现研发、测试、运维、社群与宣发全流程角色化协作。' },
      { k: '治理协议', v: '自研四项强制约束准则：最小打扰（仅关键节点唤醒人类）、五态结构化汇报、跨重启「停止」指令持久化，以及高危不可逆操作人工审批门禁。' },
    ],
    tags: ['Multi-Agent', 'Orchestration', 'Human-in-the-loop', 'Governance'],
    links: [{ label: '查看交互拓扑', href: '#agents' }],
    visual: 'terminal',
  },
];

/* 数字教材子页（pages/textbook.html）也读取这里；href 填入演示页地址即可上线 */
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

/* 智能体拓扑 */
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

/* R&D 实验室：前沿孵化项目 + 竞赛验证 */
export const lab = {
  prototypes: [
    {
      index: '01',
      badge: 'Web 3D · 数字媒体科技竞赛',
      track: '科幻+及元宇宙数字作品赛道',
      work: '《创世纪元：AI 文明诞生概率实验室》',
      desc: 'Web 3D 实时交互推演系统，首创「知识即权限」交互机制——观众逐层调控物理常数、行星演化、生命起源到文明跃迁参量，全量数值由确定性推演引擎实时计算，并深度接入大模型担任实验室向导。',
      role: '主导选题架构、技术路线拍板与工程验收，AI 全链路驱动研发',
      tags: ['TypeScript', 'Three.js', 'Vite', 'Vitest', '离线单文件', 'LLM 讲解员'],
      status: '推进中',
      href: '',
    },
    {
      index: '02',
      badge: 'AI 硬件 · Rokid 全球开发大赛',
      track: 'AI 赛道 · AIUI 智能体 · 认知学习',
      work: '《过目能讲》',
      desc: '基于费曼学习法的 AR 智能眼镜学习教练——通过第一视角拍摄教材与笔记后由用户口述讲解，智能体实时对照核心知识图谱诊断逻辑盲区、追问引导并闭环复验。',
      role: '独立产品定义、语音空间交互设计及 Rokid AIUI Studio 全程开发',
      tags: ['Rokid AIUI Studio', 'AI 眼镜', '费曼学习法', '多模态智能体'],
      status: '推进中',
      href: '',
    },
    {
      index: '03',
      badge: '软件工程 · 大学生软件创新大赛',
      track: '软件开发与创新应用方向',
      work: '智能应用创新研发专项',
      desc: '聚焦新一代 AI 原生工作流与工程化交互体验的原型验证与系统构建。',
      role: '核心架构设计与系统研发',
      tags: ['AI Native', 'System Architecture'],
      status: '推进中',
      href: '',
    },
  ],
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

/* 传送门 */
export const portal = [
  { kind: '数字教材', title: '《医用物理学》交互演示', desc: '流体力学与振动波动六大 WebGL 实时物理仿真系统（离线单文件工程）。', href: 'pages/textbook.html', feature: true },
  { kind: '代码仓库', title: 'GitHub · emolTzi',      desc: '开源项目、工程实验与技术基础设施源码。', href: profile.links.github },
  { kind: '视频频道', title: 'B 站个人空间',           desc: '项目演示、技术分享与商业产品宣传片归档。', href: profile.links.bilibili },
  { kind: '商业产品', title: '祈愿龙珠 DragonMine Z',  desc: '高完成度 Minecraft 龙珠主题魔改商业服务器。', href: '' },
  { kind: '实验室',   title: '创世纪元',               desc: 'AI 文明诞生概率实验室 · Web 3D 实时交互体验。', href: '' },
  { kind: '实验室',   title: '过目能讲',               desc: '基于费曼学习法的 Rokid AI 眼镜认知教练。', href: '' },
];

export const contact = {
  kicker: 'Open for Commissions & Technical Advisory',
  titleLines: ['有值得落地的想法？', '直接开启合作对话。'],
  scopes: ['AI Agent 系统定制', 'MVP 快速全栈交付', 'Web 3D 交互开发', '技术顾问与架构评审'],
  note: '欢迎产品合伙人、企业团队、科研机构及独立品牌通过邮件联系，通常 24 小时内响应。',
};
