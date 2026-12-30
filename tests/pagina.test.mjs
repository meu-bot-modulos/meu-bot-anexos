// O recurso inteiro do lado da janela, montado como o app monta: `montar(api)` sobre uma conversa de mentira (os
// mesmos nomes do contrato) e um DOM de mentira. O teste faz o papel do app e da pessoa: traz arquivos pelo clipe e
// arrastando, manda a mensagem, vê a recusa devolver os arquivos, tira uma etiqueta, troca de conversa, fecha, desliga.
import test from "node:test";
import assert from "node:assert/strict";
import { botoes, comClasse, criarDocumento } from "./dom.mjs";

globalThis.document = criarDocumento();
const { montar } = await import("../.compilado/pagina/codigo/pagina.js");

const MB = 1024 * 1024;
const LIMITES = { porMensagem: 10, bytesPorArquivo: 30 * MB };
const arq = (nome, bytes = 1024) => ({ caminho: `/tmp/${nome}`, nome, bytes });

/** O app de mentira: guarda quem cuida dos arquivos, os ouvintes, os avisos de cada conversa e as mensagens que saíram. */
function app(abertas = ["c1"], limites = LIMITES) {
  const ouvintes = { mudou: [], fechou: [] };
  const s = { ativa: abertas[0] ?? null, abertas: new Set(abertas), avisos: [], enviadas: [], focos: 0, quem: null, acima: null };
  const avisar = (quais, ...args) => { for (const f of [...quais]) f(...args); };
  const semUso = (nome) => () => { throw new Error(`os anexos não usam ${nome}`); };
  const conversa = {
    ativa: () => s.ativa,
    ocupada: semUso("conversa.ocupada"),
    aoMudar: (f) => { ouvintes.mudou.push(f); },
    aoMandarDuranteAResposta: semUso("conversa.aoMandarDuranteAResposta"),
    aoTerminarTurno: semUso("conversa.aoTerminarTurno"),
    aoLiberar: semUso("conversa.aoLiberar"),
    aoMandarAMao: semUso("conversa.aoMandarAMao"),
    aoFechar: (f) => { ouvintes.fechou.push(f); },
    enviar: semUso("conversa.enviar"),
    porNaCaixa: semUso("conversa.porNaCaixa"),
    focarCaixa: () => { s.focos++; },
    acimaDaCaixa: () => (s.acima ??= document.createElement("div")),
    // Como no app: um recurso se inscreve uma vez, a caixa é repintada na hora e os limites são os do processo principal.
    cuidarDosArquivos: (quem) => { assert.equal(s.quem, null, "um recurso se inscreve uma vez"); s.quem = quem; avisar(ouvintes.mudou); return limites; },
    avisar: (c, texto) => { if (!s.abertas.has(c)) return false; s.avisos.push(`${c}: ${texto}`); return true; },
  };
  const pagina = montar({ invocar: semUso("invocar"), aoEvento: semUso("aoEvento"), navegador: { botao: semUso("navegador.botao"), abaAtiva: semUso("navegador.abaAtiva"), aoMudarAba: semUso("navegador.aoMudarAba"), nota: semUso("navegador.nota") }, conversa });
  return {
    s, pagina,
    faixa: () => s.acima,
    /** A pessoa escolheu pelo clipe ou soltou na caixa: o app entrega a quem cuida, com as pastas que vieram junto. */
    trazer(c, arquivos, pastas = 0) { s.quem.chegaram(c, arquivos, pastas); },
    /** A pessoa manda a mensagem: o app pergunta os arquivos da vez, avisa que saíram e a mensagem vai com eles. */
    mandar(c, texto = "") { const vao = [...s.quem.daVez(c)]; s.quem.sairam(c); s.enviadas.push({ c, texto, arquivos: vao.map((a) => a.nome) }); avisar(ouvintes.mudou); return vao; },
    /** O app recusou a mensagem antes de o agente a receber: os arquivos voltam. */
    recusar(c, arquivos) { s.quem.voltaram(c, arquivos); },
    trocarPara(c) { s.ativa = c; avisar(ouvintes.mudou); },
    fechar(c) { s.abertas.delete(c); avisar(ouvintes.fechou, c); if (s.ativa === c) { s.ativa = [...s.abertas][0] ?? null; avisar(ouvintes.mudou); } },
    repintar() { avisar(ouvintes.mudou); },
    nomes: () => comClasse(s.acima, "anexo-nome").map((e) => e.textContent),
    tamanhos: () => comClasse(s.acima, "anexo-tam").map((e) => e.textContent),
    etiquetas: () => comClasse(s.acima, "anexo-chip"),
    tirar: (i) => botoes(comClasse(s.acima, "anexo-chip")[i])[0],
  };
}

