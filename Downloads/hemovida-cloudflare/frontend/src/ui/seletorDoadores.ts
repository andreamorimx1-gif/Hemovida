import type { DoadorDTO } from "../types.js";
import { porId } from "../utils/dom.js";

export function preencherSeletorDoadores(doadores: DoadorDTO[]): void {
  const select = porId<HTMLSelectElement>("select-doador");
  select.replaceChildren(new Option("Selecione o doador...", ""));
  for (const d of doadores) {
    select.add(new Option(`${d.nome} (${d.tipo_sanguineo}) - CPF: ${d.cpf}`, String(d.id)));
  }
}
