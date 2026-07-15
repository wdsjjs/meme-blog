<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  text: string
  mode?: 'char' | 'word'
  delay?: number
  stagger?: number
  as?: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'char',
  delay: 0,
  stagger: 24,
  as: 'span'
})

const tokens = computed(() => {
  if (props.mode === 'word') {
    return props.text.split(/(\s+)/)
  }
  return Array.from(props.text)
})
</script>

<template>
  <component :is="as" :class="['type-reveal', props.class]">
    <span
      v-for="(token, i) in tokens"
      :key="i"
      class="token"
      :style="{ '--reveal-delay': `${props.delay + i * props.stagger}ms` }"
      v-reveal
    >{{ token }}</span>
  </component>
</template>

<style scoped>
.type-reveal {
  display: inline;
}

.token {
  display: inline-block;
  white-space: pre;
}
</style>
