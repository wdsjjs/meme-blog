<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const glowStyle = ref({ transform: 'translate(-100px, -100px)', opacity: 0 })
let rafId = 0
let targetX = -100
let targetY = -100
let currentX = -100
let currentY = -100
let visible = false

function onMouseMove(e: MouseEvent) {
  targetX = e.clientX
  targetY = e.clientY
  if (!visible) {
    visible = true
    glowStyle.value.opacity = 1
  }
}

function onMouseLeave() {
  visible = false
  glowStyle.value.opacity = 0
}

function animate() {
  currentX += (targetX - currentX) * 0.15
  currentY += (targetY - currentY) * 0.15
  glowStyle.value.transform = `translate(${currentX}px, ${currentY}px)`
  rafId = requestAnimationFrame(animate)
}

onMounted(() => {
  window.addEventListener('mousemove', onMouseMove, { passive: true })
  document.documentElement.addEventListener('mouseleave', onMouseLeave)
  rafId = requestAnimationFrame(animate)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onMouseMove)
  document.documentElement.removeEventListener('mouseleave', onMouseLeave)
  cancelAnimationFrame(rafId)
})
</script>

<template>
  <div class="cursor-glow" :style="glowStyle" aria-hidden="true"></div>
</template>

<style scoped>
.cursor-glow {
  position: fixed;
  top: 0;
  left: 0;
  width: 480px;
  height: 480px;
  margin-left: -240px;
  margin-top: -240px;
  pointer-events: none;
  z-index: 9999;
  background: radial-gradient(
    circle,
    rgba(0, 255, 136, 0.12) 0%,
    rgba(0, 255, 136, 0.04) 35%,
    transparent 70%
  );
  mix-blend-mode: screen;
  transition: opacity 400ms cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;
}

:root:not(.dark) .cursor-glow {
  background: radial-gradient(
    circle,
    rgba(0, 200, 100, 0.1) 0%,
    rgba(0, 200, 100, 0.03) 35%,
    transparent 70%
  );
  mix-blend-mode: multiply;
}

@media (hover: none) {
  .cursor-glow {
    display: none;
  }
}
</style>
