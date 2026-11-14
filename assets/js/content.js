/* ==========================================================================
   content.js — 全站内容的唯一数据源（Single Source of Truth）
   --------------------------------------------------------------------------
   · 改文字 / 加链接只需要改这个文件，页面结构由 sections/render.js 自动渲染。
   · 任何 href 留空 ''，都会自动渲染成「即将上线」占位态；填上地址即变为可点击入口。
   · sections 数组决定章节顺序、导航名称，以及背景粒子要变形成的形状（gl.shape）。
     可用形状见 gl/shapes.js → defaultShapes()。
   ========================================================================== */

export const site = {
  year: 2026,
  title: '李牧唐 · AI Agent 应用工程师',
};

export const profile = {
  name: '李牧唐',
  nameLatin: 'Li Mutang',
  monogram: 'LMT',
  role: 'AI Agent 应用工程师',
  roleAlt: '智能体应用工程师',
  roleLatin: 'AI Agent Application Engineer',
  focus: ['多智能体协作', 'AI 辅助开发'],
  school: '云南大学',
  college: '软件学院',
  major: '数字媒体技术',
  grade: '2026 级本科',
  city: '昆明',
  cityCode: 'KMG',
  timezone: 'Asia/Shanghai',
  email: 'tziquantum@gmail.com',
  links: {
    bilibili: 'https://space.bilibili.com/487167344',
    github: '', // ← 填入 GitHub 主页后，联系区与传送门会自动出现可点击入口
  },
};

/* 章节：顺序 = 页面顺序；gl.shape = 该章节背景粒子形状；gl.intensity = 粒子亮度 */
export const sections = [
  { id: 'hero',      label: '序',     latin: 'Intro',     gl: { shape: 'name',   intensity: 1 } },
  { id: 'about',     label: '关于',   latin: 'About',     gl: { shape: 'sphere', intensity: 0.62 } },
  { id: 'education', label: '教育',   latin: 'Education', gl: { shape: 'galaxy', intensity: 0.7 } },
  { id: 'works',     label: '项目',   latin: 'Works',     gl: { shape: 'wave',   intensity: 0.6 } },
  { id: 'agents',    label: '智能体', latin: 'Agents',    gl: { shape: 'nebula', intensity: 0.5 } },
  { id: 'contests',  label: '竞赛',   latin: 'Contests',  gl: { shape: 'planet', intensity: 0.66 } },
  { id: 'stack',     label: '技能',   latin: 'Stack',     gl: { shape: 'helix',  intensity: 0.62 } },
  { id: 'portal',    label: '传送门', latin: 'Portals',   gl: { shape: 'tunnel', intensity: 0.85 } },
  { id: 'contact',   label: '联系',   latin: 'Contact',   gl: { shape: 'hello',  intensity: 0.95 } },
];

export const about = {
  // **…** 内的文字会高亮为金色；整段文字随滚动逐字点亮
  statement: '**网络与 AI** 复合型人才。擅长以 **AI 驱动开发**、用 **多智能体协作**，把想法快速做成 **能上线、能迭代** 的产品。',
  body: [
    '熟练运用 Codex、Claude Code、DeepSeek 等 AI 工具和 GitHub、Cloudflare 等网络平台，擅长以 AI 驱动开发、用多智能体协作把想法快速做成能上线、能迭代的产品。',
    '独立发起并运营 Minecraft 魔改服务器「祈愿龙珠」，从模组开发、服务器运维、客户端分发到社区运营全链路一人打通，已实现盈利；日常以「一人公司（OPC）」模式指挥约 20 个 AI bot 协同工作。',
  ],
  tools: ['Codex', 'Claude Code', 'DeepSeek', 'GitHub', 'Cloudflare'],
  stats: [
    { value: 20,   prefix: '≈', suffix: '',  label: '个 AI bot 协同工作', note: '一人公司 · OPC 模式' },
    { value: 3000, prefix: '',  suffix: '+', label: '例自动化测试',       note: 'JUnit + GameTest 合并门槛' },
    { value: 450,  prefix: '',  suffix: '',  label: '封老玩家召回邮件',   note: '分 9 批发送' },
    { value: 3,    prefix: '',  suffix: '',  label: '项赛事参赛中',       note: '数媒大赛 · Rokid · 软创大赛' },
  ],
};

