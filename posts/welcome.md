---
title: 你好,memetoken
date: 2026-07-15
excerpt: 博客第一篇,顺便演示「写一篇文章到上线」的完整流程。
---

# 你好,memetoken

这是博客的第一篇正式文章。

## 它是怎么上线到这里的

1. 在你电脑的终端新建文章:

   `npm run new "你好,memetoken" welcome`

   会在 `posts/` 生成一个带 frontmatter 的 Markdown 模板。

2. 打开 `posts/welcome.md`,像这样写正文。

3. 推送:

   `git add -A && git commit -m "post: 你好" && git push`

4. GitHub Actions 自动 build + 部署,约一分钟后出现在 `https://www.memetoken.cn/posts/welcome`。

## 以后这里写什么

AI、Web、开发工具,以及各种 vibecoding 的小实验。

终端里也能 `ls posts` 列出所有文章,或输入 `cat w` 后按 **Tab** 自动补全。
