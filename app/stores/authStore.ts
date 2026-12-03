import  { defineStore } from 'pinia'
import type { AuthUser } from '~/types/auth'





interface AuthStore {
      user: AuthUser | null
      isAuthenticated: boolean
      loading : boolean
}

export const useAuthStore = defineStore('auth', {
    state: (): AuthStore => ({
        user: null,
        isAuthenticated: false,
        loading: false
      }),

      getters : {
            currentRole : (state) => state.user?.role ?? null,

            currentDuty: (state) => state.user?.duty ?? null,
      },

      actions :{
            setUser (user:AuthUser){
                  this.user = user
                  this.isAuthenticated = true
            
            },

            clearAuth(){
                  this.user = null
                  this.isAuthenticated = false
            },
      },
    })

