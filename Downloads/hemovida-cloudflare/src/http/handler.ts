import { AppError } from "../errors/AppError";
import type { BolsaService } from "../services/BolsaService";
import type { DoadorService } from "../services/DoadorService";

export interface Dependencias {
  origensPermitidas: string[];
  doadorService: DoadorService;
  bolsaService: BolsaService;
}

type Handler = (req: Request, params: string[]) => Promise<Response>;
interface Rota { metodo: string; padrao: RegExp; handler: Handler }

const json = (corpo: unknown, status = 200, extra?: Record<string, string>) =>
  new Response(JSON.stringify(corpo), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...extra },
  });

/** Lê o corpo JSON; corpo vazio vira undefined e JSON quebrado vira erro 400. */
async function lerJson(req: Request): Promise<unknown> {
  const texto = await req.text();
  if (!texto.trim()) return undefined;
  try {
    return JSON.parse(texto);
  } catch {
    throw new AppError(400, "JSON inválido.");
  }
}

/** Cabeçalhos CORS: libera apenas os endereços do front-end configurados. */
function cabecalhosCors(req: Request, origensPermitidas: string[]): Record<string, string> {
  const origem = req.headers.get("Origin");
  const h: Record<string, string> = { Vary: "Origin" };
  if (origem && origensPermitidas.includes(origem)) {
    h["Access-Control-Allow-Origin"] = origem;
    h["Access-Control-Allow-Methods"] = "GET,POST,PATCH,OPTIONS";
    h["Access-Control-Allow-Headers"] = "Content-Type";
  }
  return h;
}

/** Monta o handler da API sem iniciar servidor (facilita os testes). */
export function criarHandler({ origensPermitidas, doadorService, bolsaService }: Dependencias) {
  const rotas: Rota[] = [
    { metodo: "GET", padrao: /^\/api\/doadores\/?$/, handler: async () => json(await doadorService.listar()) },
    {
      metodo: "POST", padrao: /^\/api\/doadores\/?$/,
      handler: async (req) => {
        const doador = await doadorService.cadastrar(await lerJson(req));
        return json({ mensagem: "Doador cadastrado com sucesso!", doador }, 201);
      },
    },
    { metodo: "GET", padrao: /^\/api\/bolsas\/?$/, handler: async () => json(await bolsaService.listar()) },
    {
      metodo: "POST", padrao: /^\/api\/bolsas\/?$/,
      handler: async (req) => json(await bolsaService.registrarColeta(await lerJson(req)), 201),
    },
    {
      metodo: "PATCH", padrao: /^\/api\/bolsas\/([^/]+)\/baixar\/?$/,
      handler: async (req, [id]) => json(await bolsaService.baixar(id, await lerJson(req))),
    },
  ];

  async function rotear(req: Request): Promise<Response> {
    const { pathname } = new URL(req.url);
    const doCaminho = rotas.filter((r) => r.padrao.test(pathname));
    if (doCaminho.length === 0) throw new AppError(404, "Rota não encontrada.");

    const rota = doCaminho.find((r) => r.metodo === req.method);
    if (!rota) {
      const permitidos = doCaminho.map((r) => r.metodo).join(",");
      return json({ erro: "Método não permitido." }, 405, { Allow: permitidos });
    }
    return rota.handler(req, pathname.match(rota.padrao)!.slice(1));
  }

  return async (req: Request): Promise<Response> => {
    const cors = cabecalhosCors(req, origensPermitidas);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });

    let resposta: Response;
    try {
      resposta = await rotear(req);
    } catch (err) {
      if (err instanceof AppError) {
        resposta = json({ erro: err.message }, err.status);
      } else {
        console.error(err);
        resposta = json({ erro: "Erro interno no servidor." }, 500);
      }
    }
    for (const [k, v] of Object.entries(cors)) resposta.headers.set(k, v);
    return resposta;
  };
}