test("montar: a faixa acima da caixa nasce escondida e vazia, e o recurso passa a cuidar dos arquivos", () => {
  const a = app();
  assert.equal(a.faixa().hidden, true);
  assert.deepEqual(a.faixa().children, []);
  assert.ok(a.faixa().classList.contains("anexos-faixa"));
  assert.equal(a.faixa().getAttribute("role"), "list");
  assert.equal(a.faixa().getAttribute("aria-label"), "Arquivos que vão com a próxima mensagem");
  assert.deepEqual(Object.keys(a.s.quem).sort(), ["chegaram", "daVez", "sairam", "voltaram"]);
  assert.deepEqual(a.s.quem.daVez("c1"), [], "sem arquivo, a mensagem só sai com texto");
  assert.deepEqual(a.s.quem.daVez("nunca-vista"), []);
});

test("arquivos que chegam viram etiquetas, com nome, tamanho, dica e o botão de tirar", () => {
  const a = app();
  a.trazer("c1", [arq("contrato.pdf", 340 * 1024), arq("foto.png", 1.2 * MB)]);
  assert.equal(a.faixa().hidden, false);
  assert.deepEqual(a.nomes(), ["contrato.pdf", "foto.png"]);
  assert.deepEqual(a.tamanhos(), ["340 KB", "1,2 MB"]);
  const [primeira] = a.etiquetas();
  assert.equal(primeira.title, "contrato.pdf · 340 KB");
  assert.equal(primeira.getAttribute("role"), "listitem");
  const tirar = a.tirar(0);
  assert.equal(tirar.type, "button");
  assert.equal(tirar.title, "Tirar");
  assert.equal(tirar.getAttribute("aria-label"), "Tirar contrato.pdf");
  // Os dois desenhos são SVG montado no DOM (o arquivo na frente do nome, o ✕ no botão), escondidos do leitor de tela.
  const desenho = comClasse(primeira, "anexo-icone")[0].children[0];
  assert.equal(desenho.tagName, "SVG");
  assert.equal(desenho.getAttribute("aria-hidden"), "true");
  assert.equal(desenho.children.length, 2);
  assert.equal(tirar.children[0].tagName, "SVG");
  assert.deepEqual(a.s.avisos, [], "nada ficou de fora: sem aviso");
  // Trazer mais junta no fim; o que já está não repete.
  a.trazer("c1", [arq("foto.png", 5), arq("nota.txt", 820)]);
  assert.deepEqual(a.nomes(), ["contrato.pdf", "foto.png", "nota.txt"]);
  assert.deepEqual(a.tamanhos(), ["340 KB", "1,2 MB", "820 B"]);
  assert.deepEqual(a.s.avisos, []);
});

test("o que fica de fora vira aviso na conversa: arquivo grande demais, arquivo além do limite e pasta", () => {
  const a = app();
  a.trazer("c1", [arq("filme.mov", 31 * MB), arq("ok.txt")]);
  assert.deepEqual(a.nomes(), ["ok.txt"]);
  assert.deepEqual(a.s.avisos, ["c1: filme.mov tem mais de 30 MB e ficou de fora."]);
  a.trazer("c1", Array.from({ length: 11 }, (_, i) => arq(`a${i}.txt`)));
  assert.equal(a.nomes().length, 10);
  assert.equal(a.s.avisos[1], "c1: No máximo 10 arquivos por mensagem: 2 ficaram de fora.");
  // Pasta que veio junto: os arquivos entram (aqui já não cabe mais nenhum) e a pasta ganha o aviso dela.
  const b = app();
  b.trazer("c1", [arq("planilha.xlsx")], 1);
  assert.deepEqual(b.nomes(), ["planilha.xlsx"]);
  assert.deepEqual(b.s.avisos, ["c1: Pasta não entra como anexo: anexe os arquivos dela, ou escreva o caminho da pasta na mensagem."]);
  // Só a pasta: nada entra, a faixa segue escondida e o aviso aparece.
  const c = app();
  c.trazer("c1", [], 2);
  assert.equal(c.faixa().hidden, true);
  assert.equal(c.s.avisos.length, 1);
  // Os limites são os que o app devolveu ao inscrever, não um número escrito no recurso.
  const d = app(["c1"], { porMensagem: 1, bytesPorArquivo: 2048 });
  d.trazer("c1", [arq("a.txt", 2048), arq("b.txt", 10)]);
  assert.deepEqual(d.nomes(), ["a.txt"]);
  assert.deepEqual(d.s.avisos, ["c1: No máximo 1 arquivo por mensagem: um ficou de fora."]);
  d.trazer("c1", [arq("c.bin", 2049)]);
  assert.equal(d.s.avisos[1], "c1: c.bin tem mais de 2 KB e ficou de fora.");
});

