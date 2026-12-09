import type { TipoSanguineo } from "./Doador";
import { hojeSaoPaulo, somarDias } from "../utils/date";

export type StatusBolsa = "disponivel" | "utilizada" | "descartada";
export const MOTIVOS_BAIXA = ["UTILIZACAO_CIRURGICA", "DESCARTE_TECNICO"] as const;
export type MotivoBaixa = (typeof MOTIVOS_BAIXA)[number];

export const DIAS_VALIDADE = 35; // varia conforme o anticoagulante

export function calcularValidade(dataDoacao: string): string {
  return somarDias(dataDoacao, DIAS_VALIDADE);
}

export interface DadosBolsa {
  id: number;
  tipoSanguineo: TipoSanguineo;
  volumeMl: number;
  doadorId: number;
  dataDoacao: string;
  dataValidade: string;
  status: StatusBolsa;
  motivoBaixa: MotivoBaixa | null;
}

export class BolsaSangue {
  private _status: StatusBolsa;
  private _motivoBaixa: MotivoBaixa | null;

  constructor(private readonly dados: DadosBolsa) {
    this._status = dados.status;
    this._motivoBaixa = dados.motivoBaixa;
  }

  get id() { return this.dados.id; }
  get volumeMl() { return this.dados.volumeMl; }
  get dataValidade() { return this.dados.dataValidade; }
  get status() { return this._status; }
  get motivoBaixa() { return this._motivoBaixa; }

  public estaVencida(hoje: string = hojeSaoPaulo()): boolean {
    return this.dados.dataValidade < hoje;
  }

  public darBaixa(motivo: MotivoBaixa): void {
    if (this._status !== "disponivel") {
      throw new Error(`A bolsa já está com status "${this._status}".`);
    }
    if (motivo === "UTILIZACAO_CIRURGICA" && this.estaVencida()) {
      throw new Error("Bolsa vencida não pode ser utilizada.");
    }
    this._status = motivo === "UTILIZACAO_CIRURGICA" ? "utilizada" : "descartada";
    this._motivoBaixa = motivo;
  }
}
