import test from "node:test";
import assert from "node:assert/strict";
import { AVISO_DA_PASTA, juntar, rotuloDoTamanho, semOArquivo } from "../.compilado/pagina/codigo/anexos-core.js";

const MB = 1024 * 1024;
/** Os limites do app hoje; a regra usa os que recebe. */
const LIMITES = { porMensagem: 10, bytesPorArquivo: 30 * MB };
const arq = (nome, bytes = 1024) => ({ caminho: `/tmp/${nome}`, nome, bytes });

test("juntar: põe os novos no fim, na ordem, sem mexer nas listas de origem", () => {
  const atuais = [arq("a.pdf")], novos = [arq("b.png"), arq("c.txt")];
  const r = juntar(atuais, novos, LIMITES);
  assert.deepEqual(r.lista.map((a) => a.nome), ["a.pdf", "b.png", "c.txt"]);
  assert.equal(r.recusa, null);
  assert.deepEqual(atuais.map((a) => a.nome), ["a.pdf"]);
  assert.deepEqual(novos.map((a) => a.nome), ["b.png", "c.txt"]);
  assert.deepEqual(juntar([], [], LIMITES), { lista: [], recusa: null });
});

test("juntar: o mesmo caminho não entra duas vezes, e arquivo sem caminho não entra; nenhum dos dois é recusa", () => {
  const r = juntar([arq("a.pdf")], [arq("a.pdf", 5), { caminho: "", nome: "sem-caminho", bytes: 1 }, arq("b.png"), arq("b.png")], LIMITES);
  assert.deepEqual(r.lista.map((a) => a.nome), ["a.pdf", "b.png"]);
  assert.equal(r.lista[0].bytes, 1024, "fica o que já estava");
  assert.equal(r.recusa, null);
});

test("juntar: arquivo acima do tamanho fica de fora, com o nome do primeiro na frase; no limite exato entra", () => {
  const r = juntar([], [arq("filme.mov", 30 * MB + 1), arq("ok.txt"), arq("outro.mov", 99 * MB), arq("justo.bin", 30 * MB)], LIMITES);
  assert.deepEqual(r.lista.map((a) => a.nome), ["ok.txt", "justo.bin"]);
  assert.equal(r.recusa, "filme.mov tem mais de 30 MB e ficou de fora.");
  // O tamanho da frase é o do limite recebido, não um número escrito aqui.
  assert.equal(juntar([], [arq("grande.bin", 2 * MB)], { porMensagem: 10, bytesPorArquivo: MB + MB / 2 }).recusa, "grande.bin tem mais de 1,5 MB e ficou de fora.");
});

test("juntar: além do limite por mensagem, o que sobra fica de fora e a frase conta quantos", () => {
  const dez = Array.from({ length: 10 }, (_, i) => arq(`a${i}.txt`));
  const um = juntar(dez, [arq("b.txt")], LIMITES);
  assert.equal(um.lista.length, 10);
  assert.equal(um.recusa, "No máximo 10 arquivos por mensagem: um ficou de fora.");
  const tres = juntar(dez.slice(0, 8), [arq("b.txt"), arq("c.txt"), arq("d.txt"), arq("e.txt"), arq("f.txt")], LIMITES);
  assert.deepEqual(tres.lista.slice(8).map((a) => a.nome), ["b.txt", "c.txt"]);
  assert.equal(tres.recusa, "No máximo 10 arquivos por mensagem: 3 ficaram de fora.");
  // O repetido não conta como sobra: quem já está não ocupa outra vaga.
  assert.equal(juntar(dez, [arq("a0.txt")], LIMITES).recusa, null);
  // Com um grande e uma sobra na mesma leva, a frase é a do grande (uma frase só).
  assert.equal(juntar(dez, [arq("x.mov", 31 * MB), arq("y.txt")], LIMITES).recusa, "x.mov tem mais de 30 MB e ficou de fora.");
  assert.equal(juntar([], [arq("a.txt"), arq("b.txt"), arq("c.txt")], { porMensagem: 2, bytesPorArquivo: MB }).recusa, "No máximo 2 arquivos por mensagem: um ficou de fora.");
});

test("rotuloDoTamanho: bytes, KB e MB, com uma casa só abaixo de 10 MB e vírgula", () => {
  assert.equal(rotuloDoTamanho(0), "0 B");
  assert.equal(rotuloDoTamanho(820), "820 B");
  assert.equal(rotuloDoTamanho(1024), "1 KB");
  assert.equal(rotuloDoTamanho(340 * 1024), "340 KB");
  assert.equal(rotuloDoTamanho(1.2 * MB), "1,2 MB");
  assert.equal(rotuloDoTamanho(9.94 * MB), "9,9 MB");
  // A unidade vem depois do arredondamento: nada de "1024 KB" nem de "10,0 MB".
  assert.equal(rotuloDoTamanho(MB - 1), "1,0 MB");
  assert.equal(rotuloDoTamanho(9.96 * MB), "10 MB");
  assert.equal(rotuloDoTamanho(10 * MB), "10 MB");
  assert.equal(rotuloDoTamanho(29.6 * MB), "30 MB");
  for (const ruim of [-1, Number.NaN, Number.POSITIVE_INFINITY]) assert.equal(rotuloDoTamanho(ruim), "");
});

test("semOArquivo: tira só o do caminho pedido e não mexe na lista de origem", () => {
  const lista = [arq("a.pdf"), arq("b.png"), arq("c.txt")];
  assert.deepEqual(semOArquivo(lista, "/tmp/b.png").map((a) => a.nome), ["a.pdf", "c.txt"]);
  assert.deepEqual(semOArquivo(lista, "/tmp/nenhum").map((a) => a.nome), ["a.pdf", "b.png", "c.txt"]);
  assert.equal(lista.length, 3);
});

test("o aviso da pasta diz o que fazer com ela", () => {
  assert.equal(AVISO_DA_PASTA, "Pasta não entra como anexo: anexe os arquivos dela, ou escreva o caminho da pasta na mensagem.");
});
