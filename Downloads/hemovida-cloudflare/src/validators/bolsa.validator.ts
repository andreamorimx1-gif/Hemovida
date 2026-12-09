import { requisicaoInvalida } from "../errors/AppError";
import { DIAS_VALIDADE, MOTIVOS_BAIXA, type MotivoBaixa } from "../models/BolsaSangue";
import { dataValida, hojeSaoPaulo, somarDias } from "../utils/date";

export const VOLUME_MIN_ML = 100;
export const VOLUME_MAX_ML = 450; // limite imposto pelo banco (chk volume_ml)

export interface DadosColeta {
  doadorId: number;
  volumeMl: number;
  dataDoacao: string;
}

export function validarColeta(body: any): DadosColeta {
  const doadorId = Number(body?.doador_id);
  const volumeMl = Number(body?.volume_ml);
  const dataDoacao = body?.data_doacao;

  const valido =
    Number.isInteger(doadorId) && doadorId > 0 &&
    Number.isInteger(volumeMl) && volumeMl >= VOLUME_MIN_ML && volumeMl <= VOLUME_MAX_ML &&
    dataValida(dataDoacao) && dataDoacao <= hojeSaoPaulo();

  if (!valido) {
    throw requisicaoInvalida(`Doador, volume (${VOLUME_MIN_ML} a ${VOLUME_MAX_ML} mL) ou data inválidos.`);
  }
  // o gatilho do banco descarta bolsas com mais de 35 dias; não faz sentido registrá-las
  if (dataDoacao < somarDias(hojeSaoPaulo(), -DIAS_VALIDADE)) {
    throw requisicaoInvalida(`Coleta com mais de ${DIAS_VALIDADE} dias: a bolsa já estaria vencida.`);
  }
  return { doadorId, volumeMl, dataDoacao };
}

export function validarBaixa(idParam: unknown, body: any): { id: number; motivo: MotivoBaixa } {
  const id = Number(idParam);
  const motivo = body?.motivo as MotivoBaixa;
  if (!Number.isInteger(id) || id <= 0 || !MOTIVOS_BAIXA.includes(motivo)) {
    throw requisicaoInvalida("ID ou motivo inválido.");
  }
  return { id, motivo };
}
