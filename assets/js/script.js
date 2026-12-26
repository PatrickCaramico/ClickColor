document.addEventListener('DOMContentLoaded', () => {
    const {
        TAMANHO_PALETA, normalizarHex, hexParaRgb, hexParaHsl,
        contraste, passaAA, formatarContraste, melhorTexto,
        corAleatoria, gerarTons, proximaPaleta, lerHistorico, adicionarAoHistorico,
    } = window.Cores;

    const CHAVE_HISTORICO = 'clickcolor_historico';

    // =============================================
    // SELETORES E ESTADO
    // =============================================
    const porId = (id) => document.getElementById(id);

    const paletaContainer    = porId('paleta-container');
    const gerarBtn           = porId('gerar-btn');
    const tipoPaletaSelect   = porId('tipo-paleta');
    const hexWrap            = porId('hex-wrap');
    const hexInput           = porId('hex-input');
    const hexErro            = porId('hex-erro');
    const tituloPaleta       = porId('section-title-paleta');
    const daltonismoSelect   = porId('daltonismo-select');
    const modal              = porId('color-modal');
    const modalContraste     = porId('modal-contraste');
    const historicoContainer = porId('historico-container');
    const previewNav         = porId('preview-nav');
    const previewTitle       = porId('preview-title');
    const previewBtn         = porId('preview-btn');
    const previewTargetBtns  = document.querySelectorAll('.preview-target-btn');

    let paletaAtual = []; // [{ hex, travada }]
    let historico = lerHistorico(localStorage.getItem(CHAVE_HISTORICO));
    let previewTarget = 'nav';

    // =============================================
    // AVISOS E CÓPIA
    // =============================================
    function elemento(tag, classe, texto = '') {
        const el = document.createElement(tag);
        el.className = classe;
        el.textContent = texto;
        if (tag === 'button') el.type = 'button';
        return el;
    }

    // Com o modal aberto, o resto da página fica inerte: o aviso precisa sair dentro dele.
    let avisoTimeout;
    function avisar(mensagem) {
        const aviso = modal.open ? porId('aviso-modal') : porId('aviso-pagina');
        clearTimeout(avisoTimeout);
        document.querySelectorAll('.aviso').forEach((el) => { el.textContent = ''; });
        aviso.textContent = mensagem;
        avisoTimeout = setTimeout(() => { aviso.textContent = ''; }, 3500);
    }

    async function copiar(texto, icone) {
        try {
            await navigator.clipboard.writeText(texto);
        } catch {
            avisar(`Não foi possível copiar. Código: ${texto}`);
            return;
        }
        avisar(`Copiado: ${texto}`);
        icone.textContent = '✔';
        setTimeout(() => { icone.textContent = '📋'; }, 1500);
    }

    function botaoCopiar(classe, texto) {
        const botao = elemento('button', classe);
        const icone = elemento('span', 'icone-copiar', '📋');
        icone.setAttribute('aria-hidden', 'true');
        botao.append(elemento('span', '', texto), icone);
        botao.setAttribute('aria-label', `Copiar ${texto}`);
        botao.addEventListener('click', () => copiar(texto, icone));
        return botao;
    }

    // =============================================
    // CARD DE COR
    // =============================================
    function seloContraste(hex, fundo, nome) {
        const selo = elemento('span', `selo-contraste selo-contraste--${nome}`);
        selo.textContent = `${formatarContraste(contraste(hex, fundo))} ${passaAA(hex, fundo) ? '✔' : '✘'}`;
        return selo;
    }

    const descreverContraste = (hex, fundo, nome) =>
        `${formatarContraste(contraste(hex, fundo))} com ${nome}, ${passaAA(hex, fundo) ? 'passa' : 'não passa'} em AA`;

    function criarCardCor(cor) {
        const { hex } = cor;
        const card = elemento('div', 'color-card');
        card.setAttribute('role', 'group');
        card.setAttribute('aria-label', `Cor ${hex}`);

        const quadrado = elemento('button', 'color-card__square');
        quadrado.style.backgroundColor = hex;
        quadrado.title = 'Ver detalhes';
        quadrado.setAttribute('aria-label', `Ver detalhes de ${hex}. Contraste `
            + `${descreverContraste(hex, '#FFFFFF', 'branco')}; ${descreverContraste(hex, '#000000', 'preto')}`);
        quadrado.append(seloContraste(hex, '#FFFFFF', 'branco'), seloContraste(hex, '#000000', 'preto'));
        quadrado.addEventListener('click', () => abrirModalCor(hex));

        const cadeado = elemento('button', 'color-card__lock');
        const mostrarTrava = () => {
            card.classList.toggle('color-card--locked', cor.travada);
            cadeado.textContent = cor.travada ? '🔒' : '🔓';
            cadeado.title = cor.travada ? 'Destravar cor' : 'Travar cor';
            cadeado.setAttribute('aria-pressed', String(cor.travada));
        };
        cadeado.setAttribute('aria-label', `Travar ${hex}`);
        cadeado.addEventListener('click', () => {
            cor.travada = !cor.travada;
            mostrarTrava();
        });
        mostrarTrava();

        const aplicar = elemento('button', 'color-card__apply', 'Aplicar no site');
        aplicar.setAttribute('aria-label', `Aplicar no site de exemplo: ${hex}`);
        aplicar.addEventListener('click', () => aplicarCorNoPreview(hex));

        card.append(quadrado, cadeado, botaoCopiar('color-card__hex', hex), aplicar);
        return card;
    }

    // =============================================
    // PALETA
    // =============================================
    function mostrarPaleta(paleta, titulo) {
        paletaAtual = paleta;
        tituloPaleta.textContent = titulo;
        paletaContainer.replaceChildren(...paleta.map(criarCardCor));
    }

    function mostrarErroHex(mensagem) {
        hexErro.textContent = mensagem;
        hexInput.setAttribute('aria-invalid', String(mensagem !== ''));
    }

    function gerarPaleta() {
        let base = '';
        if (tipoPaletaSelect.value === 'hex') {
            base = normalizarHex(hexInput.value);
            if (!base) {
                mostrarErroHex('Use o formato #RRGGBB, por exemplo #19A9E4.');
                hexInput.focus();
                return;
            }
            hexInput.value = base;
        }
        mostrarErroHex('');

        mostrarPaleta(proximaPaleta(paletaAtual, base), base ? `Paleta a partir de ${base}` : 'Paleta Aleatória');
        historico = adicionarAoHistorico(historico, paletaAtual.map((cor) => cor.hex));
        try {
            localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
        } catch (erro) {
            console.warn('Histórico não foi salvo neste navegador:', erro);
        }
        renderizarHistorico();
    }

    // =============================================
    // HISTÓRICO
    // =============================================
    function renderizarHistorico() {
        if (historico.length === 0) {
            historicoContainer.replaceChildren(elemento('p', 'historico-vazio', 'Nenhuma paleta gerada ainda.'));
            return;
        }
        historicoContainer.replaceChildren(...historico.map((cores) => {
            const item = elemento('button', 'historico-item');
            item.title = 'Restaurar paleta';
            item.setAttribute('aria-label', `Restaurar paleta ${cores.join(', ')}`);
            item.append(...cores.map((hex) => {
                const amostra = elemento('span', 'historico-item__cor');
                amostra.style.backgroundColor = hex;
                return amostra;
            }));
            item.addEventListener('click', () => {
                mostrarPaleta(cores.map((hex) => ({ hex, travada: false })), 'Paleta Restaurada');
                avisar('Paleta restaurada!');
            });
            return item;
        }));
    }

    // =============================================
    // PREVIEW
    // =============================================
    function aplicarCorNoPreview(hex) {
        if (previewTarget === 'title') {
            previewTitle.style.color = hex;
        } else {
            const alvo = previewTarget === 'nav' ? previewNav : previewBtn;
            alvo.style.background = hex;
            alvo.style.color = melhorTexto(hex);
        }
        const nome = document.querySelector('.preview-target-btn.active').textContent.trim();
        avisar(`${hex} aplicada em: ${nome}`);
    }

    previewTargetBtns.forEach((botao) => {
        botao.addEventListener('click', () => {
            previewTarget = botao.dataset.target;
            previewTargetBtns.forEach((outro) => {
                outro.classList.toggle('active', outro === botao);
                outro.setAttribute('aria-pressed', String(outro === botao));
            });
        });
    });

    // =============================================
    // MODAL (<dialog> cuida de Esc, foco preso e devolução do foco)
    // =============================================
    function linhaContraste(hex, fundo, nome) {
        const passa = passaAA(hex, fundo);
        const linha = elemento('li', `contraste-item contraste-item--${passa ? 'pass' : 'fail'}`);
        linha.textContent = `${passa ? '✔' : '✘'} Com ${nome}: ${formatarContraste(contraste(hex, fundo))}:1, `
            + `${passa ? 'passa' : 'não passa'} em AA`;
        return linha;
    }

    function itemExportacao(rotulo, valor) {
        const item = elemento('div', 'export-item');
        item.append(elemento('span', 'export-item__label', rotulo), botaoCopiar('export-item__value', valor));
        return item;
    }

    function itemDegrade(tom, hex) {
        const item = elemento('div', 'degrade-card');
        const amostra = elemento('div', 'degrade-card__color');
        amostra.style.backgroundColor = tom;
        item.classList.toggle('degrade-card--atual', tom === hex);
        item.append(amostra, botaoCopiar('degrade-card__hex', tom));
        return item;
    }

    function abrirModalCor(hex) {
        porId('modal-selected-color').style.backgroundColor = hex;
        porId('modal-selected-hex').textContent = hex;
        modalContraste.replaceChildren(
            linhaContraste(hex, '#FFFFFF', 'branco'),
            linhaContraste(hex, '#000000', 'preto'),
        );

        const { r, g, b } = hexParaRgb(hex);
        const { h, s, l } = hexParaHsl(hex);
        porId('modal-export-grid').replaceChildren(
            itemExportacao('HEX', hex),
            itemExportacao('RGB', `rgb(${r}, ${g}, ${b})`),
            itemExportacao('HSL', `hsl(${Math.round(h) % 360}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`),
            itemExportacao('CSS Variable', `--color-primary: ${hex};`),
        );
        porId('modal-degrade-container').replaceChildren(...gerarTons(hex).map((tom) => itemDegrade(tom, hex)));

        modal.showModal();
        modal.scrollTop = 0;
    }

    porId('modal-close').addEventListener('click', () => modal.close());
    modal.addEventListener('click', (evento) => { if (evento.target === modal) modal.close(); });

    // =============================================
    // CONTROLES
    // =============================================
    daltonismoSelect.addEventListener('change', () => {
        const tipo = daltonismoSelect.value;
        paletaContainer.style.filter = tipo === 'none' ? '' : `url(#filtro-${tipo})`;
    });

    tipoPaletaSelect.addEventListener('change', () => {
        const usaHex = tipoPaletaSelect.value === 'hex';
        hexWrap.hidden = !usaHex;
        mostrarErroHex('');
        gerarBtn.querySelector('.button__icon').textContent = usaHex ? '🎨' : '🎲';
    });

    hexInput.addEventListener('input', () => {
        const digitos = hexInput.value.replace(/[^0-9A-Fa-f]/g, '').slice(0, 6);
        hexInput.value = digitos ? `#${digitos.toUpperCase()}` : '';
        mostrarErroHex('');
    });
    hexInput.addEventListener('keydown', (evento) => { if (evento.key === 'Enter') gerarPaleta(); });

    gerarBtn.addEventListener('click', gerarPaleta);

    // Espaço gera uma paleta, exceto quando já tem função no elemento em foco.
    document.addEventListener('keydown', (evento) => {
        if (evento.code !== 'Space' || evento.repeat || modal.open) return;
        if (evento.target.closest('input, select, textarea, button, a')) return;
        evento.preventDefault();
        gerarPaleta();
    });

    // =============================================
    // INICIALIZAÇÃO (a paleta inicial não entra no histórico)
    // =============================================
    renderizarHistorico();
    mostrarPaleta(
        Array.from({ length: TAMANHO_PALETA }, () => ({ hex: corAleatoria(), travada: false })),
        'Paleta Aleatória',
    );
});
