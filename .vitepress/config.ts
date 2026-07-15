import { defineConfig } from 'vitepress'
import { resolve, join } from 'node:path'
import { writeFileSync, readFileSync, readdirSync, existsSync } from 'node:fs'

/**
 * ⚠️ 上线前必改:替换为你的真实域名(含 https://,结尾不要带斜杠)。
 * sitemap / canonical / Open Graph / RSS 全部复用此常量。
 */
const SITE_URL = 'https://memetoken.cn'
const SITE_TITLE = 'Uyuc'
const SITE_DESC = '个人博客 — vibecoding 实验场'
const OG_IMAGE = `${SITE_URL}/og.svg`

/** 把构建时的 relativePath(如 'posts/hello-world.md')规范化为绝对 URL。 */
function urlFor(rel: string): string {
  const p = rel.replace(/\.md$/, '').replace(/(^|\/)index$/, '$1')
  return SITE_URL + (p === '' ? '/' : '/' + p)
}

/** RSS 相关:XML 转义 */
function escapeXml(s: unknown): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function renderRSS(posts: any[]): string {
  const items = posts
    .map((p) => {
      const title = p.frontmatter?.title || 'untitled'
      const url = SITE_URL + p.url
      const pubDate = new Date(p.frontmatter.date).toUTCString()
      const desc = p.frontmatter?.excerpt || p.frontmatter?.description || SITE_DESC
      return [
        '    <item>',
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(desc)}</description>`,
        '    </item>'
      ].join('\n')
    })
    .join('\n')

  const lastBuild = posts[0]
    ? new Date(posts[0].frontmatter.date).toUTCString()
    : new Date(0).toUTCString()

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(SITE_DESC)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`
}

/** 直接从源文件读取文章(不依赖 createContentLoader 的运行时上下文) */
function loadPosts(srcDir: string) {
  const dir = resolve(srcDir, 'posts')
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => {
      const raw = readFileSync(join(dir, f), 'utf-8')
      return {
        url: '/posts/' + f.replace(/\.md$/, ''),
        frontmatter: parseFrontmatter(raw)
      }
    })
    .filter((p) => p.frontmatter.date)
    .sort((a, b) => +new Date(b.frontmatter.date) - +new Date(a.frontmatter.date))
}

function parseFrontmatter(raw: string): Record<string, string> {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return {}
  const fm: Record<string, string> = {}
  for (const line of m[1].split(/\r?\n/)) {
    const idx = line.indexOf(':')
    if (idx > 0) {
      const k = line.slice(0, idx).trim()
      let v = line.slice(idx + 1).trim()
      if (/^['"].*['"]$/.test(v)) v = v.slice(1, -1)
      fm[k] = v
    }
  }
  return fm
}

export default defineConfig({
  title: SITE_TITLE,
  description: SITE_DESC,
  lang: 'zh-CN',
  cleanUrls: true,
  lastUpdated: true,

  sitemap: {
    hostname: SITE_URL
  },

  themeConfig: {
    siteTitle: 'uyuc.dev',
    nav: [
      { text: 'Home', link: '/' },
      { text: 'About', link: '/about' },
      { text: 'Posts', link: '/posts/' }
    ],
    socialLinks: [
      // ⚠️ 替换为你的 GitHub 主页
      { icon: 'github', link: 'https://github.com/wdsjjs' }
    ],
    footer: {
      message: 'Built with VitePress + Vue 3',
      copyright: '© 2026 Uyuc'
    }
  },

  head: [
    // favicon
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#00ff88' }],

    // Open Graph / Twitter(全局默认;每页 title/description/url 由 transformPageData 注入)
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: SITE_TITLE }],
    ['meta', { property: 'og:image', content: OG_IMAGE }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:image', content: OG_IMAGE }],

    // RSS
    ['link', { rel: 'alternate', type: 'application/rss+xml', title: SITE_TITLE, href: '/feed.xml' }]

    // 字体已本地化(@fontsource,见 theme/index.ts),不再在线引入 Google Fonts
  ],

  /** 逐页注入 canonical / og:url / og:title / og:description */
  transformPageData(pageData) {
    const url = urlFor(pageData.relativePath)
    const title = pageData.title || SITE_TITLE
    const description = (pageData.description as string) || SITE_DESC
    return {
      frontmatter: {
        head: [
          ['link', { rel: 'canonical', href: url }],
          ['meta', { property: 'og:url', content: url }],
          ['meta', { property: 'og:title', content: title }],
          ['meta', { property: 'og:description', content: description }],
          ['meta', { name: 'twitter:title', content: title }],
          ['meta', { name: 'twitter:description', content: description }]
        ]
      }
    }
  },

  /** 构建结束时生成 RSS feed */
  async buildEnd({ outDir }) {
    const posts = loadPosts(process.cwd())
    writeFileSync(resolve(outDir, 'feed.xml'), renderRSS(posts), 'utf-8')
  }
})
