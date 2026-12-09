import { conflito, naoEncontrado } from "../errors/AppError";
import { BolsaSangue, calcularValidade } from "../models/BolsaSangue";
import type { IBolsaRepository } from "../repositories/BolsaRepository";
import type { IDoadorRepository } from "../repositories/DoadorRepository";
import type { BolsaRow } from "../repositories/rows";
import { validarBaixa, validarColeta } from "../validators/bolsa.validator";

export class BolsaService {
  constructor(
    private readonly bolsas: IBolsaRepository,
    private readonly doadores: IDoadorRepository,
  ) {}

  listar() {
    return this.bolsas.listarComDoador();
  }

  async registrarColeta(body: unknown): Promise<BolsaRow> {
    const { doadorId, volumeMl, dataDoacao } = validarColeta(body);

    const doador = await this.doadores.buscarPorId(doadorId);
    if (!doador) throw naoEncontrado("Doador não encontrado.");

    return this.bolsas.criar({
      doador_id: doadorId,
      tipo: doador.tipo_sanguineo,
      volume_ml: volumeMl,
      data_doacao: dataDoacao,
      data_validade: calcularValidade(dataDoacao),
    });
  }

  async baixar(idParam: unknown, body: unknown): Promise<BolsaRow> {
    const { id, motivo } = validarBaixa(idParam, body);

    const registro = await this.bolsas.buscarPorId(id);
    if (!registro) throw naoEncontrado("Bolsa não encontrada.");

    const bolsa = new BolsaSangue({
      id: registro.id,
      tipoSanguineo: registro.tipo,
      volumeMl: registro.volume_ml,
      doadorId: registro.doador_id,
      dataDoacao: registro.data_doacao,
      dataValidade: registro.data_validade,
      status: registro.status,
      motivoBaixa: registro.motivo_baixa,
    });

    try {
      bolsa.darBaixa(motivo);
    } catch (e) {
      throw conflito((e as Error).message); // regra de negócio violada
    }

    const atualizada = await this.bolsas.registrarBaixa(id, bolsa.status, motivo);
    if (!atualizada) throw conflito("A bolsa já foi baixada.");
    return atualizada;
  }
}
