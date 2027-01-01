import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// مسارات قصيرة مثل /bot و/manga/download تحتاج أصلاً مطلقاً حتى لا تُطلب الأصول من مجلد المسار.
export default defineConfig({ base: "/", plugins: [react()] });