export const education = [
  {
    school: '云南大学',
    schoolLatin: 'Yunnan University',
    college: '软件学院',
    major: '数字媒体技术专业',
    degree: '本科',
    period: '2026 级',
    status: '在读',
    items: [
      { k: '校园', v: '班级学习委员' },
      { k: '社团', v: '申请云南大学数字交互技术社团（程序方向）、游戏开发社团中' },
    ],
  },
];

export const works = [
  {
    id: 'dragonmine',
    index: '01',
    title: '祈愿龙珠',
    titleLatin: 'DragonMine Z',
    kicker: '个人独立项目 · 发起人 / 负责人',
    badges: [
      { text: '已实现盈利', tone: 'gold' },
      { text: '持续运营中', tone: 'live' },
    ],
    points: [
      { k: '产品', v: '基于 Minecraft 1.20.1 的龙珠主题魔改服务器（Mohist / Forge 混合端），含自研 Java 模组、玩法与任务系统、生产服和客户端整合包；个人项目，与任何社团无关。' },
      { k: 'AI 驱动开发', v: '以 Codex（后端）、Claude Code（前端）为开发主力，本人负责需求拆解、方案决策、实机测试与验收；以 JUnit 与 Forge GameTest 自动化测试作为合并门槛，全量测试达 3000 余例。' },
      { k: '运维与分发', v: '在 Ubuntu 服务器上以翼龙（Pterodactyl）面板 + Wings / Docker 托管生产服，负责部署、备份、巡检与日志排查，版本迭代至 qy0.1.4；代码以 GitHub 分支管理，客户端更新包经阿里云 OSS 分电脑 / 手机渠道分发。' },
      { k: '社区运营', v: 'QQ 群接入 AstrBot + NapCat 机器人并定期汇总玩家反馈；开展老玩家召回，分 9 批发送召回邮件 450 封。' },
    ],
    tags: ['Java 17', 'Forge 1.20.1', 'Mohist', 'JUnit', 'GameTest', 'Pterodactyl', 'Docker', '阿里云 OSS', 'AstrBot'],
    links: [
      { label: '项目主页', href: '' },
      { label: '宣传片', href: '' },
    ],
    visual: 'pipeline',
  },
  {
    id: 'textbook',
    index: '02',
    title: '《医用物理学》数字教材',
    titleLatin: 'Interactive Medical Physics',
    kicker: '哈尔滨医科大学 · 交互演示制作 · 投稿者之一',
    badges: [{ text: '2026', tone: 'plain' }],
    points: [
      { k: '内容', v: '为教材制作流体力学与振动波动的交互演示网页——泊肃叶定律、文丘里流量计、皮托管、虹吸现象（均含 2D / 3D 模型）、多普勒效应、简谐振动的合成。' },
      { k: '技术', v: 'HTML5 Canvas + Three.js（WebGL）三维建模，KaTeX 渲染公式；以 Node.js 脚本完成资源内联、署名注入与自动化校验，每页为单文件、离线可用。' },
    ],
    tags: ['HTML5 Canvas', 'Three.js', 'WebGL', 'KaTeX', 'Node.js', '单文件 · 离线可用'],
    links: [{ label: '演示合集', href: 'pages/textbook.html' }],
    visual: 'demos',
  },
  {
    id: 'opc',
    index: '03',
    title: '个人多智能体 bot 团队',
    titleLatin: 'One-Person Company',
    kicker: '自主搭建 · 一人公司式工作流',
    badges: [{ text: '持续使用中', tone: 'live' }],
    points: [
      { k: '架构', v: '约 20 个 AI bot，分龙珠项目、自媒体副业、日常事务三条线，各设协调 bot；龙珠线按开发、测试、运维、社区运营、宣传片发布等角色分工，执行 bot 只向协调 bot 汇报。' },
      { k: '规则', v: '制定统一行为规范：少打扰、五态结构化汇报、「停止」跨重启有效、不可逆操作须人工批准。' },
    ],
    tags: ['Multi-Agent', 'Orchestration', 'Human-in-the-loop'],
    links: [{ label: '交互拓扑', href: '#agents' }],
    visual: 'terminal',
  },
];

