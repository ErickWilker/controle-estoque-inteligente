# Controle de Estoque Inteligente

App web simples (HTML, CSS e JavaScript puros) para pequenas distribuidoras, autopeças, lojas e empresas que controlam estoque em caderno ou planilha solta — e perdem dinheiro sem perceber.

**Funciona 100% offline, sem internet, sem cadastro e sem custo de servidor.** Os dados ficam salvos no próprio aparelho (localStorage do navegador).

---

## O problema que ele resolve

Estoque é dinheiro parado na prateleira. E é onde a pequena empresa mais perde sem ver:

### 1. Divergência (o que some)
O sistema (ou o caderno) diz que tem 10, a prateleira tem 6. Furto, avaria, saída não lançada, erro de contagem — ninguém sabe onde foi parar.

> **A conta:** uma divergência de só **2%** num estoque de **R$ 200 mil** são **R$ 4.000 sumindo**. Por mês, por ano, sem ninguém perceber.

### 2. Produto parado (o que apodrece no fundo)
Produto que não gira há 30, 60, 90 dias é capital de giro enterrado: não paga conta, não gera lucro e ainda ocupa espaço.

> **A conta:** 15 produtos parados com R$ 800 em custo cada = **R$ 12.000 parados** que poderiam estar no caixa — ou nem deveriam ter sido comprados de novo.

### 3. Ruptura (a venda que vai pro concorrente)
Acabou o item que mais vende e ninguém avisou. O cliente não espera: compra em outro lugar.

O app ataca as três dores na mesma tela: **quanto vale o estoque, o que vai faltar e quanto está parado/sumindo.**

---

## Funcionalidades

- **Cadastro completo de produtos** — nome, código, categoria, custo, preço de venda, quantidade, estoque mínimo e data da última movimentação (com edição e exclusão).
- **Painel do dono** (no topo, em destaque):
  - Valor total em estoque (a custo);
  - Itens em ruptura ou abaixo do mínimo, em **vermelho**;
  - Produtos parados há mais de 30 dias, com o **valor parado em R$**;
  - Total de **perda por divergência** registrada nos inventários.
- **Modo inventário/divergência** — digite a contagem física de um produto e o app calcula na hora a diferença contra o sistema e a **perda em R$**, ajusta o estoque para a contagem real e guarda tudo num **histórico de contagens**.
- **Busca e filtros** por nome/código, categoria e status (OK, abaixo do mínimo, ruptura, parado).
- **Movimentação rápida** — atualize a quantidade de um produto com um clique.
- **Exportar em CSV** — abre direto no Excel/Google Planilhas.
- **Dados de demonstração realistas** (16 produtos de distribuidora/autopeças) já carregados, com botão para **apagar os exemplos e começar do zero** com os produtos reais da empresa.
- **Responsivo** — funciona no celular, no balcão ou no computador do escritório.
- **Dados persistentes** — salvou, fechou, abriu de novo: está tudo lá (localStorage).

---

## Como rodar

1. Abra a pasta do projeto.
2. Dê dois cliques em **`index.html`** — abre no navegador, sem instalar nada.
3. Pronto. Não precisa de internet, servidor nem login.

> Para demonstrar no celular do cliente, basta enviar os 3 arquivos (`index.html`, `style.css`, `app.js`) ou abrir a pasta num pendrive/notebook.

---

## Como demonstrar para um cliente em 2 minutos

**Minuto 1 — o choque (painel):**
Abra o app e aponte para os cartões vermelhos no topo:
> "Isso aqui é o que está **faltando ou abaixo do mínimo** hoje — venda que você pode perder essa semana. E esse número aqui é o **dinheiro parado** em produto que não gira há mais de 30 dias. No seu estoque real, esse valor costuma ser bem maior."

**Minuto 2 — a prova (inventário):**
Escolha um produto qualquer, peça para ele contar na prateleira e digite a contagem no **Modo Inventário**:
> "O sistema dizia X, você contou Y. Essa diferença aqui é **R$ ___ de perda** — e o app registra toda contagem, pra você saber onde está sumindo."

**Fechamento:**
> "Com os seus produtos cadastrados, você enxerga isso todo dia, em 10 segundos, no celular. Eu implanto, cadastro seu estoque e te acompanho todo mês."

**Depois da demonstração:** clique em **"Apagar dados de exemplo"** e cadastre 3 ou 4 produtos reais dele, na frente dele. O painel com os números *dele* é o que fecha a venda.

---

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Estrutura da página |
| `style.css` | Visual (responsivo, alertas em vermelho/amarelo) |
| `app.js` | Toda a lógica: cadastro, painel, inventário, CSV, localStorage |
| `README.md` | Este arquivo |

## Observações técnicas

- Sem nenhuma API externa, biblioteca ou chave paga.
- Datas dos produtos de exemplo são geradas em relação ao dia de hoje, então os alertas de "parado há +30 dias" funcionam em qualquer demonstração.
- Os dados ficam no navegador onde o app é usado. Para "zerar" tudo, basta limpar os dados do site no navegador.
