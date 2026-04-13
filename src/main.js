import { createApp } from "vue";
import App from "@src/App.vue";
import { createI18n, provideI18n } from "@src/i18n/index.js";
import "@src/styles/tokens.css";
import "@src/styles/base.css";
import "@src/styles/utilities.css";

const app = createApp(App);
provideI18n(app, createI18n());
app.mount("#app");
