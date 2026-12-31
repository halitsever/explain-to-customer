import DefaultTheme from "vitepress/theme";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/600.css";
import "./custom.css";
import Layout from "./Layout.vue";
import GifCommand from "./components/GifCommand.vue";
import TimelineEditor from "./components/TimelineEditor.vue";

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component("GifCommand", GifCommand);
    app.component("TimelineEditor", TimelineEditor);
  },
};
