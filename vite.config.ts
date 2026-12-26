import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import fs from "fs";
import { spawn } from "child_process";

function localRenderPlugin() {
  return {
    name: 'local-render',
    configureServer(server: any) {
      // Opt-in only: LOCAL_RENDER=1 npm run dev (never enable on a shared host).
      if (process.env.LOCAL_RENDER !== '1') return;
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (req.url !== '/api/render' || req.method !== 'POST') return next();
        const origin = String(req.headers.origin || '');
        if (origin && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
          res.statusCode = 403;
          return res.end(JSON.stringify({ error: 'Forbidden origin' }));
        }
        let body = '';
        req.on('data', (chunk: any) => {
          body += chunk.toString();
          if (body.length > 5_000_000) req.destroy();
        });
        req.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            if (!parsed || !Array.isArray(parsed.items)) throw new Error('Expected { items: [...] }');
            fs.writeFileSync(path.join(__dirname, 'batch_tokens.json'), JSON.stringify(parsed));
            if (process.platform === 'win32') {
              spawn('cmd.exe', ['/k', 'node', 'scripts/batch-render.js'], { cwd: __dirname, detached: true, stdio: 'ignore' }).unref();
            }
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, message: 'Render started' }));
          } catch (error: any) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: error.message }));
          }
        });
      });
    }
  }
}

export default defineConfig(({ mode }) => ({
  server: {
    host: "127.0.0.1",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger(), localRenderPlugin()].filter(Boolean),
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          supabase: ["@supabase/supabase-js"],
          charts: ["recharts"],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
