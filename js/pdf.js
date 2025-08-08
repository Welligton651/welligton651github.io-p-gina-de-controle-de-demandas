/**
 * Módulo de Geração de PDF - Ordem de Serviço
 * Utiliza jsPDF para criar documentos profissionais
 */

/**
 * Gera PDF da Ordem de Serviço
 */
function gerarPDF(pedido) {
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Configurações de cores (RGB)
        const cores = {
            azulPrimario: [37, 99, 235],
            azulSecundario: [29, 78, 216],
            azulClaro: [219, 234, 254],
            cinzaTexto: [75, 85, 99],
            branco: [255, 255, 255]
        };

        let yPosition = 20;

        // === CABEÇALHO ===
        desenharCabecalho(doc, cores, pedido);
        yPosition = 70;

        // === TÍTULO CENTRAL ===
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...cores.azulPrimario);
        doc.text('ORDEM DE SERVIÇO', 105, yPosition, { align: 'center' });
        yPosition += 20;

        // === DADOS DO SOLICITANTE ===
        yPosition = desenharSecao(doc, cores, 'DADOS DO SOLICITANTE', yPosition);
        yPosition += 5;
        
        // Grid 2 colunas
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...cores.cinzaTexto);
        
        doc.text('Solicitante:', 20, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(pedido.solicitante || '', 50, yPosition);
        
        doc.setFont('helvetica', 'normal');
        doc.text('Telefone:', 120, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(pedido.telefone || '', 145, yPosition);
        yPosition += 10;
        
        doc.setFont('helvetica', 'normal');
        doc.text('Endereço:', 20, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(pedido.endereco || '', 45, yPosition);
        yPosition += 20;

        // === DADOS DO SERVIÇO ===
        yPosition = desenharSecao(doc, cores, 'DADOS DO SERVIÇO', yPosition);
        yPosition += 5;
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...cores.cinzaTexto);
        
        doc.text('Equipamento:', 20, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(pedido.tipoEquipamento || '', 55, yPosition);
        
        doc.setFont('helvetica', 'normal');
        doc.text('Tipo de Serviço:', 120, yPosition);
        doc.setFont('helvetica', 'bold');
        doc.text(pedido.tipoServico || '', 160, yPosition);
        yPosition += 10;
        
        doc.setFont('helvetica', 'normal');
        doc.text('Status:', 20, yPosition);
        doc.setFont('helvetica', 'bold');
        const statusTexto = pedido.status === 'executado' ? 'EXECUTADO' : 'PENDENTE';
        doc.text(statusTexto, 40, yPosition);
        
        if (pedido.dataExecucao) {
            doc.setFont('helvetica', 'normal');
            doc.text('Data Execução:', 120, yPosition);
            doc.setFont('helvetica', 'bold');
            doc.text(formatarDataPDF(pedido.dataExecucao), 160, yPosition);
        }
        yPosition += 20;

        // === DESCRIÇÃO DO PROBLEMA ===
        yPosition = desenharSecao(doc, cores, 'DESCRIÇÃO DO PROBLEMA', yPosition);
        yPosition += 5;
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...cores.cinzaTexto);
        
        const descricao = pedido.descricao || 'Não informado';
        const linhasDescricao = doc.splitTextToSize(descricao, 170);
        doc.text(linhasDescricao, 20, yPosition);
        yPosition += (linhasDescricao.length * 5) + 15;

        // === OBSERVAÇÕES DO TÉCNICO ===
        yPosition = desenharSecao(doc, cores, 'OBSERVAÇÕES DO TÉCNICO', yPosition);
        yPosition += 10;
        
        // 4 linhas em branco
        for (let i = 0; i < 4; i++) {
            doc.line(20, yPosition, 190, yPosition);
            yPosition += 8;
        }
        yPosition += 10;

        // === ASSINATURAS ===
        yPosition = desenharSecao(doc, cores, 'ASSINATURAS', yPosition);
        yPosition += 15;
        
        // Campos lado a lado
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(...cores.cinzaTexto);
        
        // Solicitante
        doc.line(20, yPosition, 90, yPosition);
        doc.text('Solicitante', 20, yPosition + 5);
        
        // Executor
        doc.line(120, yPosition, 190, yPosition);
        doc.text('Técnico Responsável', 120, yPosition + 5);
        yPosition += 15;
        
        // Data de execução centralizada
        doc.line(70, yPosition, 140, yPosition);
        doc.text('Data: ___/___/______', 85, yPosition + 5);

        // === RODAPÉ ===
        desenharRodape(doc, cores);

        // Salvar PDF
        const nomeArquivo = `OS_${pedido.id}_${pedido.solicitante.replace(/\s+/g, '_')}.pdf`;
        doc.save(nomeArquivo);
        
        return true;
    } catch (error) {
        console.error('Erro ao gerar PDF:', error);
        return false;
    }
}

