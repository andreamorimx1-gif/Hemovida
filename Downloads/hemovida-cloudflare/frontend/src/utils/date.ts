/** Data de hoje (AAAA-MM-DD) no fuso de São Paulo. */
export function dataDeHoje(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

export function formatarDataBR(data: string): string {
  return data.split("-").reverse().join("/");
}

/** Dias entre hoje e a data (negativo se já passou). */
export function diasAte(data: string): number {
  return Math.round((Date.parse(data) - Date.parse(dataDeHoje())) / 86_400_000);
}
