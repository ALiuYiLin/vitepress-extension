import {
  computed,
  defineComponent,
  Fragment,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  Teleport,
  watch,
  type Plugin,
  type VNodeChild
} from 'vue'

type MermaidTheme = 'default' | 'dark'

let renderCounter = 0

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function safeDecode(value: string | undefined): string {
  if (!value) return ''

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function currentTheme(): MermaidTheme {
  if (typeof document === 'undefined') return 'default'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'default'
}

/**
 * `:::mermaid` 对应的 Vue 组件：客户端异步加载 mermaid 渲染 SVG，
 * 支持 Ctrl/Cmd + 滚轮缩放、拖动平移、全屏与主题跟随。
 */
export const Mermaid = defineComponent({
  name: 'Mermaid',
  props: {
    /** 插件写入的编码后 mermaid 源码。 */
    code: { type: String, required: true }
  },
  setup(props) {
    const source = computed(() => safeDecode(props.code))
    const svg = ref('')
    const error = ref('')
    const theme = ref<MermaidTheme>('default')
    const scale = ref(1)
    const offset = ref({ x: 0, y: 0 })
    const dragging = ref(false)
    const fullscreen = ref(false)

    let alive = true
    let observer: MutationObserver | undefined
    let stopWatch: (() => void) | undefined

    const runRender = async () => {
      const text = source.value
      if (!text) return

      const token = ++renderCounter
      error.value = ''

      try {
        const { default: mermaid } = await import('mermaid')

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: theme.value,
          fontFamily: 'inherit'
        })

        const { svg: rendered } = await mermaid.render(
          `vitepress-mermaid-${token}`,
          text
        )

        if (alive && token === renderCounter) svg.value = rendered
      } catch (reason) {
        if (alive && token === renderCounter) {
          svg.value = ''
          error.value = String(reason)
        }
      }
    }

    const reset = () => {
      scale.value = 1
      offset.value = { x: 0, y: 0 }
    }

    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return

      event.preventDefault()

      const stage = event.currentTarget as HTMLElement
      const rect = stage.getBoundingClientRect()
      const pointerX = event.clientX - rect.left - rect.width / 2
      const pointerY = event.clientY - rect.top - rect.height / 2
      const previousScale = scale.value
      const previousOffset = offset.value
      const nextScale = clamp(
        previousScale * (event.deltaY < 0 ? 1.1 : 0.9),
        0.4,
        5
      )
      const ratio = nextScale / previousScale

      scale.value = nextScale
      offset.value = {
        x: pointerX - (pointerX - previousOffset.x) * ratio,
        y: pointerY - (pointerY - previousOffset.y) * ratio
      }
    }

    let dragStart:
      | { startX: number; startY: number; originX: number; originY: number }
      | null = null

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return

      dragStart = {
        startX: event.clientX,
        startY: event.clientY,
        originX: offset.value.x,
        originY: offset.value.y
      }
      dragging.value = true

      try {
        ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
      } catch {
        /* 某些环境不支持指针捕获 */
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      if (!dragStart) return

      offset.value = {
        x: dragStart.originX + event.clientX - dragStart.startX,
        y: dragStart.originY + event.clientY - dragStart.startY
      }
    }

    const endDrag = (event: PointerEvent) => {
      dragStart = null
      dragging.value = false

      const target = event.currentTarget as HTMLElement
      try {
        if (target.hasPointerCapture(event.pointerId)) {
          target.releasePointerCapture(event.pointerId)
        }
      } catch {
        /* ignore */
      }
    }

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && fullscreen.value) fullscreen.value = false
    }

    onMounted(() => {
      theme.value = currentTheme()

      if (typeof document !== 'undefined') {
        observer = new MutationObserver(() => {
          theme.value = currentTheme()
        })
        observer.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ['class']
        })
      }

      document.addEventListener('keydown', onKeydown)
      void runRender()

      stopWatch = watch([source, theme], () => {
        void runRender()
      })
    })

    watch(fullscreen, (open) => {
      if (typeof document === 'undefined') return

      if (open) {
        document.body.style.overflow = 'hidden'
        document.body.classList.add('mermaid-fullscreen-open')
      } else {
        document.body.style.overflow = ''
        document.body.classList.remove('mermaid-fullscreen-open')
      }
    })

    onBeforeUnmount(() => {
      alive = false
      stopWatch?.()
      observer?.disconnect()
      if (typeof document !== 'undefined') {
        document.removeEventListener('keydown', onKeydown)
        document.body.style.overflow = ''
        document.body.classList.remove('mermaid-fullscreen-open')
      }
    })

    const renderStage = (isFullscreen = false): VNodeChild => {
      const content: VNodeChild = svg.value
        ? h('div', {
            class: 'mermaid-diagram__zoom',
            style: {
              transform: `translate(${offset.value.x}px, ${offset.value.y}px) scale(${scale.value})`
            },
            innerHTML: svg.value
          })
        : error.value
          ? h('pre', { class: 'mermaid-diagram__error' }, error.value)
          : h('pre', { class: 'mermaid-diagram__fallback' }, [
              h('code', source.value)
            ])

      const children: VNodeChild[] = [content]

      if (isFullscreen) {
        children.push(
          h('div', { class: 'mermaid-fullscreen__hint' }, 'Ctrl+滚轮缩放 · 拖动平移 · Esc 关闭')
        )
      }

      return h(
        'div',
        {
          class: `mermaid-diagram__stage${dragging.value ? ' is-dragging' : ''}`,
          onWheel,
          onPointerdown: onPointerDown,
          onPointermove: onPointerMove,
          onPointerup: endDrag,
          onPointercancel: endDrag
        },
        children
      )
    }

    return () => {
      const section = h('section', { class: 'mermaid-diagram' }, [
        h('div', { class: 'mermaid-diagram__toolbar' }, [
          h('span', { class: 'mermaid-diagram__hint' }, 'Ctrl+滚轮缩放 · 拖动平移'),
          h('div', { class: 'mermaid-diagram__actions' }, [
            h(
              'button',
              {
                type: 'button',
                class: 'mermaid-diagram__action',
                title: '重置缩放与位置',
                onClick: reset
              },
              '重置'
            ),
            h(
              'button',
              {
                type: 'button',
                class: 'mermaid-diagram__action',
                title: '全屏查看',
                onClick: () => {
                  fullscreen.value = true
                }
              },
              [
                h(
                  'svg',
                  {
                    width: 15,
                    height: 15,
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    'stroke-width': 1.8,
                    'stroke-linecap': 'round',
                    'stroke-linejoin': 'round',
                    'aria-hidden': 'true'
                  },
                  [
                    h('path', {
                      d: 'M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3'
                    })
                  ]
                ),
                '全屏'
              ]
            )
          ])
        ]),
        renderStage(false)
      ])

      return h(Fragment, null, [
        section,
        fullscreen.value
          ? h(Teleport, { to: 'body' }, [
              h(
                'div',
                {
                  class: 'mermaid-fullscreen',
                  role: 'dialog',
                  'aria-modal': 'true',
                  'aria-label': 'Mermaid 图表全屏预览',
                  onClick: (event: MouseEvent) => {
                    if (event.target === event.currentTarget) {
                      fullscreen.value = false
                    }
                  }
                },
                [
                  h('div', { class: 'mermaid-fullscreen__panel' }, [
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'mermaid-fullscreen__close',
                        title: '关闭全屏',
                        'aria-label': '关闭全屏',
                        onClick: () => {
                          fullscreen.value = false
                        }
                      },
                      '×'
                    ),
                    renderStage(true)
                  ])
                ]
              )
            ])
          : null
      ])
    }
  }
})

export interface MermaidRegistrationOptions {
  /** 注册的组件名，必须与 `mermaidPlugin` 的 `componentName` 一致；默认 `Mermaid`。 */
  componentName?: string
}

/** 便捷 Vue 插件：`app.use(createMermaidPlugin())`。 */
export function createMermaidPlugin(
  options: MermaidRegistrationOptions = {}
): Plugin {
  return {
    install(app) {
      app.component(options.componentName ?? 'Mermaid', Mermaid)
    }
  }
}
