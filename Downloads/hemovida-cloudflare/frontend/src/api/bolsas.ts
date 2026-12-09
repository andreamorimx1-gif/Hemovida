import type { BolsaDTO, MotivoBaixa } from "../types.js";
import { requisitar } from "./http.js";

export const listarBolsas = () => requisitar<BolsaDTO[]>("/bolsas");

export const registrarColeta = (dados: { doador_id: string; volume_ml: string; data_doacao: string }) =>
  requisitar("/bolsas", "POST", dados);

export const baixarBolsa = (id: number, motivo: MotivoBaixa) =>
  requisitar(`/bolsas/${id}/baixar`, "PATCH", { motivo });
