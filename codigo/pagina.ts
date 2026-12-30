/**
 * Anexos na conversa, janela. Guarda, por conversa, os arquivos que vão com a próxima mensagem e os mostra em
 * etiquetas acima da caixa de escrever, cada uma com o nome, o tamanho e o ✕ que a tira. O app traz os arquivos (o
 * clipe ao lado do Novo e o arrastar para a caixa), pergunta quais vão quando a mensagem sai, leva cada um até a
 * máquina do agente e mostra os nomes na bolha. O que fica de fora (arquivo grande demais, arquivo além do limite,
 * pasta) vira um aviso na conversa. A regra está em `anexos-core.ts`; aqui fica o que guarda as listas e o que mexe
 * na tela.
 *
 * Do app, só `import type` do contrato: a conversa, a caixa de escrever e o espaço acima dela chegam em `api.conversa`.
 */
import type { ArquivoDaMensagem, LimitesDosArquivos, MontarRecurso } from "meu-bot/recurso-pagina";
// Na janela o import relativo termina em .js: o arquivo é carregado como módulo ES, e o navegador não adivinha a extensão.
import { AVISO_DA_PASTA, juntar, rotuloDoTamanho, semOArquivo } from "./anexos-core.js";

function el<K extends keyof HTMLElementTagNameMap>(tag: K, classe: string, texto?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (classe !== "") e.className = classe;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

/**
 * Os dois desenhos da etiqueta, os mesmos que o app usa: Lucide (https://lucide.dev), licença ISC, Copyright (c)
 * Lucide Contributors 2022, com partes de Feather (MIT), Copyright (c) Cole Bemis 2013-2022. Montados no DOM, na cor
 * do texto ao redor.
 */
const TRACOS = {
  arquivo: ["M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", "M14 2v4a2 2 0 0 0 2 2h4"],
  x: ["M18 6 6 18", "m6 6 12 12"],
} as const;
const SVG = "http://www.w3.org/2000/svg";
function icone(nome: keyof typeof TRACOS): SVGSVGElement {
  const svg = document.createElementNS(SVG, "svg");
  for (const [k, v] of Object.entries({ viewBox: "0 0 24 24", width: "14", height: "14", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" })) svg.setAttribute(k, v);
  for (const d of TRACOS[nome]) {
    const traco = document.createElementNS(SVG, "path");
    traco.setAttribute("d", d);
    svg.append(traco);
  }
  return svg;
}

export const montar: MontarRecurso = (api) => {
  const c = api.conversa;
  /** Os arquivos que esperam a próxima mensagem de cada conversa. Só existe com arquivo: lista que esvazia sai do mapa. */
  const porConversa = new Map<string, ArquivoDaMensagem[]>();
  const faixa = c.acimaDaCaixa();
  faixa.classList.add("anexos-faixa");
  faixa.setAttribute("role", "list");
  faixa.setAttribute("aria-label", "Arquivos que vão com a próxima mensagem");
  faixa.hidden = true;
  /**
   * O que a faixa mostra agora. A caixa de escrever é repintada muitas vezes sem os arquivos mudarem: com o mesmo
   * desenho nada é refeito, e a faixa não perde a rolagem nem o ✕ sai de baixo do ponteiro no meio de um clique.
   */
  let desenhado = "";

  const daConversa = (conversa: string): readonly ArquivoDaMensagem[] => porConversa.get(conversa) ?? [];
  /** Grava a lista da conversa; vazia, sai do mapa. */
  function guardar(conversa: string, lista: ArquivoDaMensagem[]): void {
    if (lista.length === 0) porConversa.delete(conversa); else porConversa.set(conversa, lista);
  }

  function etiqueta(conversa: string, a: ArquivoDaMensagem): HTMLElement {
    const tamanho = rotuloDoTamanho(a.bytes);
    const e = el("span", "anexo-chip");
    e.setAttribute("role", "listitem");
    e.title = `${a.nome} · ${tamanho}`;
    const desenho = el("span", "anexo-icone");
    desenho.append(icone("arquivo"));
    const tirar = el("button", "anexo-chip-x");
    tirar.type = "button";
    tirar.title = "Tirar";
    tirar.setAttribute("aria-label", `Tirar ${a.nome}`);
    tirar.append(icone("x"));
    tirar.addEventListener("click", () => {
      guardar(conversa, semOArquivo(daConversa(conversa), a.caminho));
      pintar();
      c.focarCaixa();
    });
    e.append(desenho, el("span", "anexo-nome", a.nome), el("span", "anexo-tam", tamanho), tirar);
    return e;
  }

  function pintar(): void {
    const conversa = c.ativa();
    const lista = conversa === null ? [] : daConversa(conversa);
    if (conversa === null || lista.length === 0) {
      if (desenhado !== "") { faixa.replaceChildren(); desenhado = ""; }
      faixa.hidden = true;
      return;
    }
    const desenho = JSON.stringify([conversa, lista]);
    if (desenho === desenhado) return;
    desenhado = desenho;
    faixa.replaceChildren(...lista.map((a) => etiqueta(conversa, a)));
    faixa.hidden = false;
  }

  // O app passa a mostrar o clipe e a aceitar arquivos arrastados; os limites são os que o processo principal cobra
  // (os ouvintes só rodam depois desta chamada, com eles já em mãos).
  const limites: LimitesDosArquivos = c.cuidarDosArquivos({
    chegaram(conversa, arquivos, pastas) {
      const r = juntar(daConversa(conversa), arquivos, limites);
      guardar(conversa, r.lista);
      pintar();
      if (r.recusa !== null) c.avisar(conversa, r.recusa);
      if (pastas > 0) c.avisar(conversa, AVISO_DA_PASTA);
    },
    daVez: (conversa) => daConversa(conversa),
    sairam(conversa) {
      porConversa.delete(conversa);
      pintar();
    },
    // A mensagem não saiu: os arquivos dela voltam para a frente dos que a pessoa já tenha posto de novo.
    voltaram(conversa, arquivos) {
      guardar(conversa, juntar(arquivos, daConversa(conversa), limites).lista);
      pintar();
    },
  });
  c.aoFechar((conversa) => { porConversa.delete(conversa); pintar(); });
  c.aoMudar(pintar);
  pintar();

  return {
    desmontar() {
      // Desligar os anexos tira o clipe e o que esperava: nenhuma mensagem leva mais arquivo (os arquivos continuam no computador).
      porConversa.clear();
      faixa.replaceChildren();
      faixa.hidden = true;
      desenhado = "";
    },
  };
};
