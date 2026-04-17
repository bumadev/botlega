import { ref } from 'vue';
import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', () => {
    const user = ref(null);

    // functions
    async function login(payload) {
        user.value = {
            id: 1,
            name: "Predeterminado",
            email: payload.email,
            token: "fake-jwt"
        }

        return true;
    }

    async function logout() {
        user.value = null;
        return true;
    }
    
    return {
        user,
        login,
        logout,
    };
});