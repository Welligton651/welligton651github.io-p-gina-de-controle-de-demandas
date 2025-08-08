/**
 * Classe DatabaseSemcas - Sistema de Persistência
 * Utiliza IndexedDB como banco principal e localStorage como fallback
 */
class DatabaseSemcas {
    constructor() {
        this.dbName = 'SemcasDB';
        this.version = 1;
        this.db = null;
        this.storeName = 'pedidos';
    }

    /**
     * Inicializa o banco de dados IndexedDB
     */
    async initDB() {
        return new Promise((resolve, reject) => {
            try {
                const request = indexedDB.open(this.dbName, this.version);

                request.onerror = () => {
                    console.warn('Erro ao abrir IndexedDB, usando localStorage como fallback');
                    this.useLocalStorageFallback();
                    resolve(true);
                };

                request.onsuccess = (event) => {
                    this.db = event.target.result;
                    console.log('IndexedDB inicializado com sucesso');
                    resolve(true);
                };

                request.onupgradeneeded = (event) => {
                    const db = event.target.result;
                    
                    // Criar object store para pedidos
                    if (!db.objectStoreNames.contains(this.storeName)) {
                        const store = db.createObjectStore(this.storeName, { 
                            keyPath: 'id', 
                            autoIncrement: true 
                        });
                        
                        // Criar índices
                        store.createIndex('status', 'status', { unique: false });
                        store.createIndex('cliente', 'solicitante', { unique: false });
                        store.createIndex('dataCriacao', 'dataCriacao', { unique: false });
                    }
                };
            } catch (error) {
                console.warn('IndexedDB não suportado, usando localStorage');
                this.useLocalStorageFallback();
                resolve(true);
            }
        });
    }

    /**
     * Configura fallback para localStorage
     */
    useLocalStorageFallback() {
        this.db = null;
        console.log('Usando localStorage como sistema de persistência');
    }

    /**
     * Salva um novo pedido
     */
    async salvarPedido(pedido) {
        try {
            if (this.db) {
                return await this.salvarPedidoIndexedDB(pedido);
            } else {
                return this.salvarPedidoLocalStorage(pedido);
            }
        } catch (error) {
            console.error('Erro ao salvar pedido:', error);
            // Fallback para localStorage em caso de erro
            return this.salvarPedidoLocalStorage(pedido);
        }
    }

    /**
     * Salva pedido no IndexedDB
     */
    async salvarPedidoIndexedDB(pedido) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.add(pedido);

            request.onsuccess = () => {
                pedido.id = request.result;
                this.salvarBackupLocal();
                resolve(pedido);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    /**
     * Salva pedido no localStorage
     */
    salvarPedidoLocalStorage(pedido) {
        const pedidos = this.obterPedidosLocalStorage();
        const proximoId = this.obterProximoId(pedidos);
        
        pedido.id = proximoId;
        pedidos.push(pedido);
        
        localStorage.setItem('semcas_pedidos', JSON.stringify(pedidos));
        return pedido;
    }

    /**
     * Obtém todos os pedidos
     */
    async obterTodosPedidos() {
        try {
            if (this.db) {
                return await this.obterPedidosIndexedDB();
            } else {
                return this.obterPedidosLocalStorage();
            }
        } catch (error) {
            console.error('Erro ao obter pedidos:', error);
            return this.obterPedidosLocalStorage();
        }
    }

    /**
     * Obtém pedidos do IndexedDB
     */
    async obterPedidosIndexedDB() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readonly');
            const store = transaction.objectStore(this.storeName);
            const request = store.getAll();

            request.onsuccess = () => {
                resolve(request.result || []);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    /**
     * Obtém pedidos do localStorage
     */
    obterPedidosLocalStorage() {
        try {
            const pedidos = localStorage.getItem('semcas_pedidos');
            return pedidos ? JSON.parse(pedidos) : [];
        } catch (error) {
            console.error('Erro ao ler localStorage:', error);
            return [];
        }
    }

    /**
     * Atualiza um pedido existente
     */
    async atualizarPedido(pedido) {
        try {
            if (this.db) {
                return await this.atualizarPedidoIndexedDB(pedido);
            } else {
                return this.atualizarPedidoLocalStorage(pedido);
            }
        } catch (error) {
            console.error('Erro ao atualizar pedido:', error);
            return this.atualizarPedidoLocalStorage(pedido);
        }
    }

    /**
     * Atualiza pedido no IndexedDB
     */
    async atualizarPedidoIndexedDB(pedido) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.put(pedido);

            request.onsuccess = () => {
                this.salvarBackupLocal();
                resolve(pedido);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    /**
     * Atualiza pedido no localStorage
     */
    atualizarPedidoLocalStorage(pedido) {
        const pedidos = this.obterPedidosLocalStorage();
        const index = pedidos.findIndex(p => p.id === pedido.id);
        
        if (index !== -1) {
            pedidos[index] = pedido;
            localStorage.setItem('semcas_pedidos', JSON.stringify(pedidos));
        }
        
        return pedido;
    }

    /**
     * Exclui um pedido
     */
    async excluirPedido(id) {
        try {
            if (this.db) {
                return await this.excluirPedidoIndexedDB(id);
            } else {
                return this.excluirPedidoLocalStorage(id);
            }
        } catch (error) {
            console.error('Erro ao excluir pedido:', error);
            return this.excluirPedidoLocalStorage(id);
        }
    }

    /**
     * Exclui pedido do IndexedDB
     */
    async excluirPedidoIndexedDB(id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([this.storeName], 'readwrite');
            const store = transaction.objectStore(this.storeName);
            const request = store.delete(id);

            request.onsuccess = () => {
                this.salvarBackupLocal();
                resolve(true);
            };

            request.onerror = () => {
                reject(request.error);
            };
        });
    }

    /**
     * Exclui pedido do localStorage
     */
    excluirPedidoLocalStorage(id) {
        const pedidos = this.obterPedidosLocalStorage();
        const pedidosFiltrados = pedidos.filter(p => p.id !== id);
        
        localStorage.setItem('semcas_pedidos', JSON.stringify(pedidosFiltrados));
        return true;
    }

    /**
     * Salva backup no localStorage
     */
    async salvarBackupLocal() {
        try {
            if (this.db) {
                const pedidos = await this.obterPedidosIndexedDB();
                localStorage.setItem('semcas_backup', JSON.stringify(pedidos));
            }
        } catch (error) {
            console.error('Erro ao salvar backup:', error);
        }
    }

    /**
     * Obtém próximo ID disponível
     */
    obterProximoId(pedidos) {
        if (pedidos.length === 0) return 1;
        return Math.max(...pedidos.map(p => p.id || 0)) + 1;
    }

    /**
     * Limpa todos os dados (para testes)
     */
    async limparDados() {
        try {
            if (this.db) {
                const transaction = this.db.transaction([this.storeName], 'readwrite');
                const store = transaction.objectStore(this.storeName);
                await store.clear();
            }
            
            localStorage.removeItem('semcas_pedidos');
            localStorage.removeItem('semcas_backup');
            
            console.log('Dados limpos com sucesso');
        } catch (error) {
            console.error('Erro ao limpar dados:', error);
        }
    }
}

