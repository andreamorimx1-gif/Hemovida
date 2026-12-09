import type { DoadorDTO } from "../types.js";
import { requisitar } from "./http.js";

export interface NovoDoadorDTO {
  nome: string;
  cpf: string;
  tipo_sanguineo: string;
  contato: string;
  aceite_lgpd: boolean;
}

export const listarDoadores = () => requisitar<DoadorDTO[]>("/doadores");
export const cadastrarDoador = (dados: NovoDoadorDTO) => requisitar("/doadores", "POST", dados);
