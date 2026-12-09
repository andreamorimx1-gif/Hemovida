export class Pessoa {
  constructor(
    protected nome: string,
    protected cpf: string,
    protected contato: string,
  ) {}

  public getNome(): string { return this.nome; }
  public getCpf(): string { return this.cpf; }
  public getContato(): string { return this.contato; }
  public setNome(nome: string): void { this.nome = nome; }
  public setContato(contato: string): void { this.contato = contato; }

  public exibirDadosBasicos(): string {
    return `Nome: ${this.nome} | CPF: ${this.cpf} | Contato: ${this.contato}`;
  }
}
