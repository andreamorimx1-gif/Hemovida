/** Variáveis e segredos do Worker (wrangler.jsonc / .dev.vars / `wrangler secret put`). */
export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SECRET_KEY: string;
  /** Endereço(s) do front-end com CORS liberado, separados por vírgula. Opcional se o front é servido pelo próprio Worker. */
  FRONTEND_ORIGIN?: string;
  /** Arquivos estáticos do front-end (Workers Static Assets). */
  ASSETS: { fetch(req: Request): Promise<Response> };
}

export function lerEnv(env: Env) {
  const obrigatoria = (nome: "SUPABASE_URL" | "SUPABASE_SECRET_KEY"): string => {
    const valor = env[nome]?.trim();
    if (!valor) throw new Error(`Variável ${nome} não configurada no Worker.`);
    return valor;
  };
  return {
    supabaseUrl: obrigatoria("SUPABASE_URL"),
    supabaseKey: obrigatoria("SUPABASE_SECRET_KEY"),
    origensPermitidas: (env.FRONTEND_ORIGIN ?? "")
      .split(",")
      .map((o) => o.trim().replace(/\/$/, ""))
      .filter(Boolean),
  };
}
