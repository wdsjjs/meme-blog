<script setup lang="ts">
import DefaultTheme from 'vitepress/theme'
import { onMounted } from 'vue'
import CursorGlow from './CursorGlow.vue'
import ThemeToggle from './ThemeToggle.vue'
import Comment from './Comment.vue'
import { useTheme } from '../composables/useTheme'

const { Layout } = DefaultTheme

const { init } = useTheme()

onMounted(() => {
  init()
})
</script>

<template>
  <Layout>
    <template #nav-bar-content-after>
      <ThemeToggle />
    </template>

    <template #layout-top>
      <CursorGlow />
    </template>

    <template #doc-after>
      <Comment />
    </template>
  </Layout>
</template>
