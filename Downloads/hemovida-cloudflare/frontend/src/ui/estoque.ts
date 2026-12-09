import { TIPOS_SANGUINEOS, type BolsaDTO } from "../types.js";
import { dataDeHoje } from "../utils/date.js";
import { criar, porId } from "../utils/dom.js";

// RF03: estoque disponível (e dentro da validade) por tipo sanguíneo
export function renderizarEstoque(bolsas: BolsaDTO[]): void {
  const grid = porId<HTMLDivElement>("grid-estoque");
  const hoje = dataDeHoje();
  grid.replaceChildren();

  for (const tipo of TIPOS_SANGUINEOS) {
    const doTipo = bolsas.filter(
      (b) => b.tipo === tipo && b.status === "disponivel" && b.data_validade >= hoje,
    );
    const volume = doTipo.reduce((soma, b) => soma + b.volume_ml, 0);

    const card = criar("div", "", "stock-card");
    card.append(
      criar("span", tipo, "stock-type"),
      criar("span", `${volume} mL`, "stock-volume"),
      criar("span", `${doTipo.length} bolsa(s)`, "stock-bags"),
    );
    grid.appendChild(card);
  }
}
