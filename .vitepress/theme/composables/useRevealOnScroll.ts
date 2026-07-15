import type { Directive } from 'vue'

export const revealDirective: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    el.classList.add('reveal-target')
    if (binding.value) {
      el.style.setProperty('--reveal-delay', `${binding.value}ms`)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    )

    observer.observe(el)
    ;(el as any).__revealObserver = observer
  },
  unmounted(el) {
    const observer = (el as any).__revealObserver as IntersectionObserver | undefined
    observer?.disconnect()
  }
}
