# Tzi · AI Agent 架构师 & 独立产品构建者

Tzi（中文名：T子，ID：`emolTzi`）的商业个人官网。零依赖纯静态架构：原生 WebGL2 粒子雕塑引擎 + 原生 ES Modules，无需构建即可直接部署至 GitHub Pages。

## 本地预览

ES Modules 不能通过 `file://` 直接打开，请使用本地静态服务器：

```bash
python .claude/serve.py 5174
```

访问 <http://localhost:5174>。

## 部署到 GitHub Pages（emolTzi）

1. 将 GitHub 仓库重命名为 `emolTzi.github.io`（主站网址即 `https://emolTzi.github.io/`；如保留其他仓库名，网址为 `https://emolTzi.github.io/<仓库名>/`，全站均采用相对路径）。
2. 本地已将 `origin` 指向 `https://github.com/emolTzi/emolTzi.github.io.git`，推送 `main` 分支即可。
3. 在仓库 **Settings → Pages → Build and deployment** 中，Source 选择 *Deploy from a branch*，分支选 `main`、目录选 `/ (root)`。
4. 根目录 `.nojekyll` 确保静态文件按原样发布。

## 内容维护

**`assets/js/content.js`** 是全站唯一数据源：

| 想做什么 | 改哪里 |
|---|---|
| 改文案 / 服务 / 案例 / 实验室项目 | `profile` / `about` / `works` / `lab` |
| 点亮「即将上线」入口 | 把对应 `href: ''` 改为真实链接 |
| 新增传送门入口 | `portal` 数组 |
| 调整粒子状态 | `sections[].gl` 与 `gl/shapes.js` |

## 粒子与视觉说明

- **Hero 交互雕塑**：首屏以 WebGL2 Transform Feedback 渲染 `Tzi` 粒子雕塑，响应鼠标拨动与点击涟漪。
- **两段式消散重聚**：切换形状时粒子先原地温和消散至完全透明，随后在后台瞬间重排至新目标点并就近凝结显现，避免满屏乱飞的廉价飞线感。
- **编辑式对比节奏**：Hero 之后交替采用暖象牙编辑带与深曜石案例区，并移除跟随鼠标乱飞的炫技光效，保证商业阅读体验与可读性。
