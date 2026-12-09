import { test } from "node:test";
import assert from "node:assert/strict";
import { BolsaSangue, calcularValidade } from "../src/models/BolsaSangue";

const nova = (dataValidade: string) =>
  new BolsaSangue({
    id: 1, tipoSanguineo: "O+", volumeMl: 450, doadorId: 1,
    dataDoacao: "2000-01-01", dataValidade, status: "disponivel", motivoBaixa: null,
  });

test("uso cirúrgico marca a bolsa como utilizada", () => {
  const b = nova("2999-01-01");
  b.darBaixa("UTILIZACAO_CIRURGICA");
  assert.equal(b.status, "utilizada");
});

test("bolsa vencida só pode ser descartada", () => {
  const b = nova("2000-02-01");
  assert.throws(() => b.darBaixa("UTILIZACAO_CIRURGICA"));
  b.darBaixa("DESCARTE_TECNICO");
  assert.equal(b.status, "descartada");
});

test("não permite baixa dupla", () => {
  const b = nova("2999-01-01");
  b.darBaixa("DESCARTE_TECNICO");
  assert.throws(() => b.darBaixa("DESCARTE_TECNICO"));
});

test("validade é a data da doação mais 35 dias", () => {
  assert.equal(calcularValidade("2026-12-04"), "2027-01-08");
});
