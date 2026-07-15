<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vitepress'

/**
 * Giscus 配置 —— ⚠️ 上线前必填。
 * 到 https://giscus.app 选择你的仓库和 Discussions 分类,
 * 把生成的 repo / repo-id / category / category-id 填到下面。
 * 前置条件:仓库为 public,且已启用 Discussions 并安装了 Giscus App。
 */
const GISCUS_REPO = '' // 例: 'uyuc/uyuc.dev'
const GISCUS_REPO_ID = ''
const GISCUS_CATEGORY = 'Announcements'
const GISCUS_CATEGORY_ID = ''

const route = useRoute()

const configured = !!(GISCUS_REPO && GISCUS_REPO_ID && GISCUS_CATEGORY_ID)

/** 仅文章详情页展示(/posts/* 且非 /posts/ 列表页) */
const show = computed(() => {
  const p = route.path.replace(/\/$/, '')
  return p.startsWith('/posts/') && p !== '/posts'
})

const container = ref<HTMLElement>()

function load() {
  if (!container.value || !configured) return
  container.value.innerHTML = ''
  const s = document.createElement('script')
  s.src = 'https://giscus.app/client.js'
  s.async = true
  s.crossOrigin = 'anonymous'
  s.setAttribute('data-repo', GISCUS_REPO)
  s.setAttribute('data-repo-id', GISCUS_REPO_ID)
  s.setAttribute('data-category', GISCUS_CATEGORY)
  s.setAttribute('data-category-id', GISCUS_CATEGORY_ID)
  s.setAttribute('data-mapping', 'pathname')
  s.setAttribute('data-strict', '1')
  s.setAttribute('data-reactions-enabled', '1')
  s.setAttribute('data-emit-metadata', '0')
  s.setAttribute('data-input-position', 'top')
  s.setAttribute('data-theme', 'preferred_color_scheme')
  s.setAttribute('data-lang', 'zh-CN')
  s.setAttribute('data-loading', 'lazy')
  container.value.appendChild(s)
}

onMounted(() => {
  if (show.value) nextTick(load)
})
watch(
  () => route.path,
  () => {
    if (show.value) nextTick(load)
  }
)
</script>

<template>
  <div v-if="show" class="comment">
    <div v-if="configured" ref="container" class="giscus"></div>
    <p v-else class="comment-hint">
      评论基于 GitHub Discussions(Giscus)。配置方法见
      <code>.vitepress/theme/components/Comment.vue</code> 顶部。
    </p>
  </div>
</template>

<style scoped>
.comment {
  margin-top: 3rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--c-border);
}

.comment-hint {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--c-text-mute);
}

.comment-hint code {
  color: var(--c-text-soft);
}
</style>
