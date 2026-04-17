<template>
    <nav class="navbar navbar-expand-lg navbar-dark bg-main">
        <div class="container-fluid">
            <a class="navbar-brand" style="margin-left: 95px;" href="#">
                BotLega
            </a>
            <button
                class="navbar-toggler"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#mainNavbar"
                aria-controls="mainNavbar"
                aria-expanded="false"
                aria-label="Toggle navigation"
            >
                <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="mainNavbar">
                <ul class="navbar-nav mx-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <RouterLink class="nav-link" active-class="active" to="/chat">
                            <i class="bi bi-house me-1"></i>Obtener premium
                        </RouterLink>
                    </li>
                </ul>
                <div class="d-flex align-items-center gap-3">
                    <template v-if="user">
                        <el-dropdown>
                            <span class="el-dropdown-link">
                                <div class="user-avatar">
                                    <fa icon="user" />
                                </div>
                            </span>
                            <template #dropdown>
                                <el-dropdown-menu>
                                    <el-dropdown-item @click="goLogout">
                                        <fa icon="right-from-bracket" class="user-menu-item-icon me-2" />
                                        Cerrar sesión
                                    </el-dropdown-item>
                                </el-dropdown-menu>
                            </template>
                        </el-dropdown>
                    </template>
                    <template v-else>
                        <button type="button" class="btn btn-sm btn-light" @click="goLogin">Iniciar sesión</button>
                    </template>
                </div>
            </div>
        </div>
    </nav>
    <div class="mx-3 my-2">
        <RouterView />
    </div>
</template>

<script setup>
// imports
import { useRouter, RouterView, RouterLink } from 'vue-router';
import { useAuthStore } from '../modules/auth/stores/auth';
import { storeToRefs } from 'pinia';

// references
const router = useRouter();
const authStore = useAuthStore();
const { user } = storeToRefs(authStore);
const { logout } = authStore;

// functions
function goLogin() {
    router.push({ name: 'login'});
}

function goLogout() {
    logout();
}
</script>
