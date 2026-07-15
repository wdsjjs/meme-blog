---
title: Hello, World
date: 2026-06-15
excerpt: 第一篇 post,顺便测一下整站的排版和动画。
---

# Hello, World

第一篇文章 —— 主要用来验证博客系统的渲染、动画、转场是否都正常。

## 终端 hero

首页那个终端不是图片,是一个真正的 Vue 组件。可以试一下:

- `help` —— 列出所有命令
- `whoami` —— 作者介绍
- `ls posts` —— 列出所有文章
- `cat hello-world` —— 跳转到这篇文章
- `theme` —— 切换明暗
- `clear` —— 清屏

## 排版测试

正文用 Inter,中文 fallback 到 Noto Sans SC。代码块用 JetBrains Mono:

```ts
function greet(name: string) {
  return `Hello, ${name}!`
}

console.log(greet('vibecoding'))
```

引用块长这样:

> 「Vibecoding is the future.」
> —— 某个 AI 时代的开发者

## 列表

- 极简类型驱动派
- AI 终端派
- 两者混搭

1. 第一
2. 第二
3. 第三

## 结尾

如果一切正常,你应该看到:

1. 进入这篇文章时,标题和段落是逐字浮现的
2. 鼠标在屏幕上移动时,有一个轻微的绿色光晕跟随
3. 切换到首页时,有一个淡入 + 上浮 + 模糊的转场

如果有任何环节效果不对,大概率是浏览器禁用了 backdrop-filter 或某些 CSS 特性 —— 现代浏览器都支持,不用太担心。
