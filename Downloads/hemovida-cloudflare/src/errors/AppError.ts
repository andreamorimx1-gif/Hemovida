/** Erro com status HTTP, repassado ao cliente pelo middleware de erros. */
export class AppError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

export const requisicaoInvalida = (msg: string) => new AppError(400, msg);
export const naoEncontrado = (msg: string) => new AppError(404, msg);
export const conflito = (msg: string) => new AppError(409, msg);
export const erroInterno = (msg: string) => new AppError(500, msg);
