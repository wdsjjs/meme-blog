import { ref } from 'vue'
import type Router from 'vue-router'

export type TerminalLineType =
  | 'command'
  | 'output'
  | 'output-dim'
  | 'output-error'
  | 'output-success'

export interface TerminalLine {
  id: string
  type: TerminalLineType
  prompt?: string
  text: string
}

export interface PostMeta {
  slug: string
  title: string
  date: string
  excerpt?: string
}

export interface TerminalContext {
  router: Router
  getPosts: () => PostMeta[]
  toggleTheme: () => void
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

let lineIdCounter = 0
const nextId = () => `line-${++lineIdCounter}`

/** 终端支持的全部命令(用于 Tab 补全) */
const COMMANDS = [
  'help', 'whoami', 'ls', 'cat', 'theme', 'toggle',
  'date', 'time', 'clear', 'cls', 'sudo', 'rm'
]

/** 多字符串的最长公共前缀 */
function commonPrefix(arr: string[]): string {
  if (!arr.length) return ''
  let p = arr[0]
  for (const s of arr) {
    while (!s.startsWith(p)) {
      p = p.slice(0, -1)
      if (!p) return ''
    }
  }
  return p
}

export function useTerminal(ctx: TerminalContext) {
  const lines = ref<TerminalLine[]>([])
  const status = ref<'booting' | 'ready' | 'executing'>('booting')

  function pushLine(type: TerminalLineType, text: string, prompt?: string) {
    lines.value.push({ id: nextId(), type, text, prompt })
  }

  async function typeCommand(cmd: string) {
    pushLine('command', cmd, '$')
  }

  async function typeOutput(text: string, type: TerminalLineType = 'output') {
    pushLine(type, text)
    await sleep(60)
  }

  async function boot() {
    status.value = 'booting'
    await sleep(600)
    await typeCommand('whoami')
    await sleep(150)
    await typeOutput('Uyuc — full-stack developer & AI tinkerer', 'output-success')
    await typeOutput('Currently building things on the open web.', 'output-dim')
    pushLine('output', '')
    await sleep(200)

    await typeCommand('blog --init')
    await sleep(150)
    await typeOutput('  → loading theme: A+C hybrid (minimal + terminal)', 'output-dim')
    await sleep(120)
    await typeOutput('  → loading stack: VitePress · Vue 3 · vibes', 'output-dim')
    await sleep(120)
    await typeOutput('✓ Ready. Type "help" to begin, or "ls posts" to browse.', 'output-success')
    pushLine('output', '')

    status.value = 'ready'
  }

  function showHelp(): TerminalLine[] {
    return [
      { id: nextId(), type: 'output', text: 'Available commands:' },
      { id: nextId(), type: 'output-dim', text: '  help                show this list' },
      { id: nextId(), type: 'output-dim', text: '  whoami              show author intro' },
      { id: nextId(), type: 'output-dim', text: '  ls posts            list all posts' },
      { id: nextId(), type: 'output-dim', text: '  cat <slug>          open a post (按 Tab 补全)' },
      { id: nextId(), type: 'output-dim', text: '  theme               toggle light / dark' },
      { id: nextId(), type: 'output-dim', text: '  date                current timestamp' },
      { id: nextId(), type: 'output-dim', text: '  clear               clear the screen' },
      { id: nextId(), type: 'output', text: '' }
    ]
  }

  function showWhoami(): TerminalLine[] {
    return [
      { id: nextId(), type: 'output-success', text: 'Uyuc — full-stack dev' },
      { id: nextId(), type: 'output-dim', text: '  interests  → web, AI, distributed systems' },
      { id: nextId(), type: 'output-dim', text: '  tools      → Vue, NestJS, Prisma, Vite, Claude Code' },
      { id: nextId(), type: 'output-dim', text: '  stack      → GLM-5.2 + Anthropic toolchain' },
      { id: nextId(), type: 'output-dim', text: '  contact    → /about' },
      { id: nextId(), type: 'output', text: '' }
    ]
  }

  function showLsPosts(): TerminalLine[] {
    const posts = ctx.getPosts()
    if (!posts.length) {
      return [{ id: nextId(), type: 'output-dim', text: '(no posts yet)' }, { id: nextId(), type: 'output', text: '' }]
    }
    const result: TerminalLine[] = [{ id: nextId(), type: 'output-dim', text: `total ${posts.length}` }]
    posts.forEach((p) => {
      result.push({
        id: nextId(),
        type: 'output',
        text: `  ${p.slug.padEnd(28)} ${p.date}   ${p.excerpt || p.title}`
      })
    })
    result.push({ id: nextId(), type: 'output', text: '' })
    return result
  }

  function showDate(): TerminalLine[] {
    const now = new Date()
    return [
      { id: nextId(), type: 'output', text: now.toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai' }) + ' (Asia/Shanghai)' },
      { id: nextId(), type: 'output', text: '' }
    ]
  }

  async function execute(raw: string) {
    const input = raw.trim()
    if (!input || status.value !== 'ready') return
    status.value = 'executing'

    pushLine('command', input, '$')
    const [cmd, ...args] = input.split(/\s+/)

    switch (cmd) {
      case 'help':
        lines.value.push(...showHelp())
        break
      case 'whoami':
        lines.value.push(...showWhoami())
        break
      case 'ls': {
        const target = args[0]
        if (target === 'posts' || target === undefined) {
          lines.value.push(...showLsPosts())
        } else {
          pushLine('output-error', `ls: ${target}: no such directory`)
          pushLine('output', '')
        }
        break
      }
      case 'cat': {
        const slug = args[0]
        if (!slug) {
          pushLine('output-error', 'cat: missing file operand')
          pushLine('output-dim', '  try: cat hello-world')
          pushLine('output', '')
        } else {
          const post = ctx.getPosts().find((p) => p.slug === slug)
          if (post) {
            pushLine('output-success', `→ opening ${slug} ...`)
            pushLine('output', '')
            await sleep(350)
            ctx.router.push(`/posts/${slug}`)
          } else {
            pushLine('output-error', `cat: ${slug}: no such post`)
            pushLine('output-dim', '  try: ls posts,或按 Tab 补全文章名')
            pushLine('output', '')
          }
        }
        break
      }
      case 'theme':
      case 'toggle':
        ctx.toggleTheme()
        pushLine('output-success', '✓ theme toggled')
        pushLine('output', '')
        break
      case 'date':
      case 'time':
        lines.value.push(...showDate())
        break
      case 'clear':
      case 'cls':
        lines.value = []
        break
      case 'sudo':
        pushLine('output-error', 'sudo: nice try.')
        pushLine('output', '')
        break
      case 'rm':
        pushLine('output-error', 'rm: permission denied. this is a blog, not your server.')
        pushLine('output', '')
        break
      default:
        pushLine('output-error', `${cmd}: command not found`)
        pushLine('output-dim', '  type "help" for available commands')
        pushLine('output', '')
    }

    status.value = 'ready'
  }

  /**
   * Tab 补全:返回补全后的输入值。
   * - 有进展(前缀能补全):返回更长的输入
   * - 无进展但多候选:把候选打印到终端,输入不变
   */
  function complete(input: string): string {
    const tokens = input.trimStart().split(/\s+/).filter(Boolean)
    const trailingSpace = /\s$/.test(input)
    const isCommandPos = tokens.length <= 1 && !trailingSpace

    let pool: string[] = []
    if (isCommandPos) {
      pool = COMMANDS
    } else {
      const cmd = tokens[0]
      if (cmd === 'cat') pool = ctx.getPosts().map((p) => p.slug)
      else if (cmd === 'ls') pool = ['posts']
    }
    if (!pool.length) return input

    const lastToken = trailingSpace ? '' : (tokens[tokens.length - 1] || '')
    const matches = pool.filter((c) => c.startsWith(lastToken))
    if (!matches.length) return input

    const prefix = commonPrefix(matches)
    const head = input.slice(0, input.length - lastToken.length)
    const completed = head + prefix

    if (completed.length > input.length) {
      // 命令补全到唯一值时,末尾补一个空格,方便继续输参数
      if (matches.length === 1 && isCommandPos) return completed + ' '
      return completed
    }

    // 已是公共前缀、无进展:多候选时列出来(bash 行为)
    if (matches.length > 1) {
      pushLine('output-dim', matches.map((m) => `  ${m}`).join('    '))
      pushLine('output', '')
    }
    return input
  }

  return {
    lines,
    status,
    boot,
    execute,
    complete
  }
}
