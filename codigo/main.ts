/**
 * Anexos na conversa, processo principal: nada. Os arquivos que esperam a próxima mensagem vivem na janela
 * (`pagina.ts`), junto da conversa; quem os leva até a máquina do agente é o próprio app. O contrato pede os dois
 * lados; este existe para o core ter o que ativar e encerrar.
 */
import type { AtivarRecurso } from "meu-bot/recurso-main";

export const ativar: AtivarRecurso = () => ({ encerrar() { /* nada foi iniciado */ } });
