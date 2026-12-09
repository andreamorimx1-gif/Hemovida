export type MotivoBaixa = "UTILIZACAO_CIRURGICA" | "DESCARTE_TECNICO";
export type StatusBolsa = "disponivel" | "utilizada" | "descartada";

export interface DoadorDTO {
  id: number;
  nome: string;
  cpf: string;
  tipo_sanguineo: string;
}

export interface BolsaDTO {
  id: number;
  doador_id: number;
  tipo: string;
  volume_ml: number;
  status: StatusBolsa;
  data_doacao: string;
  data_validade: string;
  motivo_baixa: MotivoBaixa | null;
  nome_doador?: string;
}

export const TIPOS_SANGUINEOS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const NOMES_MOTIVO: Record<MotivoBaixa, string> = {
  UTILIZACAO_CIRURGICA: "Utilização cirúrgica",
  DESCARTE_TECNICO: "Descarte técnico",
};
