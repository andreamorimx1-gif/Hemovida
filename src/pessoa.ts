// src/models/Pessoa.ts

export class Pessoa {
// Atributos com tipagem explícita e modificador 'protected'
// (permite que a classe Doador acesse esses dados diretamente via herança, mas protege contra alterações externas)
protected nome: string;
protected cpf: string;
protected contato: string;



// Construtor para inicializar os atributos obrigatórios
constructor(nome: string, cpf: string, contato: string) {
    this.nome = nome;
    this.cpf = cpf;
    this.contato = contato;
}
// Métodos Getters (Encapsulamento para leitura segura dos dados)
public getNome(): string {
    return this.nome;
}
public getCpf(): string {
    return this.cpf;
}
public getContato(): string {
    return this.contato;
}
// Métodos Setters (Encapsulamento para atualização controlada)
public setNome(nome: string): void {
    this.nome = nome;
}
public setContato(contato: string): void {
    this.contato = contato;
}
// Método base que pode ser reutilizado ou sobrescrito (Polimorfismo) pelas classes filhas
public exibirDadosBasicos(): string {
    return `Nome: ${this.nome} | CPF: ${this.cpf} | Contato: ${this.contato}`;
}
}