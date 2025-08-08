/**
 * Aplicação Principal SEMCAS
 * Sistema de Manutenção de Ar-Condicionado
 */

// Variáveis globais
let database;
let pedidos = [];
let filtroAtual = 'todos';

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', async function() {
    try {
        // Inicializar banco de dados
        database = new DatabaseSemcas();
        await database.initDB();
        
        // Carregar dados existentes
        await carregarDados();
        
        // Configurar event listeners
        configurarEventListeners();
        
        // Atualizar interface
        atualizarLista();
        atualizarContadores();
        
        console.log('Sistema SEMCAS inicializado com sucesso');
    } catch (error) {
        console.error('Erro ao inicializar sistema:', error);
        exibirMensagem('Erro ao inicializar sistema', 'erro');
    }
});

/**
 * Configura todos os event listeners
 */
function configurarEventListeners() {
    // Botão Novo Pedido
    document.getElementById('btnNovoPedido').addEventListener('click', toggleFormulario);
    
    // Botão Cancelar
    document.getElementById('btnCancelar').addEventListener('click', ocultarFormulario);
    
    // Formulário de pedido
    document.getElementById('formPedido').addEventListener('submit', salvarPedido);
    
    // Botões de filtro
    document.getElementById('btnTodos').addEventListener('click', () => filtrarPedidos('todos'));
    document.getElementById('btnPendentes').addEventListener('click', () => filtrarPedidos('pendentes'));
    document.getElementById('btnExecutados').addEventListener('click', () => filtrarPedidos('executados'));
}

/**
 * Carrega dados do banco
 */
async function carregarDados() {
    try {
        pedidos = await database.obterTodosPedidos();
        console.log(`${pedidos.length} pedidos carregados`);
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        pedidos = [];
    }
}

/**
 * Salva novo pedido
 */
async function salvarPedido(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const novoPedido = {
            solicitante: formData.get('solicitante'),
            telefone: formData.get('telefone'),
            tipoEquipamento: formData.get('tipoEquipamento'),
            tipoServico: formData.get('tipoServico'),
            endereco: formData.get('endereco'),
            descricao: formData.get('descricao') || '',
            status: 'pendente',
            dataCriacao: new Date().toISOString(),
            dataExecucao: null
        };
        
        // Validar campos obrigatórios
        if (!novoPedido.solicitante || !novoPedido.telefone || !novoPedido.tipoEquipamento || 
            !novoPedido.tipoServico || !novoPedido.endereco) {
            exibirMensagem('Preencha todos os campos obrigatórios', 'erro');
            return;
        }
        
        // Salvar no banco
        const pedidoSalvo = await database.salvarPedido(novoPedido);
        
        // Atualizar array local
        pedidos.push(pedidoSalvo);
        
        // Atualizar interface
        atualizarLista();
        atualizarContadores();
        
        // Limpar formulário e ocultar
        event.target.reset();
        ocultarFormulario();
        
        exibirMensagem('Pedido cadastrado com sucesso!', 'sucesso');
        
    } catch (error) {
        console.error('Erro ao salvar pedido:', error);
        exibirMensagem('Erro ao salvar pedido', 'erro');
    }
}

/**
 * Atualiza a lista de pedidos na interface
 */
