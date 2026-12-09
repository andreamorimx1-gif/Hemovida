import type { SupabaseClient } from "@supabase/supabase-js";
import { erroInterno, requisicaoInvalida } from "../errors/AppError";
import type { MotivoBaixa, StatusBolsa } from "../models/BolsaSangue";
import type { BolsaComDoador, BolsaRow, NovaBolsa } from "./rows";

export interface IBolsaRepository {
  listarComDoador(): Promise<BolsaComDoador[]>;
  buscarPorId(id: number): Promise<BolsaRow | null>;
  criar(dados: NovaBolsa): Promise<BolsaRow>;
  /** Só atualiza se a bolsa ainda estiver disponível; devolve null caso contrário. */
  registrarBaixa(id: number, status: StatusBolsa, motivo: MotivoBaixa): Promise<BolsaRow | null>;
}

export class BolsaRepository implements IBolsaRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listarComDoador(): Promise<BolsaComDoador[]> {
    const { data, error } = await this.db
      .from("bolsas_sangue")
      .select("*, doadores(nome)")
      .order("data_validade");
    if (error) throw erroInterno("Erro ao listar bolsas.");
    return (data as any[]).map(({ doadores, ...bolsa }) => ({ ...bolsa, nome_doador: doadores?.nome }));
  }

  async buscarPorId(id: number): Promise<BolsaRow | null> {
    const { data, error } = await this.db.from("bolsas_sangue").select("*").eq("id", id).maybeSingle();
    if (error) throw erroInterno("Erro ao consultar bolsa.");
    return data as BolsaRow | null;
  }

  async criar(dados: NovaBolsa): Promise<BolsaRow> {
    const { data, error } = await this.db.from("bolsas_sangue").insert(dados).select().single();
    if (error) {
      if (error.code === "23514") throw requisicaoInvalida("Dados rejeitados pelas regras de integridade do banco.");
      throw erroInterno("Erro ao registrar coleta.");
    }
    return data as BolsaRow;
  }

  async registrarBaixa(id: number, status: StatusBolsa, motivo: MotivoBaixa): Promise<BolsaRow | null> {
    const { data, error } = await this.db
      .from("bolsas_sangue")
      .update({ status, motivo_baixa: motivo })
      .eq("id", id)
      .eq("status", "disponivel") // evita baixa dupla
      .select()
      .maybeSingle();
    if (error) throw erroInterno("Erro ao dar baixa.");
    return data as BolsaRow | null;
  }
}
