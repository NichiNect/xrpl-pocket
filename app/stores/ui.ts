import { defineStore } from 'pinia'

export interface UiState {
  sidebarOpen: boolean
  modalStack: string[]
}

export const useUiStore = defineStore('ui', {
  state: (): UiState => ({
    sidebarOpen: false,
    modalStack: [],
  }),
})
