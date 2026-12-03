import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import "dotenv/config";

function carregarCredenciais() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SECRET_KEY?.trim();

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Variáveis NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SECRET_KEY são obrigatórias no .env."
    );
  }

  return { supabaseUrl, supabaseKey };
}

const { supabaseUrl, supabaseKey } = carregarCredenciais();

// Usa a chave secreta: este arquivo só pode ser usado no back-end
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export async function testarConexaoBanco(): Promise<number> {
  const { error, status, count } = await supabase
    .from("doadores")
    .select("id", { count: "exact" })
    .limit(1);

  if (error) {
    throw new Error(
      `Falha ao conectar com o Supabase: [HTTP ${status}] ${error.code} - ${error.message}`
    );
  }

  return count ?? 0;
}