<template>
    <div class="chat-layout">
        <!-- ─── Sidebar: historial de conversaciones ─── -->
        <aside class="chat-sidebar">
            <div class="sidebar-header">
                <button type="button" class="btn btn-secondary w-100" @click="newConversation">
                    <fa icon="plus" class="me-2" />Nueva conversación
                </button>
            </div>
            <div class="sidebar-search">
                <div class="input-group input-group-sm">
                    <span class="input-group-text bg-transparent border-end-0">
                        <fa icon="magnifying-glass" class="text-gray-600" />
                    </span>
                    <input
                        v-model="searchQuery"
                        type="text"
                        class="form-control border-start-0 ps-2"
                        placeholder="Buscar conversación..."
                    />
                </div>
            </div>
            <div class="sidebar-list">
                <p class="sidebar-section-label">Hoy</p>
                <button
                    v-for="conv in filteredConversations"
                    :key="conv.id"
                    class="conv-item"
                    :class="{ active: activeConversation?.id === conv.id }"
                    @click="selectConversation(conv)"
                >
                    <fa icon="message" class="conv-icon" />
                    <span class="conv-title">{{ conv.title }}</span>
                    <button class="conv-delete" @click.stop="deleteConversation(conv.id)">
                        <fa icon="trash" />
                    </button>
                </button>
                <div v-if="filteredConversations.length === 0" class="sidebar-empty">
                    <fa icon="magnifying-glass" class="mb-2 opacity-50" />
                    <p class="mb-0">Sin resultados</p>
                </div>
            </div>
            <!-- ─── Footer: usuario ─── -->
            <div class="sidebar-footer" ref="userMenuRef">
                <!-- Popup que aparece hacia arriba -->
                <transition name="user-menu">
                    <div v-if="userMenuOpen" class="user-menu-popup">
                        <button class="user-menu-item">
                            <fa icon="user-circle" class="user-menu-item-icon" />
                            Mi perfil
                        </button>
                        <button class="user-menu-item">
                            <fa icon="star" class="user-menu-item-icon" />
                            Obtener premium
                        </button>
                        <button class="user-menu-item">
                            <fa icon="pen-fancy" class="user-menu-item-icon" />
                            Personalización
                        </button>
                        <button class="user-menu-item">
                            <fa icon="gear" class="user-menu-item-icon" />
                            Configuración
                        </button>
                        <button class="user-menu-item">
                            <fa icon="circle-question" class="user-menu-item-icon" />
                            Ayuda
                        </button>
                        <div class="user-menu-divider"></div>
                        <button class="user-menu-item user-menu-item--danger" @click="handleLogout">
                            <fa icon="right-from-bracket" class="user-menu-item-icon" />
                            Cerrar sesión
                        </button>
                    </div>
                </transition>
                <!-- Trigger -->
                <button class="user-menu-trigger" @click="userMenuOpen = !userMenuOpen">
                    <div class="user-avatar">
                        <fa icon="user" />
                    </div>
                    <div class="user-info">
                        <span class="user-name">{{ authStore.user?.name ?? 'Usuario' }}</span>
                        <span class="user-email">Plan gratuito</span>
                    </div>
                    <fa :icon="userMenuOpen ? 'chevron-down' : 'chevron-up'" class="user-chevron" />
                </button>
            </div>
        </aside>
        <!-- ─── Panel principal del chat ─── -->
        <main class="chat-main">
            <!-- Estado vacío -->
            <div v-if="!activeConversation" class="chat-empty">
                <h1 class="text-dark">Bienvenido a <span class="text-main">BotLega</span></h1>
                <h4 class="mt-3 text-dark">¿En qué puedo ayudarte hoy?</h4>
                <div class="suggestion-grid">
                    <button
                        v-for="s in suggestions"
                        :key="s"
                        class="suggestion-card"
                        @click="startWithSuggestion(s)"
                    >{{ s }}</button>
                </div>
            </div>
            <!-- Mensajes -->
            <template v-else>
                <div class="chat-messages" ref="messagesContainer">
                    <div
                        v-for="msg in activeConversation.messages"
                        :key="msg.id"
                        class="message-row"
                        :class="msg.role"
                    >
                        <div class="message-avatar">
                            <fa v-if="msg.role === 'assistant'" icon="robot" />
                            <fa v-else icon="user" />
                        </div>
                        <div class="message-bubble">
                            <p class="message-text">{{ msg.content }}</p>
                            <span class="message-time">{{ msg.time }}</span>
                        </div>
                    </div>
                    <!-- Indicador de escritura -->
                    <div v-if="loadingResponse" class="message-row assistant">
                        <div class="message-avatar">
                            <fa icon="robot" />
                        </div>
                        <div class="message-bubble typing-bubble">
                            <span class="dot" /><span class="dot" /><span class="dot" />
                        </div>
                    </div>
                </div>
                <!-- Input -->
                <div class="chat-input-area">
                    <div class="chat-input-box">
                        <textarea
                            v-model="inputMessage"
                            class="chat-textarea"
                            placeholder="Escribe un mensaje..."
                            rows="1"
                            @keydown.enter.exact.prevent="sendMessage"
                            @input="autoResize"
                            ref="textareaRef"
                        />
                        <div class="chat-input-actions">
                            <small class="text-muted">Enter para enviar · Shift+Enter para nueva línea</small>
                            <button
                                class="btn-send bg-main"
                                :disabled="!inputMessage.trim() || loadingResponse"
                                @click="sendMessage"
                            >
                                <fa icon="paper-plane" />
                            </button>
                        </div>
                    </div>
                </div>
            </template>
        </main>
    </div>
