import { Pessoa } from "./Pessoa";

export const TIPOS_SANGUINEOS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type TipoSanguineo = (typeof TIPOS_SANGUINEOS)[number];

export class Doador extends Pessoa {
  constructor(
    nome: string,
    cpf: string,
    contato: string,
    public readonly tipoSanguineo: TipoSanguineo,
  ) {
    super(nome.trim(), cpf.replace(/\D/g, ""), contato.trim());
  }

  public override exibirDadosBasicos(): string {
    return `${super.exibirDadosBasicos()} | Tipo: ${this.tipoSanguineo}`;
  }

  /** Formato das colunas da tabela "doadores". */
  public paraRegistro() {
    return {
      nome: this.nome,
      cpf: this.cpf,
      contato: this.contato,
      tipo_sanguineo: this.tipoSanguineo,
    };
  }
}
