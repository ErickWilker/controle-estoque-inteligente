"use strict";

/* ============================================================
   Controle de Estoque Inteligente
   100% offline — dados salvos em localStorage, sem API externa.
   ============================================================ */

var CHAVE_PRODUTOS = "cei_produtos_v1";
var CHAVE_HISTORICO = "cei_historico_v1";

/* ---------- utilidades ---------- */

function hojeISO() {
  var d = new Date();
  return d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
}

function diasAtrasISO(dias) {
  var d = new Date();
  d.setDate(d.getDate() - dias);
  return d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
}

function diasDesde(dataISO) {
  if (!dataISO) return 9999;
  var hoje = new Date(hojeISO() + "T00:00:00");
  var data = new Date(dataISO + "T00:00:00");
  if (isNaN(data.getTime())) return 9999;
  return Math.floor((hoje - data) / 86400000);
}

function formatarData(dataISO) {
  if (!dataISO) return "—";
  var partes = dataISO.split("-");
  if (partes.length !== 3) return dataISO;
  return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function moeda(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function escaparHTML(texto) {
  return String(texto == null ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function novoId() {
  return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* ---------- dados de demonstração ---------- */

function produtosExemplo() {
  // Datas relativas a hoje: o painel de "parados" funciona em qualquer dia.
  return [
    { id: novoId() + "1", demo: true, nome: "Óleo lubrificante 15W40 semissintético 1L", codigo: "OLE-001", categoria: "Lubrificantes", custo: 28.90, preco: 44.90, quantidade: 48, minimo: 20, ultimaMov: diasAtrasISO(3) },
    { id: novoId() + "2", demo: true, nome: "Óleo lubrificante 5W30 sintético 1L", codigo: "OLE-002", categoria: "Lubrificantes", custo: 39.50, preco: 62.90, quantidade: 6, minimo: 15, ultimaMov: diasAtrasISO(5) },
    { id: novoId() + "3", demo: true, nome: "Filtro de óleo Spin-On universal", codigo: "FIL-010", categoria: "Filtros", custo: 14.20, preco: 26.90, quantidade: 0, minimo: 10, ultimaMov: diasAtrasISO(12) },
    { id: novoId() + "4", demo: true, nome: "Filtro de ar motor AP 1.6/1.8", codigo: "FIL-022", categoria: "Filtros", custo: 22.75, preco: 39.90, quantidade: 31, minimo: 10, ultimaMov: diasAtrasISO(45) },
    { id: novoId() + "5", demo: true, nome: "Bateria 60Ah livre de manutenção", codigo: "BAT-060", categoria: "Baterias", custo: 289.00, preco: 449.90, quantidade: 9, minimo: 5, ultimaMov: diasAtrasISO(8) },
    { id: novoId() + "6", demo: true, nome: "Bateria 45Ah convencional", codigo: "BAT-045", categoria: "Baterias", custo: 219.00, preco: 339.90, quantidade: 14, minimo: 6, ultimaMov: diasAtrasISO(67) },
    { id: novoId() + "7", demo: true, nome: "Pastilha de freio dianteira (jogo)", codigo: "PEC-101", categoria: "Peças", custo: 58.40, preco: 99.90, quantidade: 22, minimo: 8, ultimaMov: diasAtrasISO(2) },
    { id: novoId() + "8", demo: true, nome: "Correia dentada 137 dentes", codigo: "PEC-118", categoria: "Peças", custo: 74.90, preco: 129.90, quantidade: 3, minimo: 6, ultimaMov: diasAtrasISO(20) },
    { id: novoId() + "9", demo: true, nome: "Amortecedor dianteiro (unidade)", codigo: "PEC-130", categoria: "Peças", custo: 168.00, preco: 289.90, quantidade: 11, minimo: 4, ultimaMov: diasAtrasISO(52) },
    { id: novoId() + "10", demo: true, nome: "Caixa de papelão 40x30x30 (pacote c/ 25)", codigo: "EMB-201", categoria: "Embalagens", custo: 42.50, preco: 69.90, quantidade: 60, minimo: 25, ultimaMov: diasAtrasISO(6) },
    { id: novoId() + "11", demo: true, nome: "Fita adesiva transparente 48mm (rolo)", codigo: "EMB-215", categoria: "Embalagens", custo: 4.85, preco: 9.90, quantidade: 180, minimo: 50, ultimaMov: diasAtrasISO(4) },
    { id: novoId() + "12", demo: true, nome: "Plástico bolha rolo 1,30m x 100m", codigo: "EMB-230", categoria: "Embalagens", custo: 96.00, preco: 149.90, quantidade: 7, minimo: 3, ultimaMov: diasAtrasISO(88) },
    { id: novoId() + "13", demo: true, nome: "Desinfetante 5L lavanda", codigo: "LIM-301", categoria: "Limpeza e Higiene", custo: 11.90, preco: 21.90, quantidade: 42, minimo: 15, ultimaMov: diasAtrasISO(9) },
    { id: novoId() + "14", demo: true, nome: "Álcool 70% 1L (caixa c/ 12)", codigo: "LIM-315", categoria: "Limpeza e Higiene", custo: 58.80, preco: 94.90, quantidade: 2, minimo: 8, ultimaMov: diasAtrasISO(15) },
    { id: novoId() + "15", demo: true, nome: "Refrigerante 2L (fardo c/ 6)", codigo: "ALI-401", categoria: "Alimentos e Bebidas", custo: 31.50, preco: 47.90, quantidade: 55, minimo: 20, ultimaMov: diasAtrasISO(1) },
    { id: novoId() + "16", demo: true, nome: "Água mineral 500ml (fardo c/ 12)", codigo: "ALI-410", categoria: "Alimentos e Bebidas", custo: 9.60, preco: 16.90, quantidade: 0, minimo: 30, ultimaMov: diasAtrasISO(18) }
  ];
}

/* ---------- estado ---------- */

function carregarProdutos() {
  try {
    var bruto = localStorage.getItem(CHAVE_PRODUTOS);
    if (bruto === null) {
      var exemplo = produtosExemplo();
      salvarProdutos(exemplo);
      return exemplo;
    }
    var lista = JSON.parse(bruto);
    return Array.isArray(lista) ? lista : [];
  } catch (e) {
    return [];
  }
}

function salvarProdutos(lista) {
  localStorage.setItem(CHAVE_PRODUTOS, JSON.stringify(lista));
}

function carregarHistorico() {
  try {
    var bruto = localStorage.getItem(CHAVE_HISTORICO);
    if (!bruto) return [];
    var lista = JSON.parse(bruto);
    return Array.isArray(lista) ? lista : [];
  } catch (e) {
    return [];
  }
}

function salvarHistorico(lista) {
  localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(lista));
}

var produtos = carregarProdutos();
var historico = carregarHistorico();

/* ---------- regras de negócio ---------- */

function estaParado(p) {
  return diasDesde(p.ultimaMov) > 30;
}

function statusProduto(p) {
  if (p.quantidade === 0) return "ruptura";
  if (p.quantidade <= p.minimo) return "baixo";
  if (estaParado(p)) return "parado";
  return "ok";
}

function rotuloStatus(p) {
  var s = statusProduto(p);
  if (s === "ruptura") return '<span class="etiqueta etiqueta-ruptura">Ruptura</span>';
  if (s === "baixo") return '<span class="etiqueta etiqueta-baixo">Abaixo do mínimo</span>';
  if (s === "parado") return '<span class="etiqueta etiqueta-parado">Parado +30 dias</span>';
  return '<span class="etiqueta etiqueta-ok">OK</span>';
}

function valorEmEstoque(p) {
  return p.quantidade * p.custo;
}

/* ---------- elementos ---------- */

function el(id) { return document.getElementById(id); }

var tbodyProdutos = el("tbody-produtos");
var tbodyHistorico = el("tbody-historico");

/* ---------- painel ---------- */

function atualizarPainel() {
  var valorTotal = 0;
  var emAlerta = [];
  var parados = [];
  var valorParado = 0;

  produtos.forEach(function (p) {
    valorTotal += valorEmEstoque(p);
    if (p.quantidade <= p.minimo) emAlerta.push(p);
    if (estaParado(p) && p.quantidade > 0) {
      parados.push(p);
      valorParado += valorEmEstoque(p);
    }
  });

  el("kpi-valor-total").textContent = moeda(valorTotal);
  el("kpi-total-itens").textContent =
    produtos.length + (produtos.length === 1 ? " produto cadastrado" : " produtos cadastrados");

  el("kpi-ruptura").textContent = String(emAlerta.length);
  el("kpi-ruptura-detalhe").textContent = emAlerta.length === 0
    ? "Nenhum item em alerta"
    : emAlerta.slice(0, 3).map(function (p) { return p.nome; }).join(", ") +
      (emAlerta.length > 3 ? "…" : "");

  el("kpi-parado-valor").textContent = moeda(valorParado);
  el("kpi-parado-detalhe").textContent =
    parados.length + (parados.length === 1 ? " produto sem movimentação" : " produtos sem movimentação");

  var perdaTotal = 0;
  historico.forEach(function (h) {
    if (h.valor < 0) perdaTotal += -h.valor;
  });
  el("kpi-divergencia").textContent = moeda(perdaTotal);
  el("kpi-divergencia-detalhe").textContent =
    historico.length + (historico.length === 1 ? " contagem registrada" : " contagens registradas");
}

/* ---------- listagem, busca e filtros ---------- */

function produtosFiltrados() {
  var termo = el("busca").value.trim().toLowerCase();
  var categoria = el("filtro-categoria").value;
  var status = el("filtro-status").value;

  return produtos.filter(function (p) {
    if (termo) {
      var alvo = (p.nome + " " + (p.codigo || "")).toLowerCase();
      if (alvo.indexOf(termo) === -1) return false;
    }
    if (categoria && p.categoria !== categoria) return false;
    if (status) {
      if (status === "parado") {
        if (!estaParado(p)) return false;
      } else if (statusProduto(p) !== status) {
        return false;
      }
    }
    return true;
  });
}

function renderizarProdutos() {
  var lista = produtosFiltrados();
  tbodyProdutos.innerHTML = "";

  lista.forEach(function (p) {
    var tr = document.createElement("tr");
    var s = statusProduto(p);
    if (s === "ruptura" || s === "baixo") tr.className = "linha-alerta";
    else if (s === "parado") tr.className = "linha-parado";

    var valorParadoCelula = estaParado(p) && p.quantidade > 0 ? moeda(valorEmEstoque(p)) : "—";
    var dias = diasDesde(p.ultimaMov);

    tr.innerHTML =
      "<td><span class='nome-produto'>" + escaparHTML(p.nome) + "</span>" +
        "<span class='codigo'>" + escaparHTML(p.codigo || "sem código") + "</span></td>" +
      "<td>" + escaparHTML(p.categoria) + "</td>" +
      "<td>" + moeda(p.custo) + "</td>" +
      "<td>" + moeda(p.preco) + "</td>" +
      "<td><strong>" + p.quantidade + "</strong></td>" +
      "<td>" + p.minimo + "</td>" +
      "<td>" + valorParadoCelula + "</td>" +
      "<td>" + formatarData(p.ultimaMov) + (dias > 30 ? " (" + dias + " dias)" : "") + "</td>" +
      "<td>" + rotuloStatus(p) + "</td>" +
      "<td>" +
        "<button type='button' class='btn btn-neutro btn-mini' data-acao='editar' data-id='" + p.id + "'>Editar</button>" +
        "<button type='button' class='btn btn-neutro btn-mini' data-acao='movimentar' data-id='" + p.id + "'>Movimentar</button>" +
        "<button type='button' class='btn btn-perigo btn-mini' data-acao='excluir' data-id='" + p.id + "'>Excluir</button>" +
      "</td>";
    tbodyProdutos.appendChild(tr);
  });

  el("lista-vazia").hidden = lista.length > 0;
}

function atualizarFiltroCategorias() {
  var select = el("filtro-categoria");
  var atual = select.value;
  var categorias = [];
  produtos.forEach(function (p) {
    if (categorias.indexOf(p.categoria) === -1) categorias.push(p.categoria);
  });
  categorias.sort();
  select.innerHTML = '<option value="">Todas as categorias</option>' +
    categorias.map(function (c) {
      return '<option value="' + escaparHTML(c) + '">' + escaparHTML(c) + "</option>";
    }).join("");
  select.value = atual;
}

function atualizarSelectInventario() {
  var select = el("inv-produto");
  var ordenados = produtos.slice().sort(function (a, b) {
    return a.nome.localeCompare(b.nome, "pt-BR");
  });
  select.innerHTML = ordenados.map(function (p) {
    return '<option value="' + p.id + '">' + escaparHTML(p.nome) +
      " (sistema: " + p.quantidade + ")</option>";
  }).join("");
}

/* ---------- histórico de inventário ---------- */

function renderizarHistorico() {
  tbodyHistorico.innerHTML = "";
  var ordenado = historico.slice().reverse();

  ordenado.forEach(function (h) {
    var tr = document.createElement("tr");
    var classeValor = h.valor < 0 ? "negativo" : (h.valor > 0 ? "positivo" : "");
    var sinal = h.diferenca > 0 ? "+" : "";
    tr.innerHTML =
      "<td>" + formatarData(h.data) + "</td>" +
      "<td><span class='nome-produto'>" + escaparHTML(h.nome) + "</span></td>" +
      "<td>" + h.sistema + "</td>" +
      "<td>" + h.contado + "</td>" +
      "<td class='" + classeValor + "'>" + sinal + h.diferenca + "</td>" +
      "<td class='" + classeValor + "'>" +
        (h.valor === 0 ? moeda(0) : (h.valor < 0 ? "− " + moeda(-h.valor) + " (perda)" : "+ " + moeda(h.valor) + " (sobra)")) +
      "</td>";
    tbodyHistorico.appendChild(tr);
  });

  el("historico-vazio").hidden = historico.length > 0;
}

function renderizarTudo() {
  atualizarPainel();
  atualizarFiltroCategorias();
  renderizarProdutos();
  atualizarSelectInventario();
  renderizarHistorico();
}

/* ---------- formulário de produto ---------- */

function limparFormulario() {
  el("form-produto").reset();
  el("f-id").value = "";
  el("f-ultima").value = hojeISO();
  el("form-titulo").textContent = "➕ Cadastrar produto";
  el("btn-salvar").textContent = "Salvar produto";
  el("btn-cancelar-edicao").hidden = true;
}

el("form-produto").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var id = el("f-id").value;
  var dados = {
    nome: el("f-nome").value.trim(),
    codigo: el("f-codigo").value.trim(),
    categoria: el("f-categoria").value,
    custo: parseFloat(el("f-custo").value) || 0,
    preco: parseFloat(el("f-preco").value) || 0,
    quantidade: parseInt(el("f-quantidade").value, 10) || 0,
    minimo: parseInt(el("f-minimo").value, 10) || 0,
    ultimaMov: el("f-ultima").value || hojeISO()
  };

  if (!dados.nome) { alert("Informe o nome do produto."); return; }

  if (id) {
    for (var i = 0; i < produtos.length; i++) {
      if (produtos[i].id === id) {
        dados.id = id;
        dados.demo = produtos[i].demo || false;
        produtos[i] = dados;
        break;
      }
    }
  } else {
    dados.id = novoId();
    dados.demo = false;
    produtos.push(dados);
  }

  salvarProdutos(produtos);
  limparFormulario();
  renderizarTudo();
});

el("btn-cancelar-edicao").addEventListener("click", limparFormulario);

/* ações da tabela (editar / movimentar / excluir) */
tbodyProdutos.addEventListener("click", function (evento) {
  var botao = evento.target.closest("button[data-acao]");
  if (!botao) return;
  var id = botao.getAttribute("data-id");
  var acao = botao.getAttribute("data-acao");
  var produto = null;
  for (var i = 0; i < produtos.length; i++) {
    if (produtos[i].id === id) { produto = produtos[i]; break; }
  }
  if (!produto) return;

  if (acao === "editar") {
    el("f-id").value = produto.id;
    el("f-nome").value = produto.nome;
    el("f-codigo").value = produto.codigo || "";
    el("f-categoria").value = produto.categoria;
    el("f-custo").value = produto.custo;
    el("f-preco").value = produto.preco;
    el("f-quantidade").value = produto.quantidade;
    el("f-minimo").value = produto.minimo;
    el("f-ultima").value = produto.ultimaMov || hojeISO();
    el("form-titulo").textContent = "✏️ Editar produto";
    el("btn-salvar").textContent = "Salvar alterações";
    el("btn-cancelar-edicao").hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
    el("f-nome").focus();
  }

  if (acao === "movimentar") {
    var entrada = prompt(
      "Movimentação de \"" + produto.nome + "\"\n" +
      "Estoque atual: " + produto.quantidade + "\n\n" +
      "Digite a nova quantidade em estoque (contagem/entrada/saída já conferida):",
      String(produto.quantidade)
    );
    if (entrada === null) return;
    var novaQtd = parseInt(entrada, 10);
    if (isNaN(novaQtd) || novaQtd < 0) { alert("Quantidade inválida."); return; }
    produto.quantidade = novaQtd;
    produto.ultimaMov = hojeISO();
    salvarProdutos(produtos);
    renderizarTudo();
  }

  if (acao === "excluir") {
    if (!confirm("Excluir \"" + produto.nome + "\" do estoque?")) return;
    produtos = produtos.filter(function (p) { return p.id !== id; });
    salvarProdutos(produtos);
    if (el("f-id").value === id) limparFormulario();
    renderizarTudo();
  }
});

/* ---------- inventário / divergência ---------- */

el("form-inventario").addEventListener("submit", function (evento) {
  evento.preventDefault();

  var id = el("inv-produto").value;
  var contado = parseInt(el("inv-contagem").value, 10);
  if (isNaN(contado) || contado < 0) { alert("Informe a quantidade contada."); return; }

  var produto = null;
  for (var i = 0; i < produtos.length; i++) {
    if (produtos[i].id === id) { produto = produtos[i]; break; }
  }
  if (!produto) { alert("Selecione um produto."); return; }

  var sistema = produto.quantidade;
  var diferenca = contado - sistema;
  var valor = diferenca * produto.custo;

  historico.push({
    data: hojeISO(),
    produtoId: produto.id,
    nome: produto.nome,
    sistema: sistema,
    contado: contado,
    diferenca: diferenca,
    valor: Math.round(valor * 100) / 100
  });
  salvarHistorico(historico);

  // Ajusta o estoque para a contagem física (a prateleira é a verdade).
  produto.quantidade = contado;
  produto.ultimaMov = hojeISO();
  salvarProdutos(produtos);

  var caixa = el("inv-resultado");
  caixa.hidden = false;
  if (diferenca < 0) {
    caixa.className = "inv-resultado perda";
    caixa.innerHTML = "⚠️ <strong>Divergência encontrada em " + escaparHTML(produto.nome) + ":</strong> " +
      "o sistema mostrava " + sistema + ", você contou " + contado + " — faltam " + (-diferenca) +
      " unidades. Isso é uma <strong>perda de " + moeda(-valor) + "</strong> no custo. " +
      "O estoque foi ajustado para a contagem física.";
  } else if (diferenca > 0) {
    caixa.className = "inv-resultado sobra";
    caixa.innerHTML = "ℹ️ <strong>Sobra em " + escaparHTML(produto.nome) + ":</strong> " +
      "o sistema mostrava " + sistema + ", você contou " + contado + " — " + diferenca +
      " unidades a mais (" + moeda(valor) + " em custo). Pode ser entrada não lançada. " +
      "O estoque foi ajustado para a contagem física.";
  } else {
    caixa.className = "inv-resultado exato";
    caixa.innerHTML = "✅ <strong>" + escaparHTML(produto.nome) + " confere:</strong> " +
      "sistema e prateleira batem em " + contado + " unidades. Sem divergência.";
  }

  el("inv-contagem").value = "";
  renderizarTudo();
});

/* ---------- busca e filtros ---------- */

el("busca").addEventListener("input", renderizarProdutos);
el("filtro-categoria").addEventListener("change", renderizarProdutos);
el("filtro-status").addEventListener("change", renderizarProdutos);

/* ---------- exportar CSV ---------- */

function escaparCSV(valor) {
  var texto = String(valor == null ? "" : valor);
  if (/[";\n]/.test(texto)) {
    return '"' + texto.replace(/"/g, '""') + '"';
  }
  return texto;
}

el("btn-exportar").addEventListener("click", function () {
  var lista = produtosFiltrados();
  if (lista.length === 0) { alert("Não há produtos para exportar com os filtros atuais."); return; }

  var linhas = ["Nome;Código;Categoria;Custo (R$);Preço de venda (R$);Quantidade;Estoque mínimo;Valor em estoque (R$);Última movimentação;Status"];
  lista.forEach(function (p) {
    var statusTxt = { ok: "OK", baixo: "Abaixo do mínimo", ruptura: "Ruptura", parado: "Parado há +30 dias" }[statusProduto(p)];
    linhas.push([
      escaparCSV(p.nome),
      escaparCSV(p.codigo || ""),
      escaparCSV(p.categoria),
      p.custo.toFixed(2).replace(".", ","),
      p.preco.toFixed(2).replace(".", ","),
      p.quantidade,
      p.minimo,
      valorEmEstoque(p).toFixed(2).replace(".", ","),
      formatarData(p.ultimaMov),
      statusTxt
    ].join(";"));
  });

  var blob = new Blob(["\uFEFF" + linhas.join("\r\n")], { type: "text/csv;charset=utf-8" });
  var url = URL.createObjectURL(blob);
  var link = document.createElement("a");
  link.href = url;
  link.download = "estoque-" + hojeISO() + ".csv";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
});

/* ---------- apagar dados de exemplo ---------- */

el("btn-apagar-exemplo").addEventListener("click", function () {
  var exemplos = produtos.filter(function (p) { return p.demo; });
  if (exemplos.length === 0) {
    alert("Os dados de exemplo já foram apagados. A lista atual é só sua.");
    return;
  }
  if (!confirm("Apagar os " + exemplos.length + " produtos de exemplo e começar do zero?\n" +
    "Produtos que você cadastrou serão mantidos. Essa ação não pode ser desfeita.")) return;

  produtos = produtos.filter(function (p) { return !p.demo; });
  salvarProdutos(produtos);
  limparFormulario();
  renderizarTudo();
  alert("Dados de exemplo apagados. Agora é só cadastrar os produtos reais da empresa.");
});

/* ---------- início ---------- */

limparFormulario();
renderizarTudo();