/**
 * Desenha o cabeçalho do PDF
 */
function desenharCabecalho(doc, cores, pedido) {
    // Fundo azul do cabeçalho
    doc.setFillColor(...cores.azulPrimario);
    doc.rect(0, 0, 210, 45, 'F');
    
    // Logo - Estrela vetorial
    desenharLogoEstrela(doc, 25, 22);
    
    // Título SEMCAS
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...cores.branco);
    doc.text('SEMCAS', 45, 20);
    
    // Subtítulo
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('MANUTENÇÃO DE AR-CONDICIONADO', 45, 28);
    
    // Número da OS e data (canto direito)
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`OS Nº: ${pedido.id}`, 150, 20);
    doc.setFont('helvetica', 'normal');
    doc.text(`Data: ${formatarDataPDF(pedido.dataCriacao)}`, 150, 28);
}

/**
 * Desenha logo da estrela vetorial
 */
function desenharLogoEstrela(doc, x, y) {
    const raioExterno = 5;
    const raioInterno = 2;
    const pontos = 8;
    
    // Fundo circular
    doc.setFillColor(96, 165, 250); // blue-400
    doc.circle(x, y, raioExterno + 2, 'F');
    
    // Estrela de 8 pontas
    doc.setFillColor(37, 99, 235); // blue-600
    
    const pontosEstrela = [];
    for (let i = 0; i < pontos * 2; i++) {
        const angulo = (i * Math.PI) / pontos - Math.PI / 2;
        const raio = i % 2 === 0 ? raioExterno : raioInterno;
        const px = x + Math.cos(angulo) * raio;
        const py = y + Math.sin(angulo) * raio;
        pontosEstrela.push([px, py]);
    }
    
    // Desenhar polígono da estrela
    doc.setDrawColor(37, 99, 235);
    doc.setFillColor(37, 99, 235);
    
    let path = `M ${pontosEstrela[0][0]} ${pontosEstrela[0][1]}`;
    for (let i = 1; i < pontosEstrela.length; i++) {
        path += ` L ${pontosEstrela[i][0]} ${pontosEstrela[i][1]}`;
    }
    path += ' Z';
    
    // Círculo central branco
    doc.setFillColor(255, 255, 255);
    doc.circle(x, y, 1, 'F');
    
    // Pontos decorativos
    for (let i = 0; i < pontos; i++) {
        const angulo = (i * 2 * Math.PI) / pontos - Math.PI / 2;
        const px = x + Math.cos(angulo) * (raioExterno - 1);
        const py = y + Math.sin(angulo) * (raioExterno - 1);
        doc.circle(px, py, 0.4, 'F');
    }
}

/**
 * Desenha uma seção com fundo azul
 */
function desenharSecao(doc, cores, titulo, yPosition) {
    // Fundo azul claro
    doc.setFillColor(...cores.azulClaro);
    doc.rect(15, yPosition - 5, 180, 12, 'F');
    
    // Título da seção
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...cores.azulPrimario);
    doc.text(titulo, 20, yPosition + 3);
    
    return yPosition + 15;
}

/**
 * Desenha o rodapé do PDF
 */
function desenharRodape(doc, cores) {
    const yRodape = 280;
    
    // Fundo azul do rodapé
    doc.setFillColor(...cores.azulPrimario);
    doc.rect(0, yRodape, 210, 17, 'F');
    
    // Texto do rodapé
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...cores.branco);
    doc.text('SEMCAS - Sistema de Manutenção de Ar-Condicionado', 105, yRodape + 8, { align: 'center' });
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Documento gerado automaticamente pelo sistema', 105, yRodape + 13, { align: 'center' });
}

/**
 * Formata data para exibição no PDF
 */
function formatarDataPDF(data) {
    if (!data) return '';
    
    const dataObj = new Date(data);
    return dataObj.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

/**
 * Gera número da OS baseado no ID e data
 */
function gerarNumeroOS(pedido) {
    const ano = new Date(pedido.dataCriacao).getFullYear();
    return `${String(pedido.id).padStart(4, '0')}/${ano}`;
}

