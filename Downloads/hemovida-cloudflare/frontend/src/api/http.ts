import { API_URL } from "../settings.js";

export async function requisitar<T>(caminho: string, metodo = "GET", corpo?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${caminho}`, {
      method: metodo,
      headers: corpo ? { "Content-Type": "application/json" } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    throw new Error("Não foi possível conectar à API.");
  }
  const dados = await response.json().catch(() => null);
  if (!response.ok) throw new Error(dados?.erro ?? "Erro na requisição.");
  return dados as T;
}
