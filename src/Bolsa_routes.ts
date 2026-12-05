export type StatusBolsa = "disponivel" | "utilizada" | "descartada";
export type MotivoBaixa = "UTILIZACAO_CIRURGICA" | "DESCARTE_TECNICO";

interface DadosBolsa {
  id: number;
  tipoSanguineo: string;
  volumeMl: number;
  doadorId: number;
  dataDoacao: string;
  dataValidade: string;
  status: StatusBolsa;
  motivoBaixa: MotivoBaixa | null;
}

export class BolsaSangue {
  public readonly id: number;
  public readonly tipoSanguineo: string;
  public readonly volumeMl: number;
  public readonly doadorId: number;
  public readonly dataDoacao: string;
  public readonly dataValidade: string;
  public status: StatusBolsa;
  public motivoBaixa: MotivoBaixa | null;

  constructor(dados: DadosBolsa) {
    this.id = dados.id;
    this.tipoSanguineo = dados.tipoSanguineo;
    this.volumeMl = dados.volumeMl;
    this.doadorId = dados.doadorId;
    this.dataDoacao = dados.dataDoacao;
    this.dataValidade = dados.dataValidade;
    this.status = dados.status;
    this.motivoBaixa = dados.motivoBaixa;
  }

  public estaVencida(): boolean {
    // data de hoje (AAAA-MM-DD) no fuso de São Paulo
    const hoje = new Date().toLocaleDateString("en-CA", {
      timeZone: "America/Sao_Paulo",
    });
    return this.dataValidade < hoje;
  }

  public darBaixa(motivo: MotivoBaixa): void {
    if (this.status !== "disponivel") {
      throw new Error(`A bolsa já está com status "${this.status}".`);
    }
    if (motivo === "UTILIZACAO_CIRURGICA" && this.estaVencida()) {
      throw new Error("Bolsa vencida não pode ser utilizada.");
    }
    this.status = motivo === "UTILIZACAO_CIRURGICA" ? "utilizada" : "descartada";
    this.motivoBaixa = motivo;
  }
}