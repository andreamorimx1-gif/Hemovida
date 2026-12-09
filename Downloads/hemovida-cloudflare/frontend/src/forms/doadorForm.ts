import { cadastrarDoador } from "../api/doadores.js";
import { mostrarMensagem, porId } from "../utils/dom.js";

// RF01 + LGPD
export function configurarFormDoador(aoCadastrar: () => Promise<void>): void {
  const form = porId<HTMLFormElement>("form-doador");
  const msg = porId<HTMLDivElement>("msg-doador");
  const valor = (id: string) => porId<HTMLInputElement | HTMLSelectElement>(id).value;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msg.textContent = "";

    const aceite_lgpd = porId<HTMLInputElement>("aceite_lgpd").checked;
    if (!aceite_lgpd) {
      mostrarMensagem(msg, "Atenção: É obrigatório aceitar o termo de autorização de dados pessoais.", false);
      return;
    }

    try {
      await cadastrarDoador({
        nome: valor("nome"),
        cpf: valor("cpf"),
        tipo_sanguineo: valor("tipo_sanguineo"),
        contato: valor("contato"),
        aceite_lgpd,
      });
      mostrarMensagem(msg, "Doador cadastrado com sucesso!", true);
      form.reset();
      await aoCadastrar();
    } catch (erro) {
      mostrarMensagem(msg, (erro as Error).message, false);
    }
  });
}
