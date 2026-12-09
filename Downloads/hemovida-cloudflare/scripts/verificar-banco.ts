/**
 * Verifica a conexão com o Supabase e o comportamento do banco.
 *   npm run verificar-banco              -> somente leitura
 *   npm run verificar-banco -- --escrita -> também cria dados de teste e remove em seguida
 */
import { createClient } from "@supabase/supabase-js";
import { BolsaRepository } from "../src/repositories/BolsaRepository";
import { DoadorRepository } from "../src/repositories/DoadorRepository";
import { BolsaService } from "../src/services/BolsaService";
import { DoadorService } from "../src/services/DoadorService";
import { hojeSaoPaulo, somarDias } from "../src/utils/date";

const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseKey = process.env.SUPABASE_SECRET_KEY?.trim();
if (!supabaseUrl || !supabaseKey) {
  console.error("Defina SUPABASE_URL e SUPABASE_SECRET_KEY no arquivo .dev.vars.");
  process.exit(1);
}
const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function testarConexaoBanco(): Promise<void> {
  const { error, status } = await supabase.from("doadores").select("id", { count: "exact" }).limit(1);
  if (error) throw new Error(`Falha ao conectar com o Supabase: [HTTP ${status}] ${error.code} - ${error.message}`);
}

const TABELAS = ["doadores", "bolsas_sangue"];
let falhas = 0;
const registrar = (ok: boolean, nome: string, detalhe = "") => {
  if (!ok) falhas++;
  console.log(`${ok ? "OK   " : "FALHA"}  ${nome}${detalhe ? "  -> " + detalhe : ""}`);
};

function cpfAleatorio(): string {
  const n = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10));
  if (n.every((d) => d === n[0])) n[0] = (n[0] + 1) % 10;
  for (const t of [9, 10]) {
    const soma = n.reduce((s, d, i) => s + d * (t + 1 - i), 0);
    const r = (soma * 10) % 11;
    n.push(r === 10 ? 0 : r);
  }
  return n.join("");
}

const erro = async (p: Promise<unknown>) => p.then(() => null, (e) => e);

async function lerTabelas() {
  for (const t of TABELAS) {
    const { count, error } = await supabase.from(t).select("id", { count: "exact", head: true });
    registrar(!error, `leitura de ${t}`, error ? `${error.code} ${error.message}` : `${count} registros`);
    if (!error && count === 0 && t === "doadores") {
      console.log("      aviso: 0 doadores. Se o banco tem dados, a chave pode ser a pública (RLS bloqueia). Use a chave secreta.");
    }
  }
}

async function testarEscrita() {
  const doadores = new DoadorRepository(supabase);
  const bolsas = new BolsaRepository(supabase);
  const ds = new DoadorService(doadores);
  const bs = new BolsaService(bolsas, doadores);
  const hoje = hojeSaoPaulo();
  let doadorId: number | undefined;

  try {
    const doador = await ds.cadastrar({
      nome: "TESTE AUTOMATICO", cpf: cpfAleatorio(), tipo_sanguineo: "O-", contato: "teste@exemplo.com", aceite_lgpd: true,
    });
    doadorId = doador.id;
    registrar(true, "cadastro de doador pela API", `id ${doador.id}`);

    const bolsa = await bs.registrarColeta({ doador_id: doador.id, volume_ml: 450, data_doacao: hoje });
    registrar(bolsa.status === "disponivel" && bolsa.tipo === "O-" && bolsa.data_validade === somarDias(hoje, 35),
      "coleta de 450 mL (tipo do doador, validade +35 dias)");

    const e451 = await erro(bs.registrarColeta({ doador_id: doador.id, volume_ml: 451, data_doacao: hoje }));
    registrar(e451?.status === 400, "API rejeita 451 mL");

    const direto = await supabase.from("bolsas_sangue").insert({
      doador_id: doador.id, tipo: "O-", volume_ml: 451, data_doacao: hoje, data_validade: somarDias(hoje, 35),
    });
    registrar(direto.error?.code === "23514", "banco rejeita 451 mL (constraint)", direto.error?.code ?? "aceitou!");

    const baixada = await bs.baixar(String(bolsa.id), { motivo: "UTILIZACAO_CIRURGICA" });
    registrar(baixada.status === "utilizada" && !!baixada.motivo_baixa, "baixa cirúrgica");
    const dupla = await erro(bs.baixar(String(bolsa.id), { motivo: "DESCARTE_TECNICO" }));
    registrar(dupla?.status === 409, "baixa dupla é bloqueada");

    const antiga = await supabase.from("bolsas_sangue").insert({
      doador_id: doador.id, tipo: "O-", volume_ml: 400, data_doacao: somarDias(hoje, -40), data_validade: somarDias(hoje, -5),
    }).select().single();
    registrar(antiga.data?.status === "descartada", "gatilho descarta bolsa com mais de 35 dias", antiga.error?.message ?? antiga.data?.status);

    const dup = await erro(ds.cadastrar({
      nome: "X", cpf: doador.cpf, tipo_sanguineo: "A+", contato: "x", aceite_lgpd: true,
    }));
    registrar(dup?.status === 409, "CPF duplicado é bloqueado");
  } finally {
    if (doadorId !== undefined) {
      const b = await supabase.from("bolsas_sangue").delete().eq("doador_id", doadorId);
      const d = await supabase.from("doadores").delete().eq("id", doadorId);
      registrar(!b.error && !d.error, "limpeza dos dados de teste", b.error?.message ?? d.error?.message ?? "");
    }
  }
}

async function main() {
  console.log(`Projeto: ${new URL(supabaseUrl!).host}`);
  try {
    await testarConexaoBanco();
    registrar(true, "conexão com o Supabase");
  } catch (e) {
    registrar(false, "conexão com o Supabase", (e as Error).message);
    process.exit(1);
  }
  await lerTabelas();
  if (process.argv.includes("--escrita")) await testarEscrita();
  else console.log("\n(testes de escrita ignorados; use -- --escrita para executá-los)");
  console.log(falhas ? `\n${falhas} falha(s).` : "\nTudo certo.");
  process.exit(falhas ? 1 : 0);
}
main();
