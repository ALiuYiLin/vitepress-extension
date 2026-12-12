import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type Plugin,
  type VNodeChild
} from 'vue'

import type { Markmap as MarkmapInstance } from '@markmap/view'
import type { Toolbar } from '@markmap/toolbar'

type ColorScheme = 'light' | 'dark'

function safeDecode(value: string | undefined): string {
  if (!value) return ''

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function currentTheme(): ColorScheme {
  if (typeof document === 'undefined') return 'light'
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

/**
 * `:::markmap` 对应的 Vue 组件：客户端异步加载 markmap，
 * 把 Markdown 大纲渲染成可缩放、可折叠的思维导图。
 */
export const Markmap = defineComponent({
  name: 'Markmap',
  props: {
    /** 插件写入的编码后 Markdown 大纲。 */
    code: { type: String, required: true },
    /** 画布高度，默认 420px。 */
    height: { type: [Number, String], default: 420 },
    /** 是否显示缩放 / 折叠工具栏，默认 `true`。 */
    toolbar: { type: Boolean, default: true },
    /** 初始折叠层级；不传则全部展开。 */
    foldLevel: { type: Number, default: undefined }
  },
  setup(props) {
    const source = computed(() => safeDecode(props.code))
    const heightStyle = computed(() =>
      typeof props.height === 'number' ? `${props.height}px` : props.height
    )

    const svgRef = ref<SVGSVGElement>()
    const toolbarRef = ref<HTMLDivElement>()
    const theme = ref<ColorScheme>('light')
    const ready = ref(false)
    const error = ref('')

    let alive = true
    let buildToken = 0
    let instance: MarkmapInstance | undefined
    let controls: Toolbar | undefined
    let observer: MutationObserver | undefined
    let stopWatch: (() => void) | undefined

    const dispose = () => {
      controls?.destroy()
      controls = undefined
      instance?.destroy()
      instance = undefined
      toolbarRef.value?.replaceChildren()
      svgRef.value?.replaceChildren()
    }

    const build = async () => {
      const target = svgRef.value
      if (!target) return

      const token = ++buildToken
      error.value = ''
      ready.value = false
      dispose()

      try {
        const [{ parse }, { Markmap: MarkmapView }, toolbarModule] =
          await Promise.all([
            import('@markmap/parse'),
            import('@markmap/view'),
            props.toolbar
              ? import('@markmap/toolbar')
              : Promise.resolve(undefined)
          ])

        if (!alive || token !== buildToken) return

        const svg = svgRef.value
        if (!svg) return

        const { root } = parse(source.value)
        instance = MarkmapView.create(svg, root, {
          colorScheme: theme.value,
          duration: 300,
          foldLevel: props.foldLevel
        })

        if (toolbarModule && toolbarRef.value) {
          controls = toolbarModule.createToolbar(instance, {
            items: ['zoom-in', 'zoom-out', 'fit', 'expand-all']
          })
          toolbarRef.value.replaceChildren(controls.element)
        }

        requestAnimationFrame(() => {
          if (!alive || token !== buildToken) return
          instance?.fit()
          ready.value = true
        })
      } catch (reason) {
        if (alive && token === buildToken) {
          error.value = String(reason)
          ready.value = false
        }
      }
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

      void build()

      stopWatch = watch(
        [
          () => props.code,
          theme,
          () => props.toolbar,
          () => props.foldLevel
        ],
        () => {
          void build()
        }
      )
    })

    onBeforeUnmount(() => {
      alive = false
      stopWatch?.()
      observer?.disconnect()
      dispose()
    })

    return () => {
      const children: VNodeChild[] = [
        h('svg', {
          ref: svgRef,
          class: 'markmap-diagram__svg',
          role: 'img',
          'aria-label': 'Markmap 思维导图'
        })
      ]

      if (props.toolbar) {
        children.push(
          h('div', { ref: toolbarRef, class: 'markmap-diagram__toolbar' })
        )
      }

      if (!ready.value && !error.value) {
        children.push(
          h('pre', { class: 'markmap-diagram__fallback' }, [
            h('code', source.value)
          ])
        )
      }

      if (error.value) {
        children.push(
          h('pre', { class: 'markmap-diagram__error' }, error.value)
        )
      }

      return h(
        'section',
        { class: 'markmap-diagram', 'aria-label': 'Markmap 思维导图' },
        [
          h(
            'div',
            {
              class: 'markmap-diagram__stage',
              style: { height: heightStyle.value }
            },
            children
          )
        ]
      )
    }
  }
})

export interface MarkmapRegistrationOptions {
  /** 注册的组件名，必须与 `markmapPlugin` 的 `componentName` 一致；默认 `Markmap`。 */
  componentName?: string
}

/** 便捷 Vue 插件：`app.use(createMarkmapPlugin())`。 */
export function createMarkmapPlugin(
  options: MarkmapRegistrationOptions = {}
): Plugin {
  return {
    install(app) {
      app.component(options.componentName ?? 'Markmap', Markmap)
    }
  }
}
