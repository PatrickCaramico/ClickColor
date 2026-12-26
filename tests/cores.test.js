const test = require('node:test');
const assert = require('node:assert/strict');
const c = require('../assets/js/cores.js');

const HEX = /^#[0-9A-F]{6}$/;
const cinzas = Array.from({ length: 256 }, (_, i) => `#${i.toString(16).padStart(2, '0').repeat(3)}`.toUpperCase());
const aleatorias = Array.from({ length: 2000 }, c.corAleatoria);
const distintas = (cores) => new Set(cores).size === 5 && cores.every((hex) => HEX.test(hex));

test('contraste bate com os valores de referência da WCAG', () => {
    const casos = [
        ['#000000', '#FFFFFF', '21,00'], ['#FFFFFF', '#FFFFFF', '1,00'],
        ['#777777', '#FFFFFF', '4,47'], ['#767676', '#FFFFFF', '4,54'],
        ['#FF0000', '#FFFFFF', '3,99'], ['#FF0000', '#000000', '5,25'], ['#0000FF', '#FFFFFF', '8,59'],
    ];
    for (const [a, b, esperado] of casos) assert.equal(c.formatarContraste(c.contraste(a, b)), esperado, `${a} ${b}`);
});

test('AA depende do fundo: #777777 falha no branco e passa no preto', () => {
    assert.equal(c.passaAA('#777777', '#FFFFFF'), false);
    assert.equal(c.passaAA('#767676', '#FFFFFF'), true);
    assert.equal(c.passaAA('#777777', '#000000'), true);
});

test('o valor exibido nunca contradiz o resultado AA', () => {
    for (const hex of [...cinzas, ...aleatorias]) {
        const exibido = Number(c.formatarContraste(c.contraste(hex, '#FFFFFF')).replace(',', '.'));
        assert.equal(exibido >= 4.5, c.passaAA(hex, '#FFFFFF'), hex);
    }
});

test('qualquer base gera cinco cores distintas, começando por ela', () => {
    for (const hex of ['#808080', '#000000', '#FFFFFF', '#010000', '#FFFFFE', ...cinzas, ...aleatorias]) {
        const paleta = c.gerarPaletaDaBase(hex);
        assert.ok(distintas(paleta), `${hex}: ${paleta}`);
        assert.equal(paleta[0], hex);
    }
});

test('degradê tem cinco tons, contém a cor e vai do claro ao escuro', () => {
    for (const hex of [...cinzas, ...aleatorias]) {
        const tons = c.gerarTons(hex);
        assert.ok(distintas(tons) && tons.includes(hex), `${hex}: ${tons}`);
        const luz = tons.map((tom) => c.contraste(tom, '#000000'));
        assert.deepEqual(luz, [...luz].sort((a, b) => b - a), hex);
    }
});

test('HSL ida e volta preserva a cor', () => {
    for (const hex of aleatorias) {
        const { h, s, l } = c.hexParaHsl(hex);
        assert.equal(c.hslParaHex(h, s, l), hex);
    }
});

test('cores travadas ficam no lugar nos dois modos', () => {
    const inicial = ['#111111', '#222222', '#333333', '#444444', '#555555']
        .map((hex, i) => ({ hex, travada: i === 0 || i === 3 }));
    for (const base of ['', '#19A9E4']) {
        const nova = c.proximaPaleta(inicial, base);
        assert.deepEqual([nova[0], nova[3]], [inicial[0], inicial[3]]);
        assert.deepEqual(nova.map((cor) => cor.travada), [true, false, false, true, false]);
        assert.notEqual(nova[1].hex, '#222222');
    }
    assert.equal(c.proximaPaleta(inicial, '#19A9E4')[1].hex, '#19A9E4');
});

test('base já travada não aparece duas vezes', () => {
    const inicial = c.gerarPaletaDaBase('#19A9E4').map((hex, i) => ({ hex, travada: i === 0 }));
    assert.ok(distintas(c.proximaPaleta(inicial, '#19A9E4').map((cor) => cor.hex)));
});

test('histórico corrompido vira lista vazia e entradas inválidas são ignoradas', () => {
    const boa = ['#111111', '#222222', '#333333', '#444444', '#555555'];
    for (const json of [null, '', '{quebrado', '{}', '5', 'null', '[1,null,["#FFF"],["a","b","c","d","e"]]']) {
        assert.deepEqual(c.lerHistorico(json), [], String(json));
    }
    assert.deepEqual(c.lerHistorico(JSON.stringify([boa, 'x', Array(12).fill(boa)[0]])), [boa, boa]);
});

test('histórico guarda dez paletas e não repete a última', () => {
    let historico = [];
    for (let i = 0; i < 12; i++) historico = c.adicionarAoHistorico(historico, [`#00000${i % 10}`, `${i}`]);
    assert.equal(historico.length, 10);
    assert.equal(c.adicionarAoHistorico(historico, [...historico[0]]), historico);
});

test('HEX digitado é normalizado ou recusado', () => {
    assert.equal(c.normalizarHex(' 19a9e4 '), '#19A9E4');
    for (const texto of ['', '#', '#FFF', '#GGGGGG', '##19A9E', '#19A9E4F']) assert.equal(c.normalizarHex(texto), '', texto);
});
