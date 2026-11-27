import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** Where `go run ./cmd/halir` listens while developing; the dev server forwards `/api` there, so the page and the API share an origin as they do in the binary (the session cookie is SameSite=Strict). */
const API_TARGET = process.env['API_TARGET'] ?? 'http://127.0.0.1:8080';

export default defineConfig({
    server: {
        port: 3000,
        // localhost, not 127.0.0.1: WebAuthn accepts `localhost` as a secure origin without HTTPS.
        host: 'localhost',
        proxy: { '/api': API_TARGET, '/healthz': API_TARGET },
    },
    resolve: { tsconfigPaths: true },
    plugins: [
        // SPA mode: the build is a static shell plus assets, which the Go binary embeds and serves; no Node server runs.
        tanstackStart({ spa: { enabled: true } }),
        viteReact(),
        tailwindcss(),
    ],
});
