import { createStore } from 'vuex'

const cachedUser = (() => {
  try {
    const s = sessionStorage.getItem('user')
    return s ? JSON.parse(s) : null
  } catch (e) {
    return null
  }
})()

export default createStore({
  state: {
    user: cachedUser || { mobile: '', id: null, token: '' }
  },
  getters: {
    mobile: (state) => state.user.mobile,
    userId: (state) => state.user.id,
    token: (state) => state.user.token
  },
  mutations: {
    setUser(state, payload) {
      state.user.mobile = payload.mobile || ''
      state.user.id = payload.id != null ? String(payload.id) : null
      state.user.token = payload.token || ''
      try { sessionStorage.setItem('user', JSON.stringify(state.user)) } catch (e) { console.log(e && e.message) }
    },
    clearUser(state) {
      state.user.mobile = ''
      state.user.id = null
      state.user.token = ''
      try { sessionStorage.removeItem('user') } catch (e) { console.log(e && e.message) }
    }
  },
  actions: {
    setUser({ commit }, payload) {
      commit('setUser', payload)
    },
    logout({ commit }) {
      commit('clearUser')
    }
  },
  modules: {
  }
})
