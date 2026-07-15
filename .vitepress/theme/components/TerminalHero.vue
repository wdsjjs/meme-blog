<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vitepress'
import { useTerminal } from '../composables/useTerminal'
import { useTheme } from '../composables/useTheme'
import { data as postsData } from './posts.data'

const router = useRouter()
const { toggle: toggleTheme } = useTheme()

const posts = computed(() =>
  (postsData as any[]).map((p) => ({
    slug: p.url?.replace(/^\/posts\//, '').replace(/\/$/, '') || '',
    title: p.title || 'untitled',
    date: (p.frontmatter?.date as string) || (p.date as string) || '',
    excerpt: (p.frontmatter?.excerpt as string) || (p.excerpt as string) || ''
  }))
)

function getPosts() {
  return posts.value
}

const ctx = {
  router: {
    push: (path: string) => router.go(path)
  } as any,
  getPosts,
  toggleTheme
}

const { lines, status, boot, execute, complete } = useTerminal(ctx)

const inputEl = ref<HTMLInputElement | null>(null)
const bodyEl = ref<HTMLElement | null>(null)
const currentInput = ref('')

function focusInput() {
  inputEl.value?.focus()
}

function scrollToEnd() {
  nextTick(() => {
    if (bodyEl.value) {
      bodyEl.value.scrollTop = bodyEl.value.scrollHeight + 100
    }
  })
}

function onSubmit() {
  const v = currentInput.value
  currentInput.value = ''
  execute(v)
}

function onTab(e: KeyboardEvent) {
  e.preventDefault()
  const v = complete(currentInput.value)
  if (v !== currentInput.value) {
    currentInput.value = v
    nextTick(() => {
      const el = inputEl.value
      if (el) el.setSelectionRange(v.length, v.length)
    })
  }
}

watch(lines, scrollToEnd, { deep: true })
watch(status, () => scrollToEnd())

onMounted(async () => {
  focusInput()
  await boot()
  scrollToEnd()
})
</script>

<template>
  <section class="hero">
    <div class="hero-meta" v-reveal>
      <span class="status-dot"></span>
      <span class="meta-text">online · shanghai · GMT+8</span>
    </div>

    <h1 class="hero-title">
      <TypeReveal text="Uyuc" :stagger="80" />
      <span class="hero-sub">
        <TypeReveal text="building, breaking, vibecoding." :stagger="20" :delay="300" as="span" />
      </span>
    </h1>

    <div class="terminal-wrapper" @click="focusInput" v-reveal="200">
      <div class="terminal-window">
        <div class="terminal-header">
          <span class="terminal-dot terminal-dot--red"></span>
          <span class="terminal-dot terminal-dot--yellow"></span>
          <span class="terminal-dot terminal-dot--green"></span>
          <span class="terminal-title">~/blog — zsh — 80×24</span>
          <span class="terminal-env">⌘ + K</span>
        </div>
        <div ref="bodyEl" class="terminal-body">
          <div
            v-for="line in lines"
            :key="line.id"
            class="terminal-line"
          >
            <template v-if="line.type === 'command'">
              <span class="terminal-prompt">{{ line.prompt || '$' }}</span>
              <span class="terminal-command">{{ line.text }}</span>
            </template>
            <span
              v-else
              class="terminal-output"
              :class="{
                'terminal-output--dim': line.type === 'output-dim',
                'terminal-output--error': line.type === 'output-error',
                'terminal-output--success': line.type === 'output-success'
              }"
            >{{ line.text || ' ' }}</span>
          </div>

          <div v-if="status === 'ready'" class="terminal-input-line">
            <span class="terminal-prompt">$</span>
            <input
              ref="inputEl"
              v-model="currentInput"
              class="terminal-input"
              type="text"
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              placeholder="type a command — try 'help'"
              @keydown.enter="onSubmit"
              @keydown.tab.prevent="onTab"
            />
          </div>
          <div v-else-if="status === 'booting'" class="terminal-line">
            <span class="terminal-prompt">$</span>
            <span class="terminal-cursor"></span>
          </div>
        </div>
      </div>
    </div>

    <p class="hint" v-reveal="400">
      <span class="hint-key">Tab</span> 自动补全命令 / 文章 · 试试
      <code>help</code> · <code>ls posts</code> · <code>cat </code>(再按 Tab)
    </p>
  </section>
</template>

<style scoped>
.hero {
  padding: 80px 0 40px;
  max-width: 960px;
  margin: 0 auto;
}

.hero-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--c-text-soft);
  margin-bottom: 32px;
  padding: 6px 12px;
  border: 1px solid var(--c-border);
  border-radius: 999px;
  background: var(--c-bg-soft);
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--c-accent);
  box-shadow: 0 0 8px var(--c-accent);
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.hero-title {
  font-family: var(--font-sans);
  font-size: clamp(48px, 10vw, 112px);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.04em;
  margin-bottom: 48px;
}

.hero-sub {
  display: block;
  font-size: clamp(18px, 3vw, 28px);
  font-weight: 400;
  color: var(--c-text-soft);
  letter-spacing: -0.01em;
  margin-top: 16px;
}

.terminal-wrapper {
  cursor: text;
  margin-bottom: 24px;
}

.terminal-env {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--terminal-dim);
  padding: 2px 8px;
  border: 1px solid var(--terminal-border);
  border-radius: 4px;
}

.hint {
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--c-text-mute);
  text-align: center;
  padding-top: 16px;
}

.hint code {
  color: var(--c-accent);
  background: var(--c-accent-soft);
  padding: 2px 8px;
  border-radius: 4px;
  margin: 0 2px;
}

.hint-key {
  display: inline-block;
  margin-right: 6px;
  color: var(--c-text-soft);
}
</style>
