import { test } from "node:test";
import assert from "node:assert/strict";
import { criarHandler } from "../src/http/handler";
import { BolsaService } from "../src/services/BolsaService";
import { DoadorService } from "../src/services/DoadorService";
import { hojeSaoPaulo } from "../src/utils/date";
import { BolsaRepoMemoria, DoadorRepoMemoria } from "./helpers";

function montar() {
  const d = new DoadorRepoMemoria();
  const handler = criarHandler({
    origensPermitidas: ["http://front.test"],
    doadorService: new DoadorService(d),
    bolsaService: new BolsaService(new BolsaRepoMemoria(), d),
  });
  const base = "https://api.test";
  const chamar = (caminho: string, metodo = "GET", corpo?: unknown, headers: Record<string, string> = {}) =>
    handler(new Request(base + caminho, {
      method: metodo,
      headers: corpo === undefined ? headers : { "Content-Type": "application/json", ...headers },
      body: corpo === undefined ? undefined : typeof corpo === "string" ? corpo : JSON.stringify(corpo),
    }));
  return { chamar };
}

const doador = { nome: "Ana", cpf: "52998224725", tipo_sanguineo: "O-", contato: "a@x.com", aceite_lgpd: true };

test("CORS libera só a origem configurada", async () => {
  const { chamar } = montar();
  const ok = await chamar("/api/bolsas", "OPTIONS", undefined, { Origin: "http://front.test" });
  assert.equal(ok.status, 204);
  assert.equal(ok.headers.get("access-control-allow-origin"), "http://front.test");
  const outra = await chamar("/api/bolsas", "GET", undefined, { Origin: "http://outro.test" });
  assert.equal(outra.headers.get("access-control-allow-origin"), null);
});

test("erros saem em JSON: 400, 404 e 405", async () => {
  const { chamar } = montar();
  const ruim = await chamar("/api/doadores", "POST", "{quebrado");
  assert.equal(ruim.status, 400);
  assert.deepEqual(await ruim.json(), { erro: "JSON inválido." });
  assert.equal((await chamar("/api/nada")).status, 404);
  const metodo = await chamar("/api/doadores", "DELETE");
  assert.equal(metodo.status, 405);
  assert.equal(metodo.headers.get("allow"), "GET,POST");
});

test("RF01: cadastro exige o aceite de privacidade (cenário de exceção)", async () => {
  const { chamar } = montar();
  const sem = await chamar("/api/doadores", "POST", { ...doador, aceite_lgpd: false });
  assert.equal(sem.status, 400);
  assert.match((await sem.json() as any).erro, /autorização de dados pessoais/);
});

test("fluxo completo: doador → coleta → estoque → baixa (RF01, RF02, RF03, RF04)", async () => {
  const { chamar } = montar();

  const criado = await chamar("/api/doadores", "POST", doador);
  assert.equal(criado.status, 201);
  const { doador: d } = await criado.json() as any;

  const lista = await (await chamar("/api/doadores")).json() as any[];
  assert.equal(lista.length, 1);
  assert.equal(lista[0].cpf, "***.982.***-**"); // CPF mascarado

  const coleta = await chamar("/api/bolsas", "POST", { doador_id: d.id, volume_ml: 450, data_doacao: hojeSaoPaulo() });
  assert.equal(coleta.status, 201);
  const bolsa = await coleta.json() as any;
  assert.equal(bolsa.tipo, "O-");
  assert.equal(bolsa.status, "disponivel");

  assert.equal(((await (await chamar("/api/bolsas")).json()) as any[]).length, 1);

  const baixa = await chamar(`/api/bolsas/${bolsa.id}/baixar`, "PATCH", { motivo: "UTILIZACAO_CIRURGICA" });
  assert.equal(baixa.status, 200);
  const baixada = await baixa.json() as any;
  assert.equal(baixada.status, "utilizada");
  assert.equal(baixada.motivo_baixa, "UTILIZACAO_CIRURGICA");

  const dupla = await chamar(`/api/bolsas/${bolsa.id}/baixar`, "PATCH", { motivo: "DESCARTE_TECNICO" });
  assert.equal(dupla.status, 409);

  assert.equal((await chamar(`/api/bolsas/${bolsa.id}/baixar`, "PATCH", { motivo: "XYZ" })).status, 400);
  assert.equal((await chamar("/api/bolsas/999/baixar", "PATCH", { motivo: "DESCARTE_TECNICO" })).status, 404);
});
