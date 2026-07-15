import { onMounted, ref } from 'vue'

const isDark = ref(false)
let initialized = false

function applyTheme(dark: boolean) {
  isDark.value = dark
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', dark)
  }
  try {
    localStorage.setItem('blog-theme', dark ? 'dark' : 'light')
  } catch {
    /* ignore */
  }
}

export function useTheme() {
  function init() {
    if (initialized || typeof window === 'undefined') return
    initialized = true

    let stored: string | null = null
    try {
      stored = localStorage.getItem('blog-theme')
    } catch {
      /* ignore */
    }
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    applyTheme(stored ? stored === 'dark' : prefersDark)
  }

  function toggle() {
    applyTheme(!isDark.value)
  }

  onMounted(init)

  return { isDark, toggle, init }
}
