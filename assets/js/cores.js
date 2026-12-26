// Cálculos de cor e regras da paleta, sem DOM, para poderem ser testados no Node.
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.Cores = api;
})(typeof self !== 'undefined' ? self : this, function () {
    const TAMANHO_PALETA = 5;
    const LIMITE_HISTORICO = 10;
    const CONTRASTE_AA = 4.5;
    // Abaixo disto a cor é praticamente cinza, e girar o matiz não muda nada visível.
    const CROMA_MINIMO = 16;

    const ehHex = (valor) => typeof valor === 'string' && /^#[0-9A-F]{6}$/i.test(valor);

    // Aceita com ou sem '#'. Devolve '' se for inválido.
    function normalizarHex(texto) {
        const hex = `#${String(texto).trim().replace(/^#/, '')}`.toUpperCase();
        return ehHex(hex) ? hex : '';
    }

    function hexParaRgb(hex) {
        const n = parseInt(hex.slice(1), 16);
        return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 };
    }

    function rgbParaHex(...canais) {
        return `#${canais.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
    }

    // Sem arredondar: h em graus, s e l de 0 a 1.
    function hexParaHsl(hex) {
        const { r, g, b } = hexParaRgb(hex);
        const max = Math.max(r, g, b) / 255;
        const min = Math.min(r, g, b) / 255;
        const d = max - min;
        const l = (max + min) / 2;
        if (d === 0) return { h: 0, s: 0, l };

        const [rn, gn, bn] = [r / 255, g / 255, b / 255];
        let h;
        if (max === rn) h = ((gn - bn) / d + 6) % 6;
        else if (max === gn) h = (bn - rn) / d + 2;
        else h = (rn - gn) / d + 4;

        return { h: h * 60, s: d / (1 - Math.abs(2 * l - 1)), l };
    }

    function hslParaHex(h, s, l) {
        const a = s * Math.min(l, 1 - l);
        const canal = (n) => {
            const k = (n + (((h % 360) + 360) % 360) / 30) % 12;
            return 255 * (l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1));
        };
        return rgbParaHex(canal(0), canal(8), canal(4));
    }

    // ----- Contraste (WCAG 2) -----

    function luminancia(hex) {
        const { r, g, b } = hexParaRgb(hex);
        const canal = (c) => {
            const v = c / 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
    }

    function contraste(hexA, hexB) {
        const [clara, escura] = [luminancia(hexA), luminancia(hexB)].sort((a, b) => b - a);
        return (clara + 0.05) / (escura + 0.05);
    }

    const passaAA = (hexA, hexB) => contraste(hexA, hexB) >= CONTRASTE_AA;

    // Trunca em vez de arredondar: 4,499 não pode aparecer como 4,50.
    function formatarContraste(valor) {
        return (Math.floor(valor * 100 + 1e-9) / 100).toFixed(2).replace('.', ',');
    }

    const melhorTexto = (hex) =>
        contraste(hex, '#FFFFFF') > contraste(hex, '#000000') ? '#FFFFFF' : '#000000';

    // ----- Paletas -----

    const corAleatoria = () => rgbParaHex(...Array.from({ length: 3 }, () => Math.floor(Math.random() * 256)));

    // Do mais claro ao mais escuro, sempre com a cor original. Cores claras ganham
    // mais tons escuros e vice-versa, para que preto e branco também variem.
    function gerarTons(hex, quantidade = TAMANHO_PALETA) {
        const { r, g, b } = hexParaRgb(hex);
        const escuros = Math.round(hexParaHsl(hex).l * (quantidade - 1));
        const claros = quantidade - 1 - escuros;
        const misturar = (alvo, fator) => rgbParaHex(...[r, g, b].map((c) => c + (alvo - c) * fator));

        return [
            ...Array.from({ length: claros }, (_, i) => misturar(255, (claros - i) / (claros + 1))),
            hex,
            ...Array.from({ length: escuros }, (_, i) => misturar(0, (i + 1) / (escuros + 1))),
        ];
    }

    const ehNeutra = (hex) => {
        const { r, g, b } = hexParaRgb(hex);
        return Math.max(r, g, b) - Math.min(r, g, b) < CROMA_MINIMO;
    };

    // A cor base vem primeiro. Cinza, preto e branco variam em tom, não em matiz.
    function gerarPaletaDaBase(hex) {
        if (ehNeutra(hex)) return [hex, ...gerarTons(hex).filter((cor) => cor !== hex)];
        const { h, s, l } = hexParaHsl(hex);
        return [hex, ...[30, 60, -30, -60].map((desvio) => hslParaHex(h + desvio, s, l))];
    }

    // paleta: [{ hex, travada }]. base vazia = cores aleatórias. Cores travadas não mudam de lugar.
    function proximaPaleta(paleta, base) {
        const travadas = paleta.filter((cor) => cor.travada).map((cor) => cor.hex);
        const novas = base ? gerarPaletaDaBase(base).filter((hex) => !travadas.includes(hex)) : [];
        return paleta.map((cor) => (cor.travada ? cor : { hex: novas.shift() ?? corAleatoria(), travada: false }));
    }

    // ----- Histórico -----

    function lerHistorico(json) {
        let dados;
        try {
            dados = JSON.parse(json);
        } catch {
            return [];
        }
        if (!Array.isArray(dados)) return [];
        return dados
            .filter((cores) => Array.isArray(cores) && cores.length === TAMANHO_PALETA && cores.every(ehHex))
            .slice(0, LIMITE_HISTORICO);
    }

    function adicionarAoHistorico(historico, cores) {
        if (historico[0]?.join() === cores.join()) return historico;
        return [cores, ...historico].slice(0, LIMITE_HISTORICO);
    }

    return {
        TAMANHO_PALETA, normalizarHex, hexParaRgb, hexParaHsl, hslParaHex,
        contraste, passaAA, formatarContraste, melhorTexto,
        corAleatoria, gerarTons, gerarPaletaDaBase, proximaPaleta, lerHistorico, adicionarAoHistorico,
    };
});
