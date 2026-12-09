import { requisicaoInvalida } from "../errors/AppError";
import { TIPOS_SANGUINEOS, type TipoSanguineo } from "../models/Doador";
import { limparCPF, validarCPF } from "../utils/cpf";

export interface DadosCadastroDoador {
  nome: string;
  cpf: string;
  contato: string;
  tipoSanguineo: TipoSanguineo;
}

const texto = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";

export function validarCadastroDoador(body: any): DadosCadastroDoador {
  const { nome, cpf, tipo_sanguineo, contato, aceite_lgpd } = body ?? {};

  if (aceite_lgpd !== true) {
    throw requisicaoInvalida("É obrigatório aceitar o termo de autorização de dados pessoais.");
  }
  if (!texto(nome) || !texto(String(cpf ?? "")) || !texto(tipo_sanguineo) || !texto(contato)) {
    throw requisicaoInvalida("Todos os campos são obrigatórios: nome, cpf, tipo_sanguineo e contato.");
  }

  const tipoSanguineo = tipo_sanguineo.toUpperCase().trim() as TipoSanguineo;
  if (!TIPOS_SANGUINEOS.includes(tipoSanguineo)) {
    throw requisicaoInvalida("Tipo sanguíneo inválido. Valores aceitos: A+, A-, B+, B-, AB+, AB-, O+, O-.");
  }

  const cpfLimpo = limparCPF(cpf);
  if (!validarCPF(cpfLimpo)) {
    throw requisicaoInvalida("CPF inválido. Verifique os números informados.");
  }

  return { nome, cpf: cpfLimpo, contato, tipoSanguineo };
}
