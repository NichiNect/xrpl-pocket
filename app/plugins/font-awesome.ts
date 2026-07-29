import { config, library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { faHouse, faWallet, faCog, faBoxOpen, faTriangleExclamation, faQrcode, faCheckCircle, faLock, faPaperPlane, faCircleDown, faArrowsRotate, faPlus, faCoins, faImage, faClockRotateLeft, faGem, faFire, faHandshake, faCircle, faArrowRight, faCheck, faXmark, faPencil, faTrashCan, faSun, faMoon, faLink, faCopy, faArrowUpRightFromSquare, faFilter, faSearch, faMinus, faEllipsisVertical, faRotate, faEye, faEyeSlash, faCircleHalfStroke } from '@fortawesome/free-solid-svg-icons'

config.autoAddCss = false

library.add(faHouse, faWallet, faCog, faBoxOpen, faTriangleExclamation, faQrcode, faCheckCircle, faLock, faPaperPlane, faCircleDown, faArrowsRotate, faPlus, faCoins, faImage, faClockRotateLeft, faGem, faFire, faHandshake, faCircle, faArrowRight, faCheck, faXmark, faPencil, faTrashCan, faSun, faMoon, faLink, faCopy, faArrowUpRightFromSquare, faFilter, faSearch, faMinus, faEllipsisVertical, faRotate, faEye, faEyeSlash, faCircleHalfStroke)

export default defineNuxtPlugin({
  name: 'font-awesome',
  setup(nuxtApp) {
    nuxtApp.vueApp.component('FontAwesomeIcon', FontAwesomeIcon as never)
  },
})
