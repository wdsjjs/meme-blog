import type { Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { h } from 'vue'
import Layout from './components/Layout.vue'

// 本地化字体(替代 Google Fonts,国内可正常加载)
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'

import './styles/vars.css'
import './styles/global.css'
import './styles/terminal.css'

import { revealDirective } from './composables/useRevealOnScroll'

export default {
  extends: DefaultTheme,
  Layout: () => h(Layout),
  enhanceApp({ app }) {
    app.directive('reveal', revealDirective)
  }
} satisfies Theme
