import { createContentLoader } from 'vitepress'

export default createContentLoader(['/posts/*.md'], {
  includeSrc: false,
  render: false,
  excerpt: true,
  parseFrontmatter: true
})
