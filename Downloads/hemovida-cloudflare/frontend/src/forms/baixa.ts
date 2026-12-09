import { baixarBolsa } from "../api/bolsas.js";
import type { MotivoBaixa } from "../types.js";
import { mostrarMensagem, porId } from "../utils/dom.js";

// RF04
export async function executarBaixa(
  id: number, motivo: MotivoBaixa, botao: HTMLButtonElement, aoConcluir: () => Promise<void>,
): Promise<void> {
  const msg = porId<HTMLDivElement>("msg-inventario");
  botao.disabled = true;
  try {
    await baixarBolsa(id, motivo);
    mostrarMensagem(msg, `Baixa da bolsa #${id} registrada.`, true);
    await aoConcluir();
  } catch (erro) {
    mostrarMensagem(msg, (erro as Error).message, false);
    botao.disabled = false;
  }
}
