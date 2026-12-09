import { registrarColeta } from "../api/bolsas.js";
import { dataDeHoje } from "../utils/date.js";
import { mostrarMensagem, porId } from "../utils/dom.js";

// RF02
export function configurarFormColeta(aoRegistrar: () => Promise<void>): void {
  const form = porId<HTMLFormElement>("form-coleta");
  const msg = porId<HTMLDivElement>("msg-coleta");
  const inputData = porId<HTMLInputElement>("data_doacao");

  inputData.value = dataDeHoje();
  inputData.max = dataDeHoje();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      await registrarColeta({
        doador_id: porId<HTMLSelectElement>("select-doador").value,
        volume_ml: porId<HTMLInputElement>("volume_ml").value,
        data_doacao: inputData.value,
      });
      mostrarMensagem(msg, "Coleta registrada e estoque atualizado!", true);
      await aoRegistrar();
    } catch (erro) {
      mostrarMensagem(msg, (erro as Error).message, false);
    }
  });
}
