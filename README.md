# 李牧唐 · 个人作品集

零依赖、纯静态的个人简历网站：原生 WebGL2 粒子场 + 原生 ES Modules，无需构建，直接部署到 GitHub Pages。

## 本地预览

ES Modules 不能用 `file://` 直接打开，需要一个本地静态服务器：

```bash
python .claude/serve.py 5174
```

然后打开 <http://localhost:5174>。（`serve.py` 关闭了浏览器缓存，改完代码刷新即可生效；用 `python -m http.server` 也行，但可能读到旧缓存。）

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库。命名为 `你的用户名.github.io` 时，网址就是 `https://你的用户名.github.io/`；用其他名字时，网址是 `https://你的用户名.github.io/仓库名/`。全站使用相对路径，两种方式都能用。
2. 把本目录推送到仓库的 `main` 分支（`.claude/` 文件夹只用于本地预览，可以不上传）。
3. 仓库 **Settings → Pages → Build and deployment**，Source 选 *Deploy from a branch*，分支选 `main`、目录选 `/ (root)`。
4. 稍等一两分钟，网站就上线了。根目录的 `.nojekyll` 用于让 GitHub 原样发布所有文件。

## 改内容：只改一个文件

**`assets/js/content.js`** 是全站唯一的内容源：

| 想做什么 | 改哪里 |
|---|---|
| 改文字 / 数据 | 对应的 `profile` / `about` / `works` / `contests` / `skills` |
| 点亮「即将上线」的入口 | 把对应的 `href: ''` 填上地址（站外链接以 `https://` 开头） |
| 加一个传送门入口（视频站、新作品…） | 在 `portal` 数组里加一项 |
| 上线某个数字教材演示 | 在 `textbook.demos[].href` 填地址 |
| 填 GitHub 主页 | `profile.links.github` |
| 调整章节顺序 / 背景粒子形状 | `sections` 数组（`gl.shape`、`gl.intensity`） |

## 加一个新页面

复制 `pages/template.html` 并改名（如 `pages/video.html`），按文件顶部注释修改即可。新页面自动带上同一套光标、滚动、揭示动画和背景粒子。然后在 `content.js` 的 `portal` 里加入口：`href: 'pages/video.html'`。

## 架构

```
index.html                 页面外框（loader / 顶栏 / 导航轨 / 控制台 / 光标）
assets/css/main.css        全部样式：设计 token → 外框 → 各章节 → 组件 → 响应式
assets/js/
  content.js               ★ 内容数据（唯一需要经常改的文件）
  main.js                  主页启动编排
  page.js                  子页面启动脚本（PAGES 里注册页面渲染器）
  core/
    loop.js                全站唯一 rAF 循环：onFrame(fn, order)；标签页隐藏时自动暂停
    pointer.js             指针状态：位置 / 归一化坐标 / 平滑速度 / 空闲时长
    scroll.js              惯性平滑滚动（保留原生滚动条与 sticky）
    env.js                 环境探测（减少动态效果 / 触屏）
  gl/
    particles.js           WebGL2 粒子引擎：Transform Feedback 双缓冲 GPU 模拟
    shapes.js              形状库（文字取样、球体、星系、波浪、星云、行星、螺旋、隧道…）
    glsl.js                着色器源码
    math.js                矩阵工具
  fx/                      可复用特效：光标光尾、文字乱码、逐字点亮、磁吸、3D 倾斜、跑马灯
  sections/
    render.js              把 content.js 渲染成各章节（组件函数可复用）
    horizontal.js          纵向滚动驱动的横向作品画廊
    agents.js              多智能体拓扑图（力导向布局 + 汇报脉冲）
    demos.js               六个物理演示的活体缩略图
    console.js             Ctrl/⌘+K 控制台
    chrome.js              导航轨、时钟、复制、Toast
```

### 粒子引擎要点

- **GPU 模拟**：位置和速度存在两组顶点缓冲里，每帧用 Transform Feedback 在顶点着色器里算一次物理并写回另一组（ping-pong），CPU 不碰粒子数据。
- **形状纹理**：所有形状在启动时烘焙进一张 RGBA32F 纹理，着色器用 `gl_VertexID` 取每个粒子的目标点，所以加形状的成本几乎为零。
- **柔和过渡**：临界阻尼弹簧（不过冲、不抖动）；运动中的粒子自动变淡；形变期间只保留约 35% 的粒子可见，其余淡出，落位后再显现；没有拖影累积。
- **性能**：桌面 16,384 个粒子，手机 8,192 个；DPR 上限 1.5，前两秒帧率偏低时自动降到 1。在 1920×1080 下一帧约 4 ms。
- **加新形状**：在 `gl/shapes.js` 写一个 `{ name, build(n, view), spin, rot, offset }`，加进 `defaultShapes()`，再在 `content.js` 的 `sections[].gl.shape` 里引用。

### 加一个新章节

1. `content.js` → `sections` 里加 `{ id, label, latin, gl }`，并加上该章节的数据。
2. `sections/render.js` → 写一个同名渲染函数并登记进 `RENDERERS`。
3. 需要样式就在 `main.css` 里加一段。

### 调试

浏览器控制台里的 `window.__portfolio.field` 就是粒子引擎实例，可以直接调用 `setShape('planet')`、`shock(x, y)`、`freeze(true)`。

## 关于字体

字体从 Google Fonts **异步**加载，加载失败（例如国内网络）时自动回退到系统里的思源 / 宋体 / 微软雅黑，页面不会卡住。若想在国内加速，可以把 `index.html` 与 `pages/*.html` 里的 `fonts.googleapis.com` 换成国内镜像（如 `fonts.loli.net`），`fonts.gstatic.com` 换成 `gstatic.loli.net`。

## 无障碍

尊重系统「减少动态效果」设置（平滑滚动、粒子漂移、跑马灯都会关闭或静止）；触屏设备自动关闭自定义光标；WebGL2 不可用时显示静态大字标题。
