import { conflito } from "../errors/AppError";
import { Doador } from "../models/Doador";
import type { IDoadorRepository } from "../repositories/DoadorRepository";
import type { DoadorRow } from "../repositories/rows";
import { mascararCPF } from "../utils/cpf";
import { validarCadastroDoador } from "../validators/doador.validator";

export class DoadorService {
  constructor(private readonly doadores: IDoadorRepository) {}

  /** Lista doadores com o CPF mascarado. */
  async listar() {
    const lista = await this.doadores.listar();
    return lista.map(({ id, nome, cpf, tipo_sanguineo }) => ({
      id, nome, tipo_sanguineo, cpf: mascararCPF(cpf),
    }));
  }

  async cadastrar(body: unknown): Promise<DoadorRow> {
    const dados = validarCadastroDoador(body);

    if (await this.doadores.buscarPorCpf(dados.cpf)) {
      throw conflito("Já existe um doador cadastrado com este CPF.");
    }
    const doador = new Doador(dados.nome, dados.cpf, dados.contato, dados.tipoSanguineo);
    return this.doadores.criar(doador.paraRegistro());
  }
}
