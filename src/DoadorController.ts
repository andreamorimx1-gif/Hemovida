import type { Request, Response } from "express";
import { supabase } from "./supabase";
const TIPOS_SANGUINEOS_VALIDOS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export class DoadorController {
  private validarCPF(cpf: string): boolean {
    const cpfLimpo = cpf.replace(/\D/g, "");

    if (cpfLimpo.length !== 11 || /^(\d)\1{10}$/.test(cpfLimpo)) {
      return false;
    }

    let soma = 0;
    for (let i = 0; i < 9; i++) {
      soma += Number(cpfLimpo.charAt(i)) * (10 - i);
    }
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== Number(cpfLimpo.charAt(9))) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) {
      soma += Number(cpfLimpo.charAt(i)) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== Number(cpfLimpo.charAt(10))) return false;

    return true;
  }

  public async cadastrar(req: Request, res: Response): Promise<Response> {
    const { nome, cpf, tipo_sanguineo, contato } = req.body ?? {};

    // Critério 2: Validar campos obrigatórios
    if (
      typeof nome !== "string" ||
      !nome.trim() ||
      cpf === undefined ||
      cpf === null ||
      String(cpf).trim() === "" ||
      typeof tipo_sanguineo !== "string" ||
      !tipo_sanguineo.trim() ||
      typeof contato !== "string" ||
      !contato.trim()
    ) {
      return res.status(400).json({
        erro: "Todos os campos são obrigatórios: nome, cpf, tipo_sanguineo e contato.",
      });
    }

    const tipoFormatado = tipo_sanguineo.toUpperCase().trim();
    if (
      !TIPOS_SANGUINEOS_VALIDOS.includes(
        tipoFormatado as (typeof TIPOS_SANGUINEOS_VALIDOS)[number]
      )
    ) {
      return res.status(400).json({
        erro: "Tipo sanguíneo inválido. Valores aceitos: A+, A-, B+, B-, AB+, AB-, O+, O-.",
      });
    }

    // Critério 3: Validar formato e dígitos verificadores do CPF
    const cpfLimpo = String(cpf).replace(/\D/g, "");
    if (!this.validarCPF(cpfLimpo)) {
      return res.status(400).json({
        erro: "CPF inválido. Verifique os números informados.",
      });
    }

    try {
      // Critério 4: Não permitir CPF duplicado
      const { data: existente, error: erroConsulta } = await supabase
        .from("doadores")
        .select("id")
        .eq("cpf", cpfLimpo)
        .maybeSingle();

      if (erroConsulta) {
        return res.status(500).json({
          erro: "Erro ao verificar CPF no banco de dados.",
          detalhe: erroConsulta.message,
        });
      }

      if (existente) {
        return res.status(409).json({
          erro: "Já existe um doador cadastrado com este CPF.",
        });
      }

      // Critério 5 e 6: Persistir no PostgreSQL/Supabase e retornar registro com ID
      const { data: doadorCadastrado, error: erroInsercao } = await supabase
        .from("doadores")
        .insert({
          nome: nome.trim(),
          cpf: cpfLimpo,
          tipo_sanguineo: tipoFormatado,
          contato: contato.trim(),
        })
        .select("id, nome, cpf, tipo_sanguineo, contato")
        .single();

      if (erroInsercao) {
        if (erroInsercao.code === "23505") {
          return res.status(409).json({
            erro: "Já existe um doador cadastrado com este CPF.",
          });
        }

        if (erroInsercao.code === "23514") {
          return res.status(400).json({
            erro: "Dados rejeitados pelas regras de integridade do banco.",
            detalhe: erroInsercao.message,
          });
        }

        return res.status(500).json({
          erro: "Erro ao cadastrar doador no banco de dados.",
          detalhe: erroInsercao.message,
        });
      }

      return res.status(201).json({
        mensagem: "Doador cadastrado com sucesso!",
        doador: doadorCadastrado,
      });
    } catch (error: unknown) {
      // Critério 7: Mensagem adequada em caso de falha inesperada
      const detalhe = error instanceof Error ? error.message : String(error);
      return res.status(500).json({
        erro: "Erro interno no servidor ao tentar cadastrar o doador.",
        detalhe,
      });
    }
  }
}