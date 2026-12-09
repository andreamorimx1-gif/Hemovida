import { test } from "node:test";
import assert from "node:assert/strict";
import { AppError } from "../src/errors/AppError";
import { BolsaService } from "../src/services/BolsaService";
import { DoadorService } from "../src/services/DoadorService";
import { hojeSaoPaulo, somarDias } from "../src/utils/date";
import { BolsaRepoMemoria, DoadorRepoMemoria } from "./helpers";

const valido = { nome: " Ana ", cpf: "529.982.247-25", tipo_sanguineo: "a+", contato: "a@x.com", aceite_lgpd: true };

function montar() {
  const doadores = new DoadorRepoMemoria();
  const bolsas = new BolsaRepoMemoria();
  return { doadores, bolsas, ds: new DoadorService(doadores), bs: new BolsaService(bolsas, doadores) };
}
const status = async (p: Promise<unknown>) => p.then(() => 0, (e: AppError) => e.status);

test("cadastro normaliza os dados e bloqueia CPF repetido", async () => {
  const { ds, doadores } = montar();
  await ds.cadastrar(valido);
  assert.deepEqual(
    { nome: doadores.dados[0].nome, cpf: doadores.dados[0].cpf, tipo: doadores.dados[0].tipo_sanguineo },
    { nome: "Ana", cpf: "52998224725", tipo: "A+" },
  );
  assert.equal(await status(ds.cadastrar(valido)), 409);
});

test("cadastro rejeita aceite ausente, CPF e tipo inválidos", async () => {
  const { ds } = montar();
  assert.equal(await status(ds.cadastrar({ ...valido, aceite_lgpd: false })), 400);
  assert.equal(await status(ds.cadastrar({ ...valido, cpf: "11111111111" })), 400);
  assert.equal(await status(ds.cadastrar({ ...valido, tipo_sanguineo: "Z+" })), 400);
  assert.equal(await status(ds.cadastrar(undefined)), 400);
});

test("listagem mascara o CPF", async () => {
  const { ds } = montar();
  await ds.cadastrar(valido);
  assert.equal((await ds.listar())[0].cpf, "***.982.***-**");
});

test("coleta herda o tipo do doador e calcula a validade", async () => {
  const { ds, bs } = montar();
  await ds.cadastrar(valido);
  const hoje = hojeSaoPaulo();
  const bolsa = await bs.registrarColeta({ doador_id: 1, volume_ml: 450, data_doacao: hoje });
  assert.equal(bolsa.tipo, "A+");
  assert.equal(bolsa.data_validade, somarDias(hoje, 35));
});

test("coleta valida doador, volume e data", async () => {
  const { ds, bs } = montar();
  await ds.cadastrar(valido);
  const hoje = hojeSaoPaulo();
  assert.equal(await status(bs.registrarColeta({ doador_id: 9, volume_ml: 450, data_doacao: hoje })), 404);
  assert.equal(await status(bs.registrarColeta({ doador_id: 1, volume_ml: 50, data_doacao: hoje })), 400);
  assert.equal(await status(bs.registrarColeta({ doador_id: 1, volume_ml: 450, data_doacao: somarDias(hoje, 1) })), 400);
  assert.equal(await status(bs.registrarColeta({ doador_id: 1, volume_ml: 451, data_doacao: hoje })), 400);
  assert.equal(await status(bs.registrarColeta({ doador_id: 1, volume_ml: 450, data_doacao: "2026-02-31" })), 400);
  assert.equal(await status(bs.registrarColeta({ doador_id: 1, volume_ml: 450, data_doacao: somarDias(hoje, -36) })), 400);
  assert.ok((await bs.registrarColeta({ doador_id: 1, volume_ml: 450, data_doacao: somarDias(hoje, -35) })).id);
});

test("baixa: motivo inválido, vencida, dupla e inexistente", async () => {
  const { ds, bs, bolsas } = montar();
  await ds.cadastrar(valido);
  const hoje = hojeSaoPaulo();
  await bs.registrarColeta({ doador_id: 1, volume_ml: 450, data_doacao: hoje });
  await bs.registrarColeta({ doador_id: 1, volume_ml: 450, data_doacao: hoje });
  bolsas.dados[1].data_validade = somarDias(hoje, -1); // vencida

  assert.equal(await status(bs.baixar("1", { motivo: "x" })), 400);
  assert.equal(await status(bs.baixar("99", { motivo: "DESCARTE_TECNICO" })), 404);
  assert.equal(await status(bs.baixar("2", { motivo: "UTILIZACAO_CIRURGICA" })), 409);

  assert.equal((await bs.baixar("1", { motivo: "UTILIZACAO_CIRURGICA" })).status, "utilizada");
  assert.equal(await status(bs.baixar("1", { motivo: "DESCARTE_TECNICO" })), 409);
  assert.equal((await bs.baixar("2", { motivo: "DESCARTE_TECNICO" })).status, "descartada");
});