/* 数字教材子页（pages/textbook.html）也读取这里；href 填入演示页地址即可上线 */
export const textbook = {
  title: '《医用物理学》数字教材',
  subtitle: '交互演示合集',
  org: '哈尔滨医科大学',
  role: '交互演示制作 · 投稿者之一',
  year: 2026,
  intro: '为教材制作流体力学与振动波动的交互演示网页。HTML5 Canvas + Three.js（WebGL）三维建模，KaTeX 渲染公式；以 Node.js 脚本完成资源内联、署名注入与自动化校验，每页为单文件、离线可用。',
  demos: [
    { id: 'poiseuille', title: '泊肃叶定律',     latin: "Poiseuille's Law",   group: '流体力学',   dims: '2D / 3D', href: '' },
    { id: 'venturi',    title: '文丘里流量计',   latin: 'Venturi Meter',      group: '流体力学',   dims: '2D / 3D', href: '' },
    { id: 'pitot',      title: '皮托管',         latin: 'Pitot Tube',         group: '流体力学',   dims: '2D / 3D', href: '' },
    { id: 'siphon',     title: '虹吸现象',       latin: 'Siphon',             group: '流体力学',   dims: '2D / 3D', href: '' },
    { id: 'doppler',    title: '多普勒效应',     latin: 'Doppler Effect',     group: '振动与波动', dims: '交互演示', href: '' },
    { id: 'shm',        title: '简谐振动的合成', latin: 'Composition of SHM', group: '振动与波动', dims: '交互演示', href: '' },
  ],
};

/* 智能体拓扑：龙珠线角色来自简历；其余两条线的执行 bot 数量为示意值（合计约 20），可自行调整 */
export const agents = {
  total: 20,
  root: { label: '李牧唐', sub: '需求 · 决策 · 审批' },
  lines: [
    { id: 'dragon', name: '龙珠项目线',   color: '#f2b35a', roles: ['开发', '测试', '运维', '社区运营', '宣传片发布'], extra: 0 },
    { id: 'media',  name: '自媒体副业线', color: '#7fd3ff', roles: [], extra: 6 },
    { id: 'daily',  name: '日常事务线',   color: '#c9b8ff', roles: [], extra: 6 },
  ],
  principle: '执行 bot 只向协调 bot 汇报',
  rules: [
    { title: '少打扰',             latin: 'Low interruption' },
    { title: '五态结构化汇报',     latin: 'Five-state structured reports' },
    { title: '「停止」跨重启有效', latin: 'Stop persists across restarts' },
    { title: '不可逆操作须人工批准', latin: 'Human approval for irreversible ops' },
  ],
};