function atualizarLista() {
    const container = document.getElementById('listaPedidos');
    
    // Filtrar pedidos conforme filtro atual
    const pedidosFiltrados = filtrarPedidosArray(pedidos, filtroAtual);
    
    if (pedidosFiltrados.length === 0) {
        container.innerHTML = `
            <div class="lista-vazia">
                <svg class="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                </svg>
                <h3 class="text-lg font-medium text-gray-900 mb-2">Nenhum pedido encontrado</h3>
                <p class="text-gray-500">Não há pedidos ${filtroAtual === 'todos' ? '' : filtroAtual} no momento.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = pedidosFiltrados.map(pedido => criarCardPedido(pedido)).join('');
}

/**
 * Cria HTML do card de pedido
 */
function criarCardPedido(pedido) {
    const statusBadge = pedido.status === 'executado' 
        ? '<span class="badge executado">Executado</span>'
        : '<span class="badge pendente">Pendente</span>';
    
    const dataExecucao = pedido.dataExecucao 
        ? `<p class="text-sm text-gray-600"><strong>Executado em:</strong> ${formatarData(pedido.dataExecucao)}</p>`
        : '';
    
    const botaoExecutar = pedido.status === 'executado'
        ? `<button onclick="reabrirPedido(${pedido.id})" class="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
             Reabrir
           </button>`
        : `<button onclick="executarPedido(${pedido.id})" class="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300">
             Executar
           </button>`;
    
    return `
        <div class="pedido-card p-6 hover:bg-gray-50 transition-colors duration-300 fade-in">
            <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                <!-- Conteúdo Principal -->
                <div class="flex-1 mb-4 lg:mb-0">
                    <div class="flex items-center space-x-3 mb-3">
                        <span class="badge cliente">OS #${pedido.id}</span>
                        ${statusBadge}
                        <span class="text-sm text-gray-500">${formatarData(pedido.dataCriacao)}</span>
                    </div>
                    
                    <h3 class="text-lg font-semibold text-gray-900 mb-2">${pedido.solicitante}</h3>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                            <p><strong>Telefone:</strong> ${pedido.telefone}</p>
                            <p><strong>Equipamento:</strong> ${pedido.tipoEquipamento}</p>
                        </div>
                        <div>
                            <p><strong>Serviço:</strong> ${pedido.tipoServico}</p>
                            <p><strong>Endereço:</strong> ${pedido.endereco}</p>
                        </div>
                    </div>
                    
                    ${pedido.descricao ? `<p class="mt-3 text-sm text-gray-600"><strong>Descrição:</strong> ${pedido.descricao}</p>` : ''}
                    ${dataExecucao}
                </div>
                
                <!-- Ações -->
                <div class="acoes-pedido flex flex-col space-y-2 lg:ml-6">
                    <button onclick="gerarOrdemServico(${pedido.id})" class="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center space-x-2">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                        </svg>
                        <span>Ordem de Serviço</span>
                    </button>
                    
                    ${botaoExecutar}
                    
                    <button onclick="excluirPedido(${pedido.id})" class="bg-gradient-to-r from-blue-700 to-blue-800 hover:from-blue-800 hover:to-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center space-x-2">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                        </svg>
                        <span>Excluir</span>
                    </button>
                </div>
            </div>
        </div>
    `;
}

/**
 * Filtra array de pedidos
 */
function filtrarPedidosArray(pedidos, filtro) {
    switch (filtro) {
        case 'pendentes':
            return pedidos.filter(p => p.status === 'pendente');
        case 'executados':
            return pedidos.filter(p => p.status === 'executado');
        default:
            return pedidos;
    }
}

/**
 * Aplica filtro aos pedidos
 */
function filtrarPedidos(tipo) {
    filtroAtual = tipo;
    
    // Atualizar estados visuais dos botões
    document.querySelectorAll('.filtro-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const btnAtivo = document.getElementById(`btn${tipo.charAt(0).toUpperCase() + tipo.slice(1)}`);
    if (btnAtivo) {
        btnAtivo.classList.add('active');
    }
    
    // Atualizar lista
    atualizarLista();
}

/**
 * Executa um pedido
 */
async function executarPedido(id) {
    if (!confirm('Confirma a execução deste pedido?')) return;
    
    try {
        const pedido = pedidos.find(p => p.id === id);
        if (!pedido) return;
        
        pedido.status = 'executado';
        pedido.dataExecucao = new Date().toISOString();
        
        await database.atualizarPedido(pedido);
        
        atualizarLista();
        atualizarContadores();
        
        exibirMensagem('Pedido executado com sucesso!', 'sucesso');
    } catch (error) {
        console.error('Erro ao executar pedido:', error);
        exibirMensagem('Erro ao executar pedido', 'erro');
    }
}

/**
 * Reabre um pedido executado
 */
async function reabrirPedido(id) {
    if (!confirm('Confirma a reabertura deste pedido?')) return;
    
    try {
        const pedido = pedidos.find(p => p.id === id);
        if (!pedido) return;
        
        pedido.status = 'pendente';
        pedido.dataExecucao = null;
        
        await database.atualizarPedido(pedido);
        
        atualizarLista();
        atualizarContadores();
        
        exibirMensagem('Pedido reaberto com sucesso!', 'sucesso');
    } catch (error) {
        console.error('Erro ao reabrir pedido:', error);
        exibirMensagem('Erro ao reabrir pedido', 'erro');
    }
}

/**
 * Exclui um pedido
 */
async function excluirPedido(id) {
    if (!confirm('Confirma a exclusão deste pedido? Esta ação não pode ser desfeita.')) return;
    
    try {
        await database.excluirPedido(id);
        
        // Remover do array local
        pedidos = pedidos.filter(p => p.id !== id);
        
        atualizarLista();
        atualizarContadores();
        
        exibirMensagem('Pedido excluído com sucesso!', 'sucesso');
    } catch (error) {
        console.error('Erro ao excluir pedido:', error);
        exibirMensagem('Erro ao excluir pedido', 'erro');
    }
}

/**
 * Gera ordem de serviço em PDF
 */
function gerarOrdemServico(id) {
    try {
        const pedido = pedidos.find(p => p.id === id);
        if (!pedido) {
            exibirMensagem('Pedido não encontrado', 'erro');
            return;
        }
        
        const sucesso = gerarPDF(pedido);
        if (sucesso) {
            exibirMensagem('Ordem de serviço gerada com sucesso!', 'sucesso');
        } else {
            exibirMensagem('Erro ao gerar ordem de serviço', 'erro');
        }
    } catch (error) {
        console.error('Erro ao gerar OS:', error);
        exibirMensagem('Erro ao gerar ordem de serviço', 'erro');
    }
}

/**
 * Atualiza contadores
 */
function atualizarContadores() {
    const total = pedidos.length;
    document.getElementById('totalPedidos').textContent = total;
}

/**
 * Toggle do formulário
 */
function toggleFormulario() {
    const form = document.getElementById('formNovoPedido');
    if (form.classList.contains('hidden')) {
        exibirFormulario();
    } else {
        ocultarFormulario();
    }
}

/**
 * Exibe formulário
 */
function exibirFormulario() {
    const form = document.getElementById('formNovoPedido');
    form.classList.remove('hidden');
    form.classList.add('fade-in');
    
    // Focar no primeiro campo
    setTimeout(() => {
        document.getElementById('solicitante').focus();
    }, 100);
}

/**
 * Oculta formulário
 */
function ocultarFormulario() {
    const form = document.getElementById('formNovoPedido');
    form.classList.add('hidden');
    
    // Limpar formulário
    document.getElementById('formPedido').reset();
}

/**
 * Exibe mensagem de feedback
 */
function exibirMensagem(texto, tipo = 'info') {
    const container = document.getElementById('mensagens');
    
    const mensagem = document.createElement('div');
    mensagem.className = `mensagem ${tipo}`;
    mensagem.textContent = texto;
    
    container.appendChild(mensagem);
    
    // Remover após 3 segundos
    setTimeout(() => {
        if (mensagem.parentNode) {
            mensagem.parentNode.removeChild(mensagem);
        }
    }, 3000);
}

/**
 * Formata data para exibição
 */
function formatarData(dataISO) {
    if (!dataISO) return '';
    
    const data = new Date(dataISO);
    return data.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Funções utilitárias globais para debug
window.semcasDebug = {
    limparDados: () => database.limparDados(),
    obterPedidos: () => pedidos,
    recarregarDados: carregarDados
};

