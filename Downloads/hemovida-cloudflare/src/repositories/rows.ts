import type { MotivoBaixa, StatusBolsa } from "../models/BolsaSangue";
import type { TipoSanguineo } from "../models/Doador";

/** Formato das linhas nas tabelas do Supabase. */
export interface DoadorRow {
  id: number;
  nome: string;
  cpf: string;
  contato: string;
  tipo_sanguineo: TipoSanguineo;
}

export interface BolsaRow {
  id: number;
  tipo: TipoSanguineo;
  volume_ml: number;
  status: StatusBolsa;
  doador_id: number;
  data_doacao: string;
  data_validade: string;
  motivo_baixa: MotivoBaixa | null;
}

export type BolsaComDoador = BolsaRow & { nome_doador?: string };
export type NovoDoador = Omit<DoadorRow, "id">;
export type NovaBolsa = Omit<BolsaRow, "id" | "status" | "motivo_baixa">;
