type TipoSanguineo = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
type StatusBolsa = "DISPONIVEL" | "UTILIZADA" | "DESCARTADA";

interface Bolsa {
  id: string;
  tipoSanguineo: TipoSanguineo;
  volumeMl: number;
  status: StatusBolsa;
  dataValidade: Date;
}

function calcularEstoquePorTipo(bolsas: Bolsa[], dataReferencia = new Date()): Record<string, number> {
  const estoque: Record<string, number> = {};

  for (const bolsa of bolsas) {
    const naoVencida = bolsa.dataValidade >= dataReferencia;
    const validaParaUso = bolsa.status === "DISPONIVEL" && naoVencida;

    if (!validaParaUso) {
      continue;
    }
    estoque[bolsa.tipoSanguineo] = (estoque[bolsa.tipoSanguineo] ?? 0) + bolsa.volumeMl;
  }
  return estoque;
}

// teste do codigo
const hoje = new Date("2026-12-03T12:00:00Z");
const amanha = new Date("2026-12-04T12:00:00Z");
const ontem = new Date("2026-12-02T12:00:00Z");

const bolsasTeste: Bolsa[] = [
  { id: "1", tipoSanguineo: "O+", volumeMl: 450, status: "DISPONIVEL", dataValidade: amanha }, // Conta
  { id: "2", tipoSanguineo: "O+", volumeMl: 300, status: "DISPONIVEL", dataValidade: hoje },   // Conta
  { id: "3", tipoSanguineo: "O+", volumeMl: 450, status: "UTILIZADA", dataValidade: amanha },  // Ignora (utilizada)
  { id: "4", tipoSanguineo: "A-", volumeMl: 450, status: "DESCARTADA", dataValidade: amanha }, // Ignora (descartada)
  { id: "5", tipoSanguineo: "A-", volumeMl: 400, status: "DISPONIVEL", dataValidade: ontem },  // Ignora (vencida)
  { id: "6", tipoSanguineo: "A-", volumeMl: 250, status: "DISPONIVEL", dataValidade: amanha }, // Conta
];

const resultado = calcularEstoquePorTipo(bolsasTeste, hoje);
console.log("Estoque calculado:", resultado);
// Esperado: { "O+": 750, "A-": 250 }