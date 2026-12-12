import {
  computed,
  defineComponent,
  Fragment,
  h,
  ref,
  shallowRef,
  type Component,
  type Plugin,
  type PropType,
  type VNodeChild
} from 'vue'

export interface DemoProps {
  /** 示例文件相对 `examplesDir` 的路径，例如 `demo/counter`。 */
  path: string
  /** 插件写入的编码后源码（用于复制按钮）。 */
  rawSource?: string
  /** 插件写入的编码后描述（已渲染为 HTML）。 */
  description?: string
  /** 覆盖默认注册表。 */
  components?: Record<string, Component>
}

/** `import.meta.glob` 得到的模块，或直接是组件本身。 */
export type DemoModule = { default?: Component } | Component

export interface DemoRegistryOptions {
  /** 示例目录名，需与 `examplesDir` 的最后一段一致；默认 `examples`。 */
  dir?: string
}

function safeDecode(value: string | undefined): string {
  if (!value) return ''

  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function normalizeKey(file: string, dir: string): string {
  const marker = `/${dir}/`
  const at = file.lastIndexOf(marker)
  const key =
    at >= 0
      ? file.slice(at + marker.length)
      : file.replace(/^(?:\.\.\/)+/, '').replace(/^\.\//, '')

  return key.replace(/\.(?:vue|tsx|jsx|ts|js)$/, '')
}

function buildRegistry(
  modules: Record<string, DemoModule>,
  options: DemoRegistryOptions
): Record<string, Component> {
  const dir = options.dir ?? 'examples'
  const components: Record<string, Component> = {}

  for (const [file, mod] of Object.entries(modules)) {
    const component =
      typeof mod === 'function' ? (mod as Component) : mod.default

    if (component) components[normalizeKey(file, dir)] = component
  }

  return components
}

const defaultRegistry = shallowRef<Record<string, Component>>({})

/**
 * 注册全站示例组件表，通常在主题入口调用一次：
 *
 * ```ts
 * import { configureDemo } from '@vitepress-extension/demo/runtime'
 *
 * configureDemo(import.meta.glob('../../examples/**\/*.vue', { eager: true }))
 * ```
 */
export function configureDemo(
  modules: Record<string, DemoModule>,
  options: DemoRegistryOptions = {}
): void {
  defaultRegistry.value = buildRegistry(modules, options)
}

/** 读取当前注册表（调试或自定义组件时使用）。 */
export function getDemoRegistry(): Record<string, Component> {
  return defaultRegistry.value
}

/**
 * 创建带独立注册表的 `Demo` 组件，用于多示例目录或隔离场景。
 * 包内无法 glob 宿主目录，模块表仍由站点提供。
 */
export function createDemo(
  modules: Record<string, DemoModule>,
  options: DemoRegistryOptions = {}
) {
  const registry = buildRegistry(modules, options)

  return defineComponent({
    name: 'DemoFromRegistry',
    props: {
      path: { type: String, required: true },
      rawSource: { type: String, default: '' },
      description: { type: String, default: '' }
    },
    setup(props, { slots }) {
      return () =>
        h(
          Demo,
          {
            path: props.path,
            rawSource: props.rawSource,
            description: props.description,
            components: registry
          },
          slots
        )
    }
  })
}

function CopyIcon(): VNodeChild {
  return h(
    'svg',
    {
      width: 16,
      height: 16,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8
    },
    [
      h('rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }),
      h('path', { d: 'M5 15V6a2 2 0 0 1 2-2h9' })
    ]
  )
}

function CheckIcon(): VNodeChild {
  return h(
    'svg',
    {
      width: 16,
      height: 16,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8
    },
    [h('path', { d: 'm5 12 4 4L19 6' })]
  )
}

function CodeIcon(): VNodeChild {
  return h(
    'svg',
    {
      width: 16,
      height: 16,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8
    },
    [h('path', { d: 'm8 8-4 4 4 4M16 8l4 4-4 4' })]
  )
}

function ChevronUpIcon(): VNodeChild {
  return h(
    'svg',
    {
      width: 16,
      height: 16,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.8
    },
    [h('path', { d: 'm6 15 6-6 6 6' })]
  )
}

/**
 * `:::demo` 对应的 Vue 组件：渲染示例、描述、工具栏与可折叠源码。
 * 需要先注册（`app.component('Demo', Demo)` 或 `app.use(createDemoPlugin())`）。
 */
export const Demo = defineComponent({
  name: 'Demo',
  props: {
    path: { type: String, required: true },
    rawSource: { type: String, default: '' },
    description: { type: String, default: '' },
    components: {
      type: Object as PropType<Record<string, Component>>,
      default: undefined
    }
  },
  setup(props, { slots }) {
    const sourceVisible = ref(false)
    const copied = ref(false)

    const registry = computed(
      () => props.components ?? defaultRegistry.value
    )
    const example = computed(() => registry.value[props.path])
    const descriptionHtml = computed(() => safeDecode(props.description))

    let copiedTimer: ReturnType<typeof setTimeout> | undefined

    const copyCode = async () => {
      const source = safeDecode(props.rawSource)
      if (!source) return

      try {
        await navigator.clipboard.writeText(source)
        copied.value = true
        clearTimeout(copiedTimer)
        copiedTimer = setTimeout(() => {
          copied.value = false
        }, 1500)
      } catch {
        /* 剪贴板不可用时静默失败 */
      }
    }

    return () => {
      const showcase = example.value
        ? [h(example.value)]
        : [h('p', `未找到示例组件：${props.path}`)]

      return h(Fragment, null, [
        descriptionHtml.value
          ? h('div', {
              class: 'demo-block__desc',
              innerHTML: descriptionHtml.value
            })
          : null,
        h('div', { class: 'demo-block' }, [
          h('div', { class: 'demo-block__showcase' }, showcase),
          h('div', { class: 'demo-block__toolbar' }, [
            h(
              'button',
              {
                type: 'button',
                class: 'demo-block__action',
                title: copied.value ? '已复制' : '复制代码',
                'aria-label': copied.value ? '已复制' : '复制代码',
                onClick: copyCode
              },
              [copied.value ? CheckIcon() : CopyIcon()]
            ),
            h(
              'button',
              {
                type: 'button',
                class: 'demo-block__action',
                title: sourceVisible.value ? '隐藏源码' : '查看源码',
                'aria-label': sourceVisible.value ? '隐藏源码' : '查看源码',
                'aria-expanded': String(sourceVisible.value),
                onClick: () => {
                  sourceVisible.value = !sourceVisible.value
                }
              },
              [CodeIcon()]
            )
          ]),
          h(
            'div',
            {
              class: 'demo-block__source',
              hidden: !sourceVisible.value
            },
            slots.default?.()
          ),
          h(
            'button',
            {
              type: 'button',
              class: 'demo-block__collapse',
              hidden: !sourceVisible.value,
              onClick: () => {
                sourceVisible.value = false
              }
            },
            [ChevronUpIcon(), '收起代码']
          )
        ])
      ])
    }
  }
})

export interface DemoRegistrationOptions {
  /** 注册的组件名，必须与 `demoPlugin` 的 `componentName` 一致；默认 `Demo`。 */
  componentName?: string
}

/** 便捷 Vue 插件：`app.use(createDemoPlugin())`。 */
export function createDemoPlugin(options: DemoRegistrationOptions = {}): Plugin {
  return {
    install(app) {
      app.component(options.componentName ?? 'Demo', Demo)
    }
  }
}
