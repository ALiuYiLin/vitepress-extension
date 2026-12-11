import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './custom.css'

const theme: Theme = {
  extends: DefaultTheme

  // 在这里注册自定义组件、指令或全局能力，例如：
  // enhanceApp({ app }) {
  //   app.component('DemoBlock', DemoBlock)
  // }
}

export default theme
