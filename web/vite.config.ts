import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// مسارات قصيرة مثل /bot تحتاج أصلاً مطلقاً حتى لا تُطلب الأصول من /bot/assets.
export default defineConfig({ base: "/", plugins: [react()] });
