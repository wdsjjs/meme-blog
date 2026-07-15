---
title: Vibe Coding 一个博客
date: 2026-06-16
excerpt: 用 GLM-5.2 + Claude Code 从零搭一个 VitePress 博客,设计、组件、动画全流程。
---

# Vibe Coding 一个博客

这篇文章记录我用 **GLM-5.2**(智谱)+ **Claude Code**(Anthropic 工具链)从零搭起这个博客的全过程。

## 为什么是 A + C 混搭

我让 Claude 给我看了 3 个参考方向:

| 派系 | 代表 | 特征 |
|---|---|---|
| A 极简类型驱动 | rauno.me, leerob.io | 大字号、单色、微交互 |
| B 高端工作室 | Dennis Snellenberg | preloader + 流畅转场 + 局部 3D |
| C AI 终端 | Cursor / Claude Code 用户作品 | 黑底霓虹 + 终端 hero + 流式打字 |
| D 极端 | bruno-simon.com | 整站可驾驶的 3D 车 |

我选了 **A + C 混搭**:

- **A** 给整个站点一个克制的底色(纯黑/纯白 + 大字号 + 留白)
- **C** 在首页放一个交互式终端作为视觉锚点

A 的克制让站点显得高级,C 的终端让人一眼看出这是 AI 时代的开发者做的。

## 技术栈

- **VitePress**:静态站点生成,内置 Markdown + Vue 3
- **Vue 3**:组件 + Composition API
- **原生 CSS + CSS 变量**:不上 Tailwind,不上 @vueuse/motion,保持轻量
- **GSAP**:实际上没用上,纯 CSS transition 就够
- **Inter + JetBrains Mono + Noto Sans SC**:中英文混排,从 Google Fonts 加载

整个项目的依赖只有 `vitepress` 和 `vue`,外加一些 CSS。包体非常小。

## 关键实现

### 终端 hero

`TerminalHero.vue` 是 C 派核心。状态机三态:

```text
booting  →  ready  →  executing  →  ready
```

`booting` 时流式打字输出 `whoami` 和 `blog --init` 的执行序列。
`ready` 时显示输入框,用户敲 Enter 触发 `execute`。
`executing` 时锁定输入,等命令执行完。

命令注册在 `useTerminal.ts` 里,`cat <slug>` 会调用 VitePress 的 `router.go()` 跳转到对应文章。

### 字符级动画

`TypeReveal.vue` 是 A 派核心。把文本拆成字符,每个字符一个 `<span>`,带 `--reveal-delay` CSS 变量。

```vue
<span
  v-for="(token, i) in tokens"
  :key="i"
  class="token"
  :style="{ '--reveal-delay': `${delay + i * stagger}ms` }"
  v-reveal
>{{ token }}</span>
```

`v-reveal` 是自定义指令,基于 `IntersectionObserver`,元素进入视口时加 `revealed` class,触发 CSS transition。

### 路由转场

VitePress 默认没开路由转场,但 Layout 完全可以自定义。这里直接用了全局 CSS:

```css
.page-enter-active,
.page-leave-active {
  transition: opacity 400ms, transform 400ms, filter 400ms;
}

.page-enter-from {
  opacity: 0;
  transform: translateY(20px);
  filter: blur(10px);
}
```

进页面时:从下方上浮 + 模糊变清晰 + 淡入。出页面时:反向。

### 鼠标光晕

`CursorGlow.vue` 是个 fixed 定位的 div,用 `requestAnimationFrame` 做缓动跟随,径向渐变 + `mix-blend-mode: screen`。

```js
function animate() {
  currentX += (targetX - currentX) * 0.15
  currentY += (targetY - currentY) * 0.15
  glowStyle.value.transform = `translate(${currentX}px, ${currentY}px)`
  rafId = requestAnimationFrame(animate)
}
```

移动设备自动隐藏(`@media (hover: none)`)。

## 一些权衡

- **没用 Tailwind**:CSS 变量 + scoped style 完全够用,而且能完全控制视觉细节。Tailwind 反而会让 markup 变臃肿。
- **没用 GSAP**:原生 CSS transition + Vue Transition 已经够"炫酷"了,引 GSAP 反而是 over-engineering。
- **没用 Three.js**:WebGL 背景太重,会让博客变得慢。鼠标光晕 + 字符动画已经够有质感。
- **保留 VitePress 默认 Layout**:不重写整个 Layout,只在 `nav-bar-content-after` 和 `layout-top` 注入两个 slot。这样 VitePress 的搜索、移动端菜单、SSG 全部保留。

## 部署

(后续填)

---

如果你想 fork 这个项目当自己的博客模板,目录结构是这样:

```text
~/Desktop/personal-blog/
├── .vitepress/
│   ├── config.ts            # 站点配置
│   └── theme/
│       ├── index.ts         # 主题入口
│       ├── styles/          # vars/global/terminal
│       ├── components/      # 6 个 Vue 组件
│       └── composables/     # useTerminal/useTheme/useRevealOnScroll
├── posts/                   # Markdown 文章
└── index.md                 # 首页
```

写新文章就在 `posts/` 下加 `.md`,frontmatter 带 `title`/`date`/`excerpt`,文章列表会自动更新。

Have fun vibe coding.
