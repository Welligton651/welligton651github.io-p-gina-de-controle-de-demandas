# SEMCAS - Sistema de Manutenção de Ar-Condicionado

## 📋 Sobre o Sistema

O SEMCAS é um sistema web completo para gerenciamento de pedidos de manutenção de ar-condicionado. Desenvolvido com tecnologias modernas, oferece uma interface intuitiva e funcionalidades robustas para controle de ordens de serviço.

## ✨ Funcionalidades

### 🎯 Principais Recursos
- **Cadastro de Pedidos**: Formulário completo para novos pedidos de manutenção
- **Gerenciamento CRUD**: Criar, visualizar, atualizar e excluir pedidos
- **Sistema de Filtros**: Visualizar pedidos por status (Todos, Pendentes, Executados)
- **Geração de PDF**: Criação automática de ordens de serviço profissionais
- **Persistência Local**: Dados salvos no navegador (IndexedDB + localStorage)
- **Interface Responsiva**: Funciona perfeitamente em desktop e mobile

### 📊 Campos do Pedido
- Solicitante (obrigatório)
- Telefone (obrigatório)
- Tipo de Equipamento (obrigatório)
- Tipo de Serviço (obrigatório)
- Endereço (obrigatório)
- Descrição do Problema (opcional)

### 🔧 Tipos de Equipamento
- Split
- Janela
- Central
- Cassete
- Piso Teto
- VRF

### 🛠️ Tipos de Serviço
- Manutenção Preventiva
- Manutenção Corretiva
- Instalação
- Limpeza
- Recarga de Gás
- Troca de Filtro

## 🚀 Como Usar

### 1. Abrir o Sistema
- Abra o arquivo `index.html` em qualquer navegador moderno
- O sistema funcionará completamente offline

### 2. Cadastrar Novo Pedido
1. Clique no botão "Novo Pedido"
2. Preencha todos os campos obrigatórios (marcados com *)
3. Clique em "Cadastrar Pedido"
4. O pedido aparecerá na lista automaticamente

### 3. Gerenciar Pedidos
- **Visualizar**: Todos os pedidos aparecem na lista principal
- **Filtrar**: Use os botões "Todos", "Pendentes", "Executados"
- **Executar**: Clique em "Executar" para marcar como concluído
- **Reabrir**: Pedidos executados podem ser reabertos
- **Excluir**: Remove permanentemente o pedido

### 4. Gerar Ordem de Serviço
1. Clique no botão "Ordem de Serviço" de qualquer pedido
2. Um PDF profissional será gerado e baixado automaticamente
3. O PDF contém todas as informações do pedido formatadas

## 🎨 Design e Interface

### Paleta de Cores
- **Azul Primário**: #2563eb (blue-600)
- **Azul Secundário**: #1d4ed8 (blue-700)
- **Azul Escuro**: #1e40af (blue-800)
- **Verde**: #10b981 (green-500/600)
- **Amarelo**: #f59e0b (yellow-500)

### Tipografia
- **Fonte**: Inter (Google Fonts)
- **Pesos**: 300, 400, 500, 600, 700

### Responsividade
- **Mobile First**: Design otimizado para dispositivos móveis
- **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Grid Adaptativo**: Layout se ajusta automaticamente

## 💾 Armazenamento de Dados

### IndexedDB (Principal)
- Banco de dados local no navegador
- Suporte a transações e índices
- Armazenamento ilimitado
- Persistência entre sessões

### localStorage (Fallback)
- Backup automático dos dados
- Compatibilidade com navegadores antigos
- Sincronização automática

### Estrutura dos Dados
```javascript
{
  id: 1,
  solicitante: "João Silva",
  telefone: "(11) 99999-9999",
  tipoEquipamento: "Split",
  tipoServico: "Manutenção Preventiva",
  endereco: "Rua das Flores, 123",
  descricao: "Descrição do problema",
  status: "pendente", // ou "executado"
  dataCriacao: "2025-08-08T14:08:00.000Z",
  dataExecucao: null // ou data de execução
}
```

## 📄 Geração de PDF

### Características do PDF
- **Formato**: A4 profissional
- **Cabeçalho**: Logo SEMCAS com estrela vetorial
- **Seções Organizadas**:
  - Dados do Solicitante
  - Dados do Serviço
  - Descrição do Problema
  - Observações do Técnico
  - Assinaturas
- **Rodapé**: Informações do sistema

### Tecnologia
- **Biblioteca**: jsPDF
- **Desenho Vetorial**: Logo criado matematicamente
- **Cores**: Paleta consistente com o sistema

## 🔧 Tecnologias Utilizadas

### Frontend
- **HTML5**: Estrutura semântica
- **CSS3**: Estilização moderna
- **JavaScript ES6+**: Lógica da aplicação
- **Tailwind CSS**: Framework de estilos

### Bibliotecas
- **jsPDF**: Geração de documentos PDF
- **Google Fonts**: Tipografia Inter

### Armazenamento
- **IndexedDB**: Banco principal
- **localStorage**: Backup e fallback

## 📱 Compatibilidade

### Navegadores Suportados
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Mobile browsers (iOS Safari, Chrome Mobile)

### Recursos Necessários
- JavaScript habilitado
- Suporte a IndexedDB (ou localStorage)
- Suporte a Canvas (para PDF)

## 🛡️ Segurança e Privacidade

- **Dados Locais**: Todas as informações ficam no navegador do usuário
- **Sem Servidor**: Não há transmissão de dados para servidores externos
- **Privacidade Total**: Controle completo sobre os dados

## 🔄 Backup e Recuperação

### Backup Automático
- Sincronização automática entre IndexedDB e localStorage
- Backup criado a cada operação

### Recuperação
- Fallback automático para localStorage em caso de erro
- Dados preservados entre sessões do navegador

## 🎯 Casos de Uso

### Empresas de Manutenção
- Controle de ordens de serviço
- Histórico de atendimentos
- Geração de documentos profissionais

### Técnicos Autônomos
- Organização de chamados
- Controle de status dos serviços
- Documentação para clientes

### Administração Predial
- Gestão de manutenções do prédio
- Controle de fornecedores
- Histórico de serviços

## 📞 Suporte

Para dúvidas ou sugestões sobre o sistema SEMCAS, consulte a documentação técnica ou entre em contato com a equipe de desenvolvimento.

---

**SEMCAS** - Sistema de Manutenção de Ar-Condicionado  
Versão 1.0 - Desenvolvido com ❤️ para facilitar o gerenciamento de manutenções

