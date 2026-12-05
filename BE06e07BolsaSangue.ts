export interface DoadorProps {
  id: string;
  nome: string;
  tipoSanguineo: TipoSanguineo;
  ativo?: boolean;
}

export class Doador {
  private readonly _id: string;
  private readonly _nome: string;
  private readonly _tipoSanguineo: TipoSanguineo;
  private _ativo: boolean;

  constructor(props: DoadorProps) {
    if (!props.id || props.id.trim() === '') {
      throw new Error('O identificador do doador é obrigatório.');
    }
    if (!props.nome || props.nome.trim() === '') {
      throw new Error('O nome do doador é obrigatório.');
    }

    this._id = props.id;
    this._nome = props.nome.trim();
    this._tipoSanguineo = props.tipoSanguineo;
    this._ativo = props.ativo ?? true;
  }

  public get id(): string {
    return this._id;
  }

  public get nome(): string {
    return this._nome;
  }

  public get tipoSanguineo(): TipoSanguineo {
    return this._tipoSanguineo;
  }

  public get ativo(): boolean {
    return this._ativo;
  }

  public inativar(): void {
    this._ativo = false;
  }

  public ativar(): void {
    this._ativo = true;
  }
}

export interface RegistrarColetaProps {
  id: string;
  doador: Doador;
  volumeColetadoMl: number;
  dataColeta: Date;
  dataValidadeBolsa: Date;
  bolsaId: string;
  dataReferencia?: Date;
}

export class RegistroColeta {
  private readonly _id: string;
  private readonly _doadorId: string;
  private readonly _tipoSanguineo: TipoSanguineo;
  private readonly _volumeColetadoMl: number;
  private readonly _dataColeta: Date;
  private readonly _bolsas: BolsaSangue[];

  private constructor(props: {
    id: string;
    doadorId: string;
    tipoSanguineo: TipoSanguineo;
    volumeColetadoMl: number;
    dataColeta: Date;
    bolsas: BolsaSangue[];
  }) {
    this._id = props.id;
    this._doadorId = props.doadorId;
    this._tipoSanguineo = props.tipoSanguineo;
    this._volumeColetadoMl = props.volumeColetadoMl;
    this._dataColeta = new Date(props.dataColeta.getTime());
    this._bolsas = [...props.bolsas];
  }

  public static registrar(props: RegistrarColetaProps): RegistroColeta {
    const referencia = props.dataReferencia ?? new Date();

    if (!props.id || props.id.trim() === '') {
      throw new Error('O identificador da coleta é obrigatório.');
    }

    if (!props.doador) {
      throw new Error('É obrigatório informar um doador existente para registrar a coleta.');
    }

    if (!props.doador.ativo) {
      throw new Error('Não é possível registrar coleta para um doador inativo.');
    }

    if (props.volumeColetadoMl <= 0) {
      throw new Error('O volume coletado deve ser maior que zero mL.');
    }

    // Limite padrão usual de coleta de sangue total em adultos (~450 mL com tolerância técnica)
    if (props.volumeColetadoMl > 500) {
      throw new Error('O volume coletado excede o limite máximo permitido por coleta (500 mL).');
    }

    if (!(props.dataColeta instanceof Date) || Number.isNaN(props.dataColeta.getTime())) {
      throw new Error('A data da coleta é inválida.');
    }

    if (props.dataColeta.getTime() > referencia.getTime()) {
      throw new Error('A data da coleta não pode ser futura.');
    }

    if (props.dataValidadeBolsa <= props.dataColeta) {
      throw new Error('A data de validade da bolsa deve ser posterior à data da coleta.');
    }

    const bolsa = new BolsaSangue({
      id: props.bolsaId,
      tipoSanguineo: props.doador.tipoSanguineo,
      volumeMl: props.volumeColetadoMl,
      dataColeta: props.dataColeta,
      dataValidade: props.dataValidadeBolsa,
    });

    return new RegistroColeta({
      id: props.id,
      doadorId: props.doador.id,
      tipoSanguineo: props.doador.tipoSanguineo,
      volumeColetadoMl: props.volumeColetadoMl,
      dataColeta: props.dataColeta,
      bolsas: [bolsa],
    });
  }

  public get id(): string {
    return this._id;
  }

  public get doadorId(): string {
    return this._doadorId;
  }

  public get tipoSanguineo(): TipoSanguineo {
    return this._tipoSanguineo;
  }

  public get volumeColetadoMl(): number {
    return this._volumeColetadoMl;
  }

  public get dataColeta(): Date {
    return new Date(this._dataColeta.getTime());
  }

  /**
   * Retorna uma cópia da lista de bolsas originadas nesta coleta,
   * preservando o encapsulamento interno do agregado.
   */
  public get bolsas(): BolsaSangue[] {
    return [...this._bolsas];
  }

  public possuiBolsa(bolsaId: string): boolean {
    return this._bolsas.some((bolsa) => bolsa.id === bolsaId);
  }
}