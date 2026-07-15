<script setup lang="ts">
import { computed } from 'vue'
import { data as postsData } from './posts.data'

interface PostItem {
  slug: string
  title: string
  date: string
  excerpt?: string
  url: string
}

const posts = computed<PostItem[]>(() => {
  return (postsData as any[])
    .filter((p) => p.frontmatter?.date)
    .map((p) => ({
      slug: p.slug || p.url?.replace(/^\/posts\//, '').replace(/\/$/, '') || '',
      title: p.frontmatter?.title || 'untitled',
      date: p.frontmatter?.date || '',
      excerpt: p.excerpt || p.frontmatter?.excerpt || '',
      url: p.url || `/posts/${p.slug}`
    }))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
})

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function indexLabel(i: number) {
  return pad(posts.value.length - i)
}

function formatDate(d: string) {
  if (!d) return ''
  const dt = new Date(d)
  if (Number.isNaN(dt.getTime())) return String(d)
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`
}
</script>

<template>
  <section class="post-list-section">
    <h2 class="section-title" v-reveal>
      <span class="hash">#</span> writing
    </h2>
    <p class="section-meta" v-reveal="80">recent posts · sorted by date desc</p>

    <ul class="post-list" v-if="posts.length">
      <li
        v-for="(post, i) in posts"
        :key="post.url"
        class="post-item"
        v-reveal="120 + i * 60"
      >
        <a :href="post.url" class="post-link">
          <span class="post-index">{{ indexLabel(i) }}</span>
          <span class="post-title">{{ post.title }}</span>
          <span class="post-spacer"></span>
          <span class="post-date">{{ formatDate(post.date) }}</span>
          <span class="post-bar"></span>
        </a>
      </li>
    </ul>
    <p v-else class="post-empty">No posts yet.</p>
  </section>
</template>

<style scoped>
.post-list-section {
  margin-top: 80px;
}

.section-title {
  font-family: var(--font-mono);
  font-size: 14px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--c-text-soft);
  margin-bottom: 8px;
}

.section-title .hash {
  color: var(--c-accent);
}

.section-meta {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--c-text-mute);
  margin-bottom: 32px;
}

.post-list {
  list-style: none;
  border-top: 1px solid var(--c-border);
}

.post-item {
  position: relative;
  border-bottom: 1px solid var(--c-border);
}

.post-link {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 24px;
  padding: 20px 16px;
  transition: background var(--transition-fast);
}

.post-link:hover {
  background: var(--c-accent-soft);
}

.post-index {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--c-text-mute);
  flex-shrink: 0;
  transition: color var(--transition-fast);
}

.post-link:hover .post-index {
  color: var(--c-accent);
}

.post-title {
  font-size: 18px;
  font-weight: 500;
  color: var(--c-text);
  transition: transform var(--transition-fast);
}

.post-link:hover .post-title {
  transform: translateX(4px);
}

.post-spacer {
  flex: 1;
}

.post-date {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--c-text-mute);
  flex-shrink: 0;
}

.post-bar {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--c-accent);
  transform: scaleY(0);
  transform-origin: top;
  transition: transform var(--transition-base);
}

.post-link:hover .post-bar {
  transform: scaleY(1);
}

.post-empty {
  font-family: var(--font-mono);
  color: var(--c-text-mute);
  padding: 24px 0;
}

@media (max-width: 640px) {
  .post-link {
    flex-wrap: wrap;
    gap: 12px;
  }
  .post-spacer {
    display: none;
  }
}
</style>
