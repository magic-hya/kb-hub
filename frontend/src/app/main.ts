import { createApp } from "vue";
import App from "./App.vue";
import { createAppProviders } from "./providers";
import "@/assets/styles/tailwind.css";
import "@/assets/styles/legacy-mrml.css";
import "@/assets/styles/base.css";

const app = createApp(App);
const { pinia, router } = createAppProviders();

app.use(pinia);
app.use(router);
app.mount("#app");
