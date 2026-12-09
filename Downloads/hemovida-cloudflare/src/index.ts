import { createClient } from "@supabase/supabase-js";
import { lerEnv, type Env } from "./env";
import { criarHandler } from "./http/handler";
import { BolsaRepository } from "./repositories/BolsaRepository";
import { DoadorRepository } from "./repositories/DoadorRepository";
import { BolsaService } from "./services/BolsaService";
import { DoadorService } from "./services/DoadorService";

/** Ponto único onde as dependências são montadas (uma vez por isolate do Worker). */
let api: ((req: Request) => Promise<Response>) | undefined;

function obterApi(env: Env) {
  if (!api) {
    const cfg = lerEnv(env);
    const supabase = createClient(cfg.supabaseUrl, cfg.supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const doadores = new DoadorRepository(supabase);
    api = criarHandler({
      origensPermitidas: cfg.origensPermitidas,
      doadorService: new DoadorService(doadores),
      bolsaService: new BolsaService(new BolsaRepository(supabase), doadores),
    });
  }
  return api;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(req.url);
    if (pathname.startsWith("/api/")) {
      try {
        return await obterApi(env)(req);
      } catch (e) {
        console.error(e); // configuração ausente, por exemplo
        return Response.json({ erro: "API indisponível: verifique a configuração." }, { status: 500 });
      }
    }
    return env.ASSETS.fetch(req); // front-end estático
  },
};
