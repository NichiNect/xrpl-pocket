import { config, library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faHouse, faWallet, faCog, faBoxOpen, faTriangleExclamation, faQrcode, faCheckCircle, faLock, faPaperPlane, faCircleDown, faArrowsRotate, faPlus, faCoins, faImage, faClockRotateLeft, faGem, faFire, faHandshake, faCircle } from '@fortawesome/free-solid-svg-icons'

config.autoAddCss = false

library.add(faHouse, faWallet, faCog, faBoxOpen, faTriangleExclamation, faQrcode, faCheckCircle, faLock, faPaperPlane, faCircleDown, faArrowsRotate, faPlus, faCoins, faImage, faClockRotateLeft, faGem, faFire, faHandshake, faCircle)

export default defineNuxtPlugin({
  name: 'font-awesome',
  setup(nuxtApp) {
    nuxtApp.vueApp.component('FontAwesomeIcon', FontAwesomeIcon as never)
  },
})
