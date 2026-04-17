<template>
    <div class="login-page d-flex align-items-center justify-content-center min-vh-100">
        <!-- Fondo decorativo -->
        <div class="login-bg-shape login-bg-shape--1"></div>
        <div class="login-bg-shape login-bg-shape--2"></div>
        <div class="login-card card border-0 shadow-lg p-4 p-md-5">
            <!-- Logo / Marca -->
            <div class="text-center mb-4">
                <div class="login-logo-wrap mx-auto mb-3">
                    <fa icon="robot" class="login-logo-icon" />
                </div>
                <h4 class="fw-bold text-main mb-1">BotLegal</h4>
                <p class="text-muted small mb-0">Inicia sesión en tu cuenta</p>
            </div>
            <!-- Formulario -->
            <form @submit.prevent="handleLogin">
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Correo electrónico</label>
                    <div class="input-group login-input-group">
                        <span class="input-group-text login-input-icon">
                            <fa icon="envelope" />
                        </span>
                        <input
                            v-model="form.email"
                            type="email"
                            class="form-control login-input"
                            placeholder="tu@correo.com"
                            required
                        />
                    </div>
                </div>
                <div class="mb-3">
                    <label class="form-label fw-semibold small">Contraseña</label>
                    <div class="input-group login-input-group">
                        <span class="input-group-text login-input-icon">
                            <fa icon="lock" />
                        </span>
                        <input
                            v-model="form.password"
                            :type="showPassword ? 'text' : 'password'"
                            class="form-control login-input"
                            placeholder="••••••••"
                            required
                        />
                        <button
                            type="button"
                            class="input-group-text login-input-icon login-eye-btn"
                            @click="showPassword = !showPassword"
                            tabindex="-1"
                        >
                            <fa :icon="showPassword ? 'eye-slash' : 'eye'" />
                        </button>
                    </div>
                </div>
                <div class="d-flex align-items-center justify-content-between mb-4">
                    <div class="form-check mb-0">
                        <input
                            v-model="form.remember"
                            class="form-check-input login-check"
                            type="checkbox"
                            id="rememberMe"
                        />
                        <label class="form-check-label small text-muted" for="rememberMe">
                            Recordarme
                        </label>
                    </div>
                    <a href="#" class="login-link small fw-semibold">¿Olvidaste tu contraseña?</a>
                </div>
                <!-- Botón principal -->
                <button type="submit" class="btn login-btn-primary w-100 mb-3" :disabled="loading">
                    <span v-if="loading" class="spinner-border spinner-border-sm me-2" role="status"></span>
                    <fa v-else icon="arrow-right-to-bracket" class="me-2" />
                    Iniciar sesión
                </button>
            </form>
            <!-- Divisor -->
            <div class="login-divider d-flex align-items-center my-3">
                <span class="login-divider-line"></span>
                <span class="login-divider-text small text-muted mx-3">o continúa con</span>
                <span class="login-divider-line"></span>
            </div>
            <!-- Botón Google -->
            <button type="button" class="btn login-btn-google w-100" @click="handleGoogle">
                <fa :icon="['fab', 'google']" class="me-2 login-google-icon" />
                Continuar con Google
            </button>
            <!-- Registro -->
            <p class="text-center small text-muted mt-4 mb-0">
                ¿No tienes cuenta?
                <a href="#" class="login-link fw-semibold">Regístrate gratis</a>
            </p>
        </div>
    </div>
</template>

<script setup>
// imports
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/modules/auth/stores/auth';

// references
const router = useRouter();
const authStore = useAuthStore();
const { login } = authStore;

// data
const form = reactive({
    email: '',
    password: '',
    remember: false,
});
const showPassword = ref(false);
const loading = ref(false);

// functions
async function handleLogin() {
    loading.value = true;

    const response = await login(form);
    loading.value = false;
    if (response) {
        router.push({ name: 'chat' });
    }
}

async function handleGoogle() {
    // OAuth con Google
}
</script>
