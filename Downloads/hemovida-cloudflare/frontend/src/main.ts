import { listarBolsas } from "./api/bolsas.js";
import { listarDoadores } from "./api/doadores.js";
import { executarBaixa } from "./forms/baixa.js";
import { configurarFormColeta } from "./forms/coletaForm.js";
import { configurarFormDoador } from "./forms/doadorForm.js";
import { renderizarEstoque } from "./ui/estoque.js";
import { renderizarInventario } from "./ui/inventario.js";
import { preencherSeletorDoadores } from "./ui/seletorDoadores.js";
import { mostrarMensagem, porId } from "./utils/dom.js";

async function recarregarDoadores(): Promise<void> {
  preencherSeletorDoadores(await listarDoadores());
}

async function recarregarBolsas(): Promise<void> {
  const bolsas = await listarBolsas();
  renderizarEstoque(bolsas);
  renderizarInventario(bolsas, (id, motivo, botao) =>
    void executarBaixa(id, motivo, botao, recarregarBolsas));
}

function avisarFalha(idElemento: string, erro: unknown): void {
  mostrarMensagem(porId(idElemento), (erro as Error).message, false);
}

document.addEventListener("DOMContentLoaded", () => {
  configurarFormDoador(recarregarDoadores);
  configurarFormColeta(recarregarBolsas);
  recarregarDoadores().catch((e) => avisarFalha("msg-coleta", e));
  recarregarBolsas().catch((e) => avisarFalha("msg-inventario", e));
});
