import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Dev only: serves /api/* from the api/ folder so `npm run dev` behaves like Vercel.
// (In production, Vercel runs the api/ folder itself — this plugin isn't used.)
function devApi(): Plugin {
  return {
    name: "dev-api",
    configureServer(server) {
      Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), "")); // reads .env
      server.middlewares.use(async (req, res, next) => {
        const m = req.url?.match(/^\/api\/([\w-]+)/);
        if (!m) return next();
        try {
          const mod = await server.ssrLoadModule(`/api/${m[1]}.ts`);
          let raw = "";
          for await (const chunk of req) raw += chunk;
          const r = res as any;
          r.status = (code: number) => { res.statusCode = code; return r; };
          r.json = (data: unknown) => { res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify(data)); };
          (req as any).body = raw ? JSON.parse(raw) : {};
          await mod.default(req, r);
        } catch (e) {
          console.error(e);
          res.statusCode = 500;
          res.end("API error");
        }
      });
    },
  };
}

export default defineConfig({ plugins: [react(), devApi()] });