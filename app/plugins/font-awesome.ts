import { config, library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faHouse, faWallet, faCog, faBoxOpen, faTriangleExclamation, faQrcode } from '@fortawesome/free-solid-svg-icons'

config.autoAddCss = false

library.add(faHouse, faWallet, faCog, faBoxOpen, faTriangleExclamation, faQrcode)

export default defineNuxtPlugin({
  name: 'font-awesome',
  setup(nuxtApp) {
    nuxtApp.vueApp.component('FontAwesomeIcon', FontAwesomeIcon as never)
  },
})
