import { config } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'

config.autoAddCss = false

export default defineNuxtPlugin({
  name: 'font-awesome',
  setup(nuxtApp) {
    nuxtApp.vueApp.component('FontAwesomeIcon', FontAwesomeIcon as never)
  },
})
