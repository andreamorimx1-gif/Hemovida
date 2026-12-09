import type { SupabaseClient } from "@supabase/supabase-js";
import { conflito, erroInterno, requisicaoInvalida } from "../errors/AppError";
import type { DoadorRow, NovoDoador } from "./rows";

export interface IDoadorRepository {
  listar(): Promise<DoadorRow[]>;
  buscarPorId(id: number): Promise<DoadorRow | null>;
  buscarPorCpf(cpf: string): Promise<DoadorRow | null>;
  criar(dados: NovoDoador): Promise<DoadorRow>;
}

export class DoadorRepository implements IDoadorRepository {
  constructor(private readonly db: SupabaseClient) {}


async listar(): Promise<DoadorRow[]> {
  const { data, error } = await this.db
    .from("doadores")
    .select("*")
    .order("nome");

  if (error) {
    console.error("Erro do Supabase ao listar doadores:", {
      message: error.message,
      code: error.code,
      details: error.details,
      hint: error.hint,
    });

    throw erroInterno("Erro ao listar doadores.");
  }

  return data as DoadorRow[];
}


  async buscarPorId(id: number): Promise<DoadorRow | null> {
    const { data, error } = await this.db.from("doadores").select("*").eq("id", id).maybeSingle();
    if (error) throw erroInterno("Erro ao consultar doador.");
    return data as DoadorRow | null;
  }

  async buscarPorCpf(cpf: string): Promise<DoadorRow | null> {
    const { data, error } = await this.db.from("doadores").select("*").eq("cpf", cpf).maybeSingle();
    if (error) throw erroInterno("Erro ao verificar CPF no banco de dados.");
    return data as DoadorRow | null;
  }

  async criar(dados: NovoDoador): Promise<DoadorRow> {
    const { data, error } = await this.db.from("doadores").insert(dados).select().single();
    if (error) {
      if (error.code === "23505") throw conflito("Já existe um doador cadastrado com este CPF.");
      if (error.code === "23514") throw requisicaoInvalida("Dados rejeitados pelas regras de integridade do banco.");
      throw erroInterno("Erro ao cadastrar doador no banco de dados.");
    }
    return data as DoadorRow;
  }
}