export const contests = [
  {
    index: '01',
    name: '第十四届全国大学生数字媒体科技作品及创意竞赛',
    track: '科幻+及元宇宙数字作品',
    work: '《创世纪元：AI 文明诞生概率实验室》',
    desc: 'Web 3D 实时交互作品，以「知识即权限」机制让观众逐层调整物理常数、行星、生命到文明的参量，亲历文明诞生的低概率；确定性推演引擎计算全部数值，并接入大模型担任实验室讲解员。',
    role: '团队作品 · 本人负责选题方向、技术路线与审定，以 AI 驱动开发',
    tags: ['TypeScript', 'Three.js', 'Vite', 'Vitest', '离线单文件', '大模型讲解员'],
    status: '参赛中',
    href: '',
  },
  {
    index: '02',
    name: 'Spatial Joy 2026 Rokid 全球开发大赛',
    track: 'AI 赛道 · AIUI 智能体 · 学习类',
    work: '《过目能讲》',
    desc: '基于费曼学习法的 AI 眼镜学习教练——拍下学习材料后用自己的话讲解，智能体对照要点诊断理解偏差、引导修正并请用户重讲验证。',
    role: '个人参赛 · 独立完成策划案与交互设计，基于 Rokid AIUI Studio 开发',
    tags: ['Rokid AIUI Studio', 'AI 眼镜', '费曼学习法', '智能体'],
    status: '参赛中',
    href: '',
  },
  {
    index: '03',
    name: '大学生软件创新大赛',
    track: '软件开发与创新应用方向',
    work: '',
    desc: '',
    role: '',
    tags: [],
    status: '参赛中',
    href: '',
  },
];

export const skills = {
  marquee: [
    ['Codex', 'Claude Code', 'DeepSeek', 'ChatGPT', 'Gemini', 'GitHub', 'Cloudflare'],
    ['TypeScript', 'Three.js', 'WebGL', 'Vite', 'Vitest', 'Canvas', 'KaTeX', 'Java 17', 'Forge', 'Docker', 'Ubuntu'],
  ],
  groups: [
    {
      title: 'AI 与多智能体',
      latin: 'AI & Multi-Agent',
      desc: '擅长 AI 驱动开发与多智能体编排。',
      items: ['Codex', 'Claude Code', 'DeepSeek', 'ChatGPT', 'Gemini', '多智能体编排'],
    },
    {
      title: '网络与平台',
      latin: 'Infra & Platforms',
      desc: '从代码托管到生产服运维与分发。',
      items: ['GitHub', 'Cloudflare', 'Linux（Ubuntu）', 'Docker', '翼龙面板', '阿里云 OSS'],
    },
    {
      title: '开发技术栈',
      latin: 'Engineering',
      desc: 'Web 3D 交互与 Minecraft 模组开发。',
      items: ['TypeScript', 'Three.js / WebGL', 'Vite', 'Vitest', 'HTML5 Canvas', 'KaTeX', 'Java 17', 'Forge 1.20.1 / Mohist', 'Gradle', 'JUnit / GameTest'],
    },
    {
      title: '内容与其他',
      latin: 'Content & More',
      desc: '内容创作与跨行业经验。',
      items: ['B 站个人账号投稿', '项目宣传片制作与发布', '外贸行业接触'],
    },
  ],
};

/* 传送门：后续上线的网页 / 视频都挂在这里。feature: true 的卡片会放大展示 */
export const portal = [
  { kind: '数字教材', title: '《医用物理学》交互演示', desc: '泊肃叶定律 · 文丘里流量计 · 皮托管 · 虹吸现象 · 多普勒效应 · 简谐振动的合成', href: 'pages/textbook.html', feature: true },
  { kind: '视频',     title: 'B 站个人空间',         desc: '个人投稿与项目宣传片。', href: profile.links.bilibili },
  { kind: '项目',     title: '祈愿龙珠 DragonMine Z', desc: '龙珠主题 Minecraft 魔改服务器 · 项目主页入口。', href: '' },
  { kind: '竞赛作品', title: '创世纪元',             desc: 'AI 文明诞生概率实验室 · Web 3D 实时交互。', href: '' },
  { kind: '竞赛作品', title: '过目能讲',             desc: '基于费曼学习法的 AI 眼镜学习教练。', href: '' },
  { kind: '代码',     title: 'GitHub',               desc: '项目代码与开源仓库。', href: profile.links.github },
];
