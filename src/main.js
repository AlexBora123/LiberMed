import Alpine from 'alpinejs'
import { storage } from './storage.js'

window.Alpine = Alpine
Alpine.magic('storage', () => storage)
Alpine.start()