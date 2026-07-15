---
layout: home
title: Uyuc — building, breaking, vibecoding
description: 个人博客 · 极简派 + 终端派混搭 · VitePress + Vue 3
hero: false
---

<script setup>
import TerminalHero from './.vitepress/theme/components/TerminalHero.vue'
import PostList from './.vitepress/theme/components/PostList.vue'
</script>

<TerminalHero />

<div class="home-content">

## <span class="hash">#</span> about this site

这是一个用 **VitePress + Vue 3** 搭起来的个人博客。

设计语言是 **A 派(极简类型驱动)** 和 **C 派(AI 终端)** 的混搭 ——
没有花哨的 WebGL,也没有大块图片,只有一个可交互的终端作为视觉锚点,
其余靠字符级动画、路由转场和滚动浮现撑起质感。

整站通过 `vibecoding` 完成,底座模型是 **GLM-5.2**,跑在 **Claude Code** 工具链上。

<PostList />

</div>

<style>
.home-content {
  max-width: 960px;
  margin: 0 auto;
  padding: 40px 24px 80px;
}

.home-content h2 {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--c-text-soft);
  margin-top: 80px;
  margin-bottom: 24px;
}

.home-content h2 .hash {
  color: var(--c-accent);
}

.home-content p {
  color: var(--c-text-soft);
  margin-bottom: 16px;
  line-height: 1.7;
}

.home-content strong {
  color: var(--c-text);
  font-weight: 600;
}
</style>
