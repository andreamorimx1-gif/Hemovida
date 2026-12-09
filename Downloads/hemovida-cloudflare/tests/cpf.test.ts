import { test } from "node:test";
import assert from "node:assert/strict";
import { limparCPF, mascararCPF, validarCPF } from "../src/utils/cpf";

test("valida CPFs", () => {
  assert.equal(validarCPF("529.982.247-25"), true);
  assert.equal(validarCPF("52998224724"), false);
  assert.equal(validarCPF("11111111111"), false);
  assert.equal(validarCPF("123"), false);
});

test("limpa e mascara", () => {
  assert.equal(limparCPF("529.982.247-25"), "52998224725");
  assert.equal(mascararCPF("52998224725"), "***.982.***-**");
});
