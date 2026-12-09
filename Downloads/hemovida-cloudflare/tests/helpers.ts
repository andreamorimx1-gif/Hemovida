import type { IBolsaRepository } from "../src/repositories/BolsaRepository";
import type { IDoadorRepository } from "../src/repositories/DoadorRepository";
import type { BolsaRow, DoadorRow } from "../src/repositories/rows";

/** Repositórios em memória para testar serviços e rotas sem o Supabase. */
export class DoadorRepoMemoria implements IDoadorRepository {
  dados: DoadorRow[] = [];
  async listar() { return this.dados; }
  async buscarPorId(id: number) { return this.dados.find((d) => d.id === id) ?? null; }
  async buscarPorCpf(cpf: string) { return this.dados.find((d) => d.cpf === cpf) ?? null; }
  async criar(novo: Omit<DoadorRow, "id">) {
    const d = { id: this.dados.length + 1, ...novo };
    this.dados.push(d);
    return d;
  }
}

export class BolsaRepoMemoria implements IBolsaRepository {
  dados: BolsaRow[] = [];
  async listarComDoador() { return this.dados; }
  async buscarPorId(id: number) { return this.dados.find((b) => b.id === id) ?? null; }
  async criar(nova: any) {
    const b: BolsaRow = { id: this.dados.length + 1, status: "disponivel", motivo_baixa: null, ...nova };
    this.dados.push(b);
    return b;
  }
  async registrarBaixa(id: number, status: any, motivo: any) {
    const b = this.dados.find((x) => x.id === id && x.status === "disponivel");
    if (!b) return null;
    b.status = status;
    b.motivo_baixa = motivo;
    return b;
  }
}