test("mandar: os arquivos da vez vão com a mensagem e a faixa esvazia; a recusa os devolve na frente", () => {
  const a = app();
  a.trazer("c1", [arq("a.pdf"), arq("b.png")]);
  const foram = a.mandar("c1", "veja estes");
  assert.deepEqual(a.s.enviadas, [{ c: "c1", texto: "veja estes", arquivos: ["a.pdf", "b.png"] }]);
  assert.equal(a.faixa().hidden, true);
  assert.deepEqual(a.faixa().children, []);
  assert.deepEqual(a.s.quem.daVez("c1"), []);
  // A pessoa já pôs outro arquivo quando a recusa chega: os da mensagem recusada voltam na frente dele.
  a.trazer("c1", [arq("c.txt")]);
  a.recusar("c1", foram);
  assert.deepEqual(a.nomes(), ["a.pdf", "b.png", "c.txt"]);
  assert.deepEqual(a.s.avisos, [], "devolver não avisa nada");
  // Um que voltou e já estava de novo não repete.
  a.recusar("c1", [arq("c.txt"), arq("d.txt")]);
  assert.deepEqual(a.nomes(), ["c.txt", "d.txt", "a.pdf", "b.png"]);
});

test("o ✕ tira só aquele arquivo e devolve o foco à caixa; o último esconde a faixa", () => {
  const a = app();
  a.trazer("c1", [arq("a.pdf"), arq("b.png"), arq("c.txt")]);
  a.tirar(1).click();
  assert.deepEqual(a.nomes(), ["a.pdf", "c.txt"]);
  assert.equal(a.s.focos, 1);
  assert.deepEqual(a.s.quem.daVez("c1").map((x) => x.nome), ["a.pdf", "c.txt"]);
  a.tirar(0).click();
  a.tirar(0).click();
  assert.equal(a.faixa().hidden, true);
  assert.deepEqual(a.faixa().children, []);
  assert.deepEqual(a.s.quem.daVez("c1"), []);
  assert.equal(a.s.focos, 3);
});

test("cada conversa tem os seus arquivos: a faixa mostra os da que está à frente", () => {
  const a = app(["c1", "c2"]);
  a.trazer("c1", [arq("da-um.pdf")]);
  // Arquivo que chega para a conversa de trás fica guardado, sem aparecer na da frente.
  a.trazer("c2", [arq("da-dois.png"), arq("outro.txt")]);
  assert.deepEqual(a.nomes(), ["da-um.pdf"]);
  a.trocarPara("c2");
  assert.deepEqual(a.nomes(), ["da-dois.png", "outro.txt"]);
  // O ✕ de uma conversa não mexe na outra.
  a.tirar(0).click();
  a.trocarPara("c1");
  assert.deepEqual(a.nomes(), ["da-um.pdf"]);
  assert.deepEqual(a.s.quem.daVez("c2").map((x) => x.nome), ["outro.txt"]);
  // Mandar numa não esvazia a outra.
  a.mandar("c1");
  assert.equal(a.faixa().hidden, true);
  a.trocarPara("c2");
  assert.deepEqual(a.nomes(), ["outro.txt"]);
});

test("fechar a conversa descarta os arquivos dela; as outras ficam", () => {
  const a = app(["c1", "c2"]);
  a.trazer("c1", [arq("a.pdf")]);
  a.trazer("c2", [arq("b.png")]);
  a.fechar("c1");
  assert.deepEqual(a.s.quem.daVez("c1"), []);
  assert.deepEqual(a.nomes(), ["b.png"], "a que sobrou veio para a frente");
  a.fechar("c2");
  assert.equal(a.faixa().hidden, true);
  // Sem conversa à frente, a faixa fica escondida mesmo se algo chegar para uma conversa.
  a.trazer("c9", [arq("solto.txt")]);
  assert.equal(a.faixa().hidden, true);
});

test("a caixa repintada sem os arquivos mudarem não refaz as etiquetas", () => {
  const a = app();
  a.trazer("c1", [arq("a.pdf"), arq("b.png")]);
  const antes = a.etiquetas();
  a.repintar();
  a.repintar();
  const depois = a.etiquetas();
  assert.equal(depois[0], antes[0], "a mesma etiqueta: o ✕ não sai de baixo do ponteiro");
  assert.equal(depois[1], antes[1]);
  a.trazer("c1", [arq("c.txt")]);
  assert.notEqual(a.etiquetas()[0], antes[0], "mudou a lista: redesenha");
});

test("desmontar: o que esperava some, a faixa esvazia e esconde", () => {
  const a = app(["c1", "c2"]);
  a.trazer("c1", [arq("a.pdf")]);
  a.trazer("c2", [arq("b.png")]);
  a.pagina.desmontar();
  assert.equal(a.faixa().hidden, true);
  assert.deepEqual(a.faixa().children, []);
  assert.deepEqual(a.s.quem.daVez("c1"), []);
  assert.deepEqual(a.s.quem.daVez("c2"), []);
  assert.deepEqual(a.s.avisos, []);
});
