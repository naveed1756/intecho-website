import { defineConfig } from 'vite'

// GitHub Pages serves the site from /intecho-website/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/intecho-website/' : '/',
})
