import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  // CI sets BASE_PATH to "/<repo-name>/"; the default matches the current repo.
  base: process.env.BASE_PATH ?? "/DentalCare/",
  plugins: [react(), tailwindcss()],
});
