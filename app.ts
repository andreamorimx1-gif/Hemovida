interface DoadorDTO {
    id: number;
    nome: string;
    cpf: string;
    tipo_sanguineo: string;
    contato: string;
}

interface BolsaDTO {
    id: number;
    tipo: string;
    volume_ml: number;
    status: 'DISPONIVEL' | 'BAIXADA';
    data_coleta: string;
    data_validade: string;
    motivo_saida?: string;
    nome_doador?: string;
}

const API_URL = 'http://localhost:3000/api';
const TIPOS_SANGUINEOS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Inicialização ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    const inputData = document.getElementById('data_coleta') as HTMLInputElement;
    if (inputData) {
        inputData.valueAsDate = new Date();
    }

    carregarDoadores();
    carregarBolsas();
    configurarFormularios();
});

async function carregarDoadores(): Promise<void> {
    const selectDoador = document.getElementById('select-doador') as HTMLSelectElement;
    const response = await fetch(`${API_URL}/doadores`);
    const doadores: DoadorDTO[] = await response.json();

    selectDoador.innerHTML = '<option value="">Selecione o doador...</option>';
    doadores.forEach((doador) => {
        const option = document.createElement('option');
        option.value = String(doador.id);
        option.textContent = `${doador.nome} (${doador.tipo_sanguineo}) - CPF: ${doador.cpf}`;
        selectDoador.appendChild(option);
    });
}

async function carregarBolsas(): Promise<void> {
    const response = await fetch(`${API_URL}/bolsas`);
    const bolsas: BolsaDTO[] = await response.json();

    renderizarEstoque(bolsas);
    renderizarTabelaBolsas(bolsas);
}

// RF03: Agrupa e exibe o estoque disponível por tipagem em tempo real
function renderizarEstoque(bolsas: BolsaDTO[]): void {
    const gridEstoque = document.getElementById('grid-estoque') as HTMLDivElement;
    gridEstoque.innerHTML = '';

    TIPOS_SANGUINEOS.forEach((tipo) => {
        const bolsasDoTipo = bolsas.filter(
            (b) => b.tipo === tipo && b.status === 'DISPONIVEL'
        );
        const volumeTotal = bolsasDoTipo.reduce((soma, b) => soma + b.volume_ml, 0);

        const card = document.createElement('div');
        card.className = 'stock-card';
        card.innerHTML = `
            <span class="stock-type">${tipo}</span>
            <span class="stock-volume">${volumeTotal} mL</span>
            <span class="stock-bags">${bolsasDoTipo.length} bolsa(s)</span>
        `;
        gridEstoque.appendChild(card);
    });
}

// RF04: Renderiza inventário com alertas de vencimento e botões de baixa
function renderizarTabelaBolsas(bolsas: BolsaDTO[]): void {
    const tbody = document.getElementById('tabela-bolsas') as HTMLTableSectionElement;
    tbody.innerHTML = '';

    bolsas.forEach((bolsa) => {
        const tr = document.createElement('tr');
        const validadeDate = new Date(bolsa.data_validade);
        const hoje = new Date();
        const diasRestantes = Math.ceil((validadeDate.getTime() - hoje.getTime()) / (1000 * 3600 * 24));

        let badgeHtml = `<span class="badge badge-disponivel">Disponível</span>`;
        if (bolsa.status === 'BAIXADA') {
            badgeHtml = `<span class="badge badge-baixada">Baixada</span>`;
        } else if (diasRestantes <= 5) {
            badgeHtml = `<span class="badge badge-alerta">Vence em ${diasRestantes}d</span>`;
        }

        const acoesHtml =
            bolsa.status === 'DISPONIVEL'
                ? `
                <button class="btn-action btn-cirurgia" onclick="baixarBolsa(${bolsa.id}, 'Utilização Cirúrgica')">Cirurgia</button>
                <button class="btn-action btn-descarte" onclick="baixarBolsa(${bolsa.id}, 'Descarte Técnico')">Descarte</button>
                `
                : `<span style="color: #666; font-size: 0.85rem;">${bolsa.motivo_saida || 'Saída registrada'}</span>`;

        tr.innerHTML = `
            <td>#${bolsa.id}</td>
            <td><strong>${bolsa.tipo}</strong></td>
            <td>${bolsa.nome_doador || 'Doador #' + bolsa.id}</td>
            <td>${bolsa.volume_ml} mL</td>
            <td>${validadeDate.toLocaleDateString('pt-BR')}</td>
            <td>${badgeHtml}</td>
            <td>${acoesHtml}</td>
        `;
        tbody.appendChild(tr);
    });
}

function configurarFormularios(): void {
    // Formulário de Doador (RF01 + Validação LGPD)
    const formDoador = document.getElementById('form-doador') as HTMLFormElement;
    const msgDoador = document.getElementById('msg-doador') as HTMLDivElement;

    formDoador.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        msgDoador.textContent = '';

        const nome = (document.getElementById('nome') as HTMLInputElement).value;
        const cpf = (document.getElementById('cpf') as HTMLInputElement).value;
        const tipo_sanguineo = (document.getElementById('tipo_sanguineo') as HTMLSelectElement).value;
        const contato = (document.getElementById('contato') as HTMLInputElement).value;
        const aceite_lgpd = (document.getElementById('aceite_lgpd') as HTMLInputElement).checked;

        // Cenário de Alerta/Exceção exigido no briefing
        if (!aceite_lgpd) {
            msgDoador.className = 'feedback-msg feedback-error';
            msgDoador.textContent = 'Atenção: É obrigatório aceitar o termo de autorização de dados pessoais.';
            return;
        }

        const response = await fetch(`${API_URL}/doadores`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, cpf, tipo_sanguineo, contato, aceite_lgpd })
        });

        if (response.ok) {
            msgDoador.className = 'feedback-msg feedback-success';
            msgDoador.textContent = 'Doador cadastrado com sucesso!';
            formDoador.reset();
            carregarDoadores();
        } else {
            const err = await response.json();
            msgDoador.className = 'feedback-msg feedback-error';
            msgDoador.textContent = err.erro;
        }
    });

    // Formulário de Coleta (RF02)
    const formColeta = document.getElementById('form-coleta') as HTMLFormElement;
    const msgColeta = document.getElementById('msg-coleta') as HTMLDivElement;

    formColeta.addEventListener('submit', async (e: Event) => {
        e.preventDefault();
        const doador_id = (document.getElementById('select-doador') as HTMLSelectElement).value;
        const volume_ml = (document.getElementById('volume_ml') as HTMLInputElement).value;
        const data_coleta = (document.getElementById('data_coleta') as HTMLInputElement).value;

        const response = await fetch(`${API_URL}/bolsas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ doador_id, volume_ml, data_coleta })
        });

        if (response.ok) {
            msgColeta.className = 'feedback-msg feedback-success';
            msgColeta.textContent = 'Coleta registrada e estoque atualizado!';
            carregarBolsas();
        } else {
            msgColeta.className = 'feedback-msg feedback-error';
            msgColeta.textContent = 'Erro ao registrar coleta.';
        }
    });
}

// Função global para dar baixa na bolsa (RF04)
(window as any).baixarBolsa = async (id: number, motivo: string) => {
    const response = await fetch(`${API_URL}/bolsas/${id}/baixar`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ motivo })
    });

    if (response.ok) {
        carregarBolsas();
    } else {
        const err = await response.json();
        alert(err.erro);
    }
};