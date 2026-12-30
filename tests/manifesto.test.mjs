// O `recurso.json` é o que o core lê para pôr o cartão na página Módulos: quem confere o formato é o core (no CI, o
// job "Encaixa no meu-bot"). Aqui fica o que é deste repositório: a versão igual à do pacote e os textos do cartão.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const ler = (arquivo) => JSON.parse(readFileSync(new URL(`../${arquivo}`, import.meta.url), "utf8"));
const recurso = ler("recurso.json"), pacote = ler("package.json");

test("recurso.json: o id, a versão do contrato e a versão do pacote", () => {
  assert.equal(recurso.id, "anexos");
  assert.equal(recurso.api, 3, "`conversa.cuidarDosArquivos` e `conversa.avisar` são do contrato 3");
  assert.equal(recurso.versao, pacote.version);
});

test("recurso.json: o cartão da página Módulos é o dos Anexos na conversa, com uma frase por estado", () => {
  assert.equal(recurso.rotulo, "Anexos na conversa");
  assert.match(recurso.descricao, /pelo clipe ao lado do Novo ou arrastando para a caixa/);
  assert.ok(recurso.descricao.length <= 300);
  const a = recurso.adicional;
  assert.deepEqual(Object.keys(a), ["addon", "icone", "area", "genero", "falta", "ligado", "desligado", "venda"]);
  assert.deepEqual([a.addon, a.icone, a.area, a.genero], ["meu-bot-anexos", "paperclip", "Conversa", "o"]);
  // O core recusa a frase vazia e a que passa do limite: 200 caracteres nas três do módulo, 300 na da oferta.
  for (const k of ["falta", "ligado", "desligado"]) assert.ok(a[k].trim() !== "" && a[k].length <= 200, k);
  assert.ok(a.venda.trim() !== "" && a.venda.length <= 300, "venda");
  // Cada frase é a do estado dela: o módulo fora da máquina, ligado nela, desligado, e a oferta para quem não assina.
  assert.match(a.falta, /^Instale nesta máquina: o módulo já sai ligado/);
  assert.match(a.ligado, /^Nesta máquina, o clipe está ao lado do Novo/);
  assert.match(a.desligado, /^Ligue o módulo para o clipe aparecer/);
  assert.match(a.venda, /^Sem o adicional, a conversa leva só texto\./);
  // O preço, a origem ("Assinado na sua conta.") e os botões são do app: as frases não os repetem.
  for (const k of ["falta", "ligado", "desligado", "venda"]) assert.doesNotMatch(a[k], /R\$|por mês|Assinad|Incluíd|super admin/, k);
});
