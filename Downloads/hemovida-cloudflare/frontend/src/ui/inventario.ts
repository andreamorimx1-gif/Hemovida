import { NOMES_MOTIVO, type BolsaDTO, type MotivoBaixa } from "../types.js";
import { dataDeHoje, diasAte, formatarDataBR } from "../utils/date.js";
import { criar, porId } from "../utils/dom.js";

export type AoBaixar = (id: number, motivo: MotivoBaixa, botao: HTMLButtonElement) => void;

function criarBadge(bolsa: BolsaDTO, vencida: boolean): HTMLElement {
  if (bolsa.status !== "disponivel") {
    const texto = bolsa.status === "utilizada" ? "Utilizada" : "Descartada";
    return criar("span", texto, "badge badge-baixada");
  }
  if (vencida) return criar("span", "Vencida", "badge badge-alerta");

  const dias = diasAte(bolsa.data_validade);
  if (dias <= 5) {
    return criar("span", dias === 0 ? "Vence hoje" : `Vence em ${dias}d`, "badge badge-alerta");
  }
  return criar("span", "Disponível", "badge badge-disponivel");
}

function criarBotao(texto: string, classe: string, aoClicar: () => void): HTMLButtonElement {
  const botao = criar("button", texto, `btn-action ${classe}`);
  botao.type = "button";
  botao.addEventListener("click", aoClicar);
  return botao;
}

function criarAcoes(bolsa: BolsaDTO, vencida: boolean, aoBaixar: AoBaixar): HTMLElement {
  const td = document.createElement("td");

  if (bolsa.status !== "disponivel") {
    const motivo = bolsa.motivo_baixa ? NOMES_MOTIVO[bolsa.motivo_baixa] : "Saída registrada";
    td.appendChild(criar("span", motivo, "motivo-saida"));
    return td;
  }

  // bolsa vencida só pode ser descartada
  if (!vencida) {
    const cirurgia = criarBotao("Cirurgia", "btn-cirurgia", () =>
      aoBaixar(bolsa.id, "UTILIZACAO_CIRURGICA", cirurgia));
    td.appendChild(cirurgia);
  }
  const descarte = criarBotao("Descarte", "btn-descarte", () =>
    aoBaixar(bolsa.id, "DESCARTE_TECNICO", descarte));
  td.appendChild(descarte);
  return td;
}

// RF04: inventário com alertas de vencimento e botões de baixa
export function renderizarInventario(bolsas: BolsaDTO[], aoBaixar: AoBaixar): void {
  const tbody = porId<HTMLTableSectionElement>("tabela-bolsas");
  const hoje = dataDeHoje();
  tbody.replaceChildren();

  for (const bolsa of bolsas) {
    const vencida = bolsa.data_validade < hoje;
    const status = document.createElement("td");
    status.appendChild(criarBadge(bolsa, vencida));

    const tr = document.createElement("tr");
    tr.append(
      criar("td", `#${bolsa.id}`),
      criar("td", bolsa.tipo),
      criar("td", bolsa.nome_doador || `Doador #${bolsa.doador_id}`),
      criar("td", `${bolsa.volume_ml} mL`),
      criar("td", formatarDataBR(bolsa.data_validade)),
      status,
      criarAcoes(bolsa, vencida, aoBaixar),
    );
    tbody.appendChild(tr);
  }
}
