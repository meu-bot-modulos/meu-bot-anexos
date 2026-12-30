/**
 * Anexos na conversa, a regra (pura): juntar os arquivos que chegam aos que a conversa já tem, dizer por que algum
 * ficou de fora e escrever o tamanho na etiqueta. Sem tela e sem o app: testável com `node --test`.
 */
import type { ArquivoDaMensagem, LimitesDosArquivos } from "meu-bot/recurso-pagina";

/** O aviso de quando uma pasta vem junto: ela não vai como arquivo. */
export const AVISO_DA_PASTA = "Pasta não entra como anexo: anexe os arquivos dela, ou escreva o caminho da pasta na mensagem.";

/**
 * O tamanho na etiqueta: "820 B", "340 KB", "1,2 MB" (uma casa só abaixo de 10 MB). A unidade é escolhida depois de
 * arredondar: o que arredonda para 1024 KB vira "1,0 MB", e o que arredonda para 10,0 MB vira "10 MB".
 */
export function rotuloDoTamanho(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = Math.round(bytes / 1024);
  if (kb < 1024) return `${kb} KB`;
  const mb = bytes / 1024 / 1024, umaCasa = Math.round(mb * 10) / 10;
  return `${umaCasa < 10 ? umaCasa.toFixed(1).replace(".", ",") : Math.round(mb)} MB`;
}

/**
 * Junta os arquivos novos aos que a conversa já tem: sem repetir o mesmo caminho, até `limites.porMensagem`, cada um
 * até `limites.bytesPorArquivo`. `recusa` diz por que algum ficou de fora (uma frase só), ou null. Não mexe nas listas
 * de origem.
 */
export function juntar(atuais: readonly ArquivoDaMensagem[], novos: readonly ArquivoDaMensagem[], limites: LimitesDosArquivos): { lista: ArquivoDaMensagem[]; recusa: string | null } {
  const lista = [...atuais];
  let grande: string | null = null, sobrou = 0;
  for (const a of novos) {
    if (a.caminho === "" || lista.some((x) => x.caminho === a.caminho)) continue;
    if (a.bytes > limites.bytesPorArquivo) { grande ??= a.nome; continue; }
    if (lista.length >= limites.porMensagem) { sobrou++; continue; }
    lista.push(a);
  }
  const recusa = grande !== null ? `${grande} tem mais de ${rotuloDoTamanho(limites.bytesPorArquivo)} e ficou de fora.`
    : sobrou > 0 ? `No máximo ${limites.porMensagem} ${limites.porMensagem === 1 ? "arquivo" : "arquivos"} por mensagem: ${sobrou === 1 ? "um ficou" : `${sobrou} ficaram`} de fora.` : null;
  return { lista, recusa };
}

/** A lista sem o arquivo deste caminho (o ✕ da etiqueta). */
export const semOArquivo = (lista: readonly ArquivoDaMensagem[], caminho: string): ArquivoDaMensagem[] => lista.filter((a) => a.caminho !== caminho);
