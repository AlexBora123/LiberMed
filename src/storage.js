const memory = {}

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key)
      return raw === null ? fallback : JSON.parse(raw)
    } catch (e) {
      return key in memory ? memory[key] : fallback
    }
  },

  set(key, value) {
    memory[key] = value
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (e) {}
  },

  remove(key) {
    delete memory[key]
    try {
      localStorage.removeItem(key)
    } catch (e) {}
  },
}