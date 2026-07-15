#!/usr/bin/env node
// 新建文章脚手架
// 用法:
//   npm run new "文章标题"
//   npm run new "文章标题" my-english-slug   (推荐:给一个英文 slug,URL 更干净)
import { writeFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const title = process.argv[2]
const customSlug = process.argv[3]

if (!title) {
  console.error('用法: npm run new "文章标题" [可选英文slug]')
  console.error('示例: npm run new "我的新文章" my-first-post')
  process.exit(1)
}

function toSlug(s) {
  return String(s)
    .toLowerCase()
    .trim()
    .replace(/[\s_.,]+/g, '-')
    .replace(/[^\w一-龥-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

let slug = customSlug ? toSlug(customSlug) : toSlug(title)
if (!slug) slug = `post-${Date.now()}`

const file = resolve(root, 'posts', `${slug}.md`)
if (existsSync(file)) {
  console.error(`✗ 已存在: posts/${slug}.md`)
  process.exit(1)
}

const today = new Date().toISOString().slice(0, 10)

const content = `---
title: ${title}
date: ${today}
excerpt: 在这里写一句话摘要(会显示在文章列表和 RSS 里)。
---

# ${title}

正文从这里开始。

<!-- 写完后:npm run dev 预览 → npm run build → deploy/deploy.sh 上传 -->
`

writeFileSync(file, content, 'utf-8')
console.log(`✓ 已创建 posts/${slug}.md`)
console.log(`  标题: ${title}`)
console.log(`  日期: ${today}`)
console.log(`  预览: npm run dev,然后访问 /posts/${slug}`)