</template>

<script setup>
// imports
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/modules/auth/stores/auth';
import { request } from '@/helpers/http';
import { getConversations, postGenerateResponse } from '../services/chatService';

// stores / router
const router = useRouter();
const authStore = useAuthStore();

// user menu
const userMenuOpen = ref(false);
const userMenuRef = ref(null);

function onClickOutside(e) {
    if (userMenuRef.value && !userMenuRef.value.contains(e.target)) {
        userMenuOpen.value = false;
    }
}

async function handleLogout() {
    await authStore.logout();
    router.push({ name: 'login' });
}

// data
const loadingConversations = ref(false);
const loadingResponse = ref(false);
const conversations = ref([]);

const searchQuery = ref('')
const inputMessage = ref('')
const messagesContainer = ref(null)
const textareaRef = ref(null)
const activeConversation = ref(null)

const suggestions = [
    '¿Puedo apelar un comparendo de tránsito?',
    '¿Cuáles son los requisitos para renovar mi licencia de conducción?',
    '¿Cuántos días tengo para pagar un comparendo con descuento?',
    '¿Cuánto cuesta el comparendo por exceso de velocidad?',
]

const filteredConversations = computed(() =>
    conversations.value.filter(c =>
        c.title.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
)

// lifecycle
onMounted(() => {
    onGetConversations();
    document.addEventListener('click', onClickOutside);
});

onBeforeUnmount(() => {
    document.removeEventListener('click', onClickOutside);
});

// functions
async function onGetConversations() {
    loadingConversations.value = true;
    const { data } = await request(() => getConversations());
    if (data) {
        conversations.value = data;
    }
    loadingConversations.value = false;
}

async function sendMessage() {
    const text = inputMessage.value.trim();
    if (!text || loadingResponse.value) return;

    loadingResponse.value = true;

    activeConversation.value.messages.push({
        id: Date.now(),
        role: 'user',
        content: text,
        time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
    })

    if (activeConversation.value.messages.length === 1) {
        activeConversation.value.title = text.slice(0, 40);
    }

    inputMessage.value = '';
    resetTextarea();
    await scrollToBottom();

    const payload = {
        conversationId: activeConversation.value.id,
        message: text,
    }
    const { data } = await request(() => postGenerateResponse(payload), { notify: false });
    loadingResponse.value = false;
    if (data) {
        activeConversation.value.messages.push(data);
        await scrollToBottom();
    }
}

function selectConversation(conv) {
    activeConversation.value = conv;
    scrollToBottom();
}

function startWithSuggestion(text) {
    newConversation();
    inputMessage.value = text;
}

function newConversation() {
    const conv = {
        id: Date.now(),
        title: 'Nueva conversación',
        messages: [],
    }
    conversations.value.unshift(conv);
    activeConversation.value = conv;
}

function deleteConversation(id) {
    conversations.value = conversations.value.filter(c => c.id !== id);
    if (activeConversation.value?.id === id) activeConversation.value = null;
}

async function scrollToBottom() {
    await nextTick()
    if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
}

function autoResize(e) {
    const el = e.target;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
}

function resetTextarea() {
    if (textareaRef.value) {
        textareaRef.value.style.height = 'auto';
    }
}
</script>
