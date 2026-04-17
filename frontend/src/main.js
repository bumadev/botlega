import { createApp } from 'vue'
import { createPinia } from "pinia";
import App from './App.vue'
import router from "./router";
import ElementPlus from "element-plus";
import axios from './plugins/axios';

import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'

library.add(fas, far, fab)

import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import './assets/scss/custom.scss'
import './style.css'
import './assets/css/chat.css'
import './assets/css/login.css'

const app = createApp(App);

app.component('fa', FontAwesomeIcon)

app.use(createPinia());
app.use(router);
app.use(axios);
app.use(ElementPlus);

app.mount("#app");
