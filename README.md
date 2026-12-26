# ClickColor

Ferramenta front-end para geração e exploração de paletas de cores com foco em UX moderna, praticidade e apresentação profissional. O projeto permite gerar paletas aleatórias ou baseadas em código HEX, além de visualizar detalhes, exportar formatos e testar aplicação das cores em um mini preview de site.

---

<div align="center">
  <a href="https://clickcolors.netlify.app/" target="_blank">
    <img src="https://img.shields.io/badge/Acesse_o_Projeto_Online-000?style=for-the-badge&logo=netlify&logoColor=white" alt="Acessar o ClickColor online">
  </a>
</div>

## ✨ Destaques do Projeto

- **Design sofisticado:** fundo com gradiente animado, animações suaves e interface clean.
- **Geração por HEX (HSL):** cria paletas a partir de uma cor base variando o matiz. Cinza, preto e branco variam em tom.
- **Modal interativo completo:** exibe a cor, o contraste com branco e com preto, formatos de exportação e um degradê.
- **Avisos na própria página:** confirmam a cópia ou mostram o código para copiar à mão se o navegador bloquear.
- **Estrutura organizada:** separação em `assets/css` e `assets/js`, facilitando manutenção e evolução.
- **Acessibilidade:** todas as ações funcionam pelo teclado, com foco visível, e as animações respeitam a preferência de movimento reduzido.

---

## ✅ Funcionalidades

- **Geração de paleta aleatória:** cria 5 cores com um clique.
- **Geração baseada em HEX:** recebe uma cor base (`#RRGGBB`) e gera paleta análoga por HSL.
- **Bloqueio de cores (lock):** mantém as cores travadas no lugar enquanto o restante é regenerado, nos dois modos.
- **Atalho de teclado:** pressione **barra de espaço** para gerar nova paleta rapidamente.
- **Histórico de paletas:** guarda no navegador as 10 últimas paletas geradas e permite restaurá-las.
- **Cópia de códigos:** copia HEX e formatos de exportação com feedback visual.
- **Exportação de formatos:** HEX, RGB, HSL e CSS Variable.
- **Preview de aplicação:** o botão “Aplicar no site” testa a cor na navbar, no título ou no botão de um mini site.
- **Análise de contraste:** mostra a razão de contraste com branco e com preto, e se cada uma atinge 4,5:1 (WCAG AA para texto normal).
- **Simulação de daltonismo:** aproximação de Protanopia, Deuteranopia, Tritanopia e Acromatopsia na paleta principal.
- **Degradê:** cinco tons, do mais claro ao mais escuro, incluindo a cor selecionada.
- **Responsividade:** layout adaptado para diferentes tamanhos de tela.

---

## 🧱 Tecnologias e Conceitos

- **HTML5** — estrutura semântica da página.
- **CSS3** — gradientes, animações (`@keyframes`), responsividade e componentes visuais.
- **JavaScript (ES6+)** — manipulação do DOM, geração de cores, regras de contraste e persistência local.
- **UX/UI** — foco em clareza, fluidez e interação intuitiva.

---

## ▶️ Como executar

```bash
git clone https://github.com/PatrickCaramico/ClickColor.git
cd ClickColor
```

Abra o arquivo `index.html` no navegador. Não há nada para instalar.

## 🧪 Testes

Os cálculos de cor ficam em `assets/js/cores.js` e são testados no Node 20 ou mais novo:

```bash
node --test
```

Roteiro manual rápido:

1. Trave duas cores e gere nos modos Aleatória e HEX: as duas continuam no lugar.
2. Gere com `#808080`, `#000000` e `#FFFFFF`: aparecem cinco tons diferentes.
3. Só com o teclado: abra uma cor, copie um formato e feche com `Esc`. O foco volta à cor.
4. Recarregue a página algumas vezes: o histórico não muda.

---

## 📁 Estrutura de Pastas

```text
ClickColor/
├── index.html
├── LICENSE
├── README.md
├── assets/
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── cores.js
│       └── script.js
└── tests/
    └── cores.test.js
```

## 📌 Status

Concluído, em manutenção.

---

## 👨‍💻 Autor

**Patrick Souza**

- GitHub: [Acesse aqui](https://github.com/PatrickCaramico)
- LinkedIn: [Acesse aqui](https://www.linkedin.com/in/patrickcaramico/)
