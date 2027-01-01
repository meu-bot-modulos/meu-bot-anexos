# Anexos na conversa do meu-bot

[![MBP 1](https://img.shields.io/badge/MBP-1-2f6feb)](https://github.com/meu-bot-modulos/meu-bot-protocol)

Um **adicional** do [meu-bot](https://github.com/diegofornalha/meu-bot): mande arquivos junto com a mensagem. Imagens,
PDFs, planilhas, o que for: você escolhe pelo clipe ao lado do Novo, ou arrasta para a caixa de escrever, e o bot lê
cada arquivo antes de responder.

- Cada arquivo vira uma etiqueta acima da caixa, com o nome e o tamanho. O ✕ tira o arquivo antes de a mensagem sair.
- A mensagem pode ir só com arquivos, sem texto. Os nomes aparecem na sua bolha.
- Até 10 arquivos por mensagem, cada um com até 30 MB. O que passa disso fica de fora, com um aviso na conversa.
- Pasta não vai como anexo: anexe os arquivos dela, ou escreva o caminho da pasta na mensagem.
- Cada conversa tem os seus arquivos. Eles esperam na janela: fechar a conversa ou o app os tira da caixa (os arquivos
  continuam no seu computador).
- Enquanto o bot responde, a mensagem com arquivos não sai: mande quando a resposta terminar.

## Como instalar

No meu-bot (e nos apps feitos dele, como o Claude Code Compartilhado), abra **Módulos › Adicionais** e use o cartão
"Anexos na conversa":

1. **Assinar** leva ao pagamento. No teste grátis do Pro os anexos já vêm incluídos.
2. Com o adicional na conta, o cartão mostra "Falta instalar". **Instalar** abre a prévia deste repositório em Meus
   módulos; instalar já liga o módulo.
3. Nas conversas daquela máquina, o clipe aparece ao lado do Novo.

Os anexos valem **por máquina**: para tê-los nas conversas de outra máquina, instale o módulo nela também. Instalado,
o módulo aparece em **Módulos › Meus módulos**, onde se atualiza e se remove. Também dá para importá-lo por lá,
colando o link deste repositório.

## As duas partes deste repositório

| Parte | Onde | Como chega |
|---|---|---|
| **O módulo** | `modulos.json` e `modulo/` | O cartão (ou Meus módulos) o instala na máquina, do último commit daqui. Ele não grava regras nem sobe serviço: o módulo ligado é o que diz ao app para mostrar o clipe nas conversas daquela máquina |
| **O código da janela** | `recurso.json` e `codigo/` | Vem **dentro do app**: entra no empacotamento, do commit aprovado no `recursos.json` do meu-bot. Com o app aberto, nada daqui é baixado para rodar na janela |

Por isso "Atualizar" o módulo não muda os anexos: o comportamento novo chega com a versão do app que trouxer o commit
novo. E o clipe só aparece com as duas coisas, o adicional na conta e o módulo ligado na máquina; sem uma delas, a
conversa leva só texto, e o arquivo solto na caixa vira um aviso que leva à página Módulos.

## O que é daqui e o que é do app

Aqui mora o que a pessoa faz **antes de mandar**: a lista de arquivos de cada conversa, as etiquetas, o ✕ e os avisos
do que ficou de fora. O resto é do app, para qualquer mensagem com arquivos:

- o clipe e o arrastar para a caixa, que entregam os arquivos a este recurso (`api.conversa.cuidarDosArquivos`);
- conferir cada arquivo e levá-lo até a máquina do bot (em outra máquina, o app copia para uma pasta de passagem lá e
  apaga as cópias com mais de 7 dias);
- o bloco que diz ao bot onde está cada arquivo, e os nomes na bolha;
- os limites: este recurso avisa antes, com os números que o app devolve, e quem recusa de verdade é o app.

## Quem libera não é este repositório

O preço, o teste grátis e quem tem o adicional ficam no meu-bot (`src/shared/adicionais.ts`) e na conta da pessoa. O
`recurso.json` só diz qual é o add-on (`meu-bot-anexos`), e o app recusa o recurso que cite um add-on que não é o
dele. Importar o módulo sem ter o adicional não libera nada: o módulo liga, e o clipe não aparece. E o app confere de
novo ao enviar: mensagem com arquivos só sai para a máquina em que o adicional vale.

## Para quem mexe no código

O código da janela é um **recurso** do meu-bot: mora num repositório próprio e entra no app **no empacotamento**, do
commit aprovado no `recursos.json` do core. A regra inteira está no guia do core, `docs/guia/recursos.md` (a parte do
adicional: "Recurso que é um adicional"); o contrato do módulo, em `docs/guia/modulos.md`.

```
modulos.json            a ficha do módulo (um só): o que a página Módulos mostra e os scripts que ela roda
modulo/instalar.sh      liga o módulo na máquina. Não grava nada: quem anexa é a janela
modulo/desinstalar.sh   desliga
recurso.json            id, api (3), rótulo, descrição, versão e o `adicional`: o add-on e as frases do cartão
codigo/pagina.ts        janela: `montar(api)`. Guarda os arquivos de cada conversa e desenha as etiquetas acima da caixa
codigo/anexos-core.ts   a regra: juntar sem repetir, os limites, as frases do que fica de fora, o tamanho (puro)
codigo/main.ts          processo principal: `ativar(api)`, vazio. Os arquivos que esperam são só da janela
codigo/estilo.css       o estilo das etiquetas
contrato/               cópia dos dois arquivos de tipos do core (api 3), para o `tsc` daqui
tests/                  node --test
```

O código só faz `import type` do contrato (`meu-bot/recurso-main`, `meu-bot/recurso-pagina`): tudo o que usa do app
chega por argumento. A conversa, a caixa de escrever e o espaço acima dela vêm em `api.conversa`. Fora isso, só os
arquivos da própria `codigo/`. Sem dependência npm, sem `electron`.

O desenho usa os tokens do app (`--s-*`, `--r-ctl`, `--line`, `--tint-fraco`, `--muted`, `--fg`, `--bad`,
`--control-hover`, `--accent`), que valem no claro e no escuro. A faixa é pensada primeiro para a janela estreita
(iPhone Duo fechado e 360 px): uma linha só, que rola de lado, e o nome que não cabe vira reticência. Os dois desenhos
da etiqueta (o arquivo e o ✕) são do [Lucide](https://lucide.dev), licença ISC, os mesmos que o app usa.

O `id` do módulo (`anexos`) e o `produto` (`meu-bot-anexos`) são os que a tabela do core espera: o cartão procura esse
módulo na máquina para saber se o clipe aparece nela. O empacotamento do core recusa este repositório se eles mudarem.

### Testar

```sh
npm ci
npm test
```

`tests/pagina.test.mjs` monta o recurso como o app monta, sobre uma conversa de mentira e um DOM de mentira
(`tests/dom.mjs`): os arquivos que chegam, as etiquetas, o que fica de fora, mandar, a recusa que devolve os arquivos,
o ✕, duas conversas, fechar e desligar. `tests/anexos-core.test.mjs` cobre a regra pura. `tests/modulo.test.mjs`
confere a ficha do módulo e roda os dois scripts numa casa de mentira; `tests/manifesto.test.mjs`, as frases do cartão.

### Ver no app

Com o repositório do core ao lado:

```sh
cd ../meu-bot
npm run build
node scripts/recursos.mjs --pasta ../meu-bot-anexos     # compila contra o contrato do core e confere o módulo
npm start
```

No app, em Módulos › Meus módulos, cole o caminho desta pasta no campo do link e instale: vale o último commit dela.
Para ver no pacote, sem instalar o app: `node scripts/package.mjs --variant client-staging --recurso ../meu-bot-anexos`.

### Publicar uma versão

1. Suba a versão no `recurso.json`, no `modulos.json` e no `package.json` (é uma só, e o teste confere), escreva o item
   no `CHANGELOG.md` e crie a tag (`v0.1.0`).
2. No core, um PR troca o `commit` deste recurso no `recursos.json` pelo **hash inteiro** do commit da tag. É esse PR
   que leva o código novo da janela para os apps.

O que muda só no módulo (`modulos.json`, `modulo/`) chega quando a pessoa clica em Atualizar, em Meus módulos; o que
muda em `codigo/`, só com o app.

A pasta `contrato/` é cópia de `src/shared/ipc/recurso.ts` e `src/renderer/recursos/api.ts` do core. Quem vale é o
core: o CI deste repositório compila o recurso com o compilador de lá, confere o `modulos.json` com o leitor do app e
avisa se as cópias ficaram para trás.

## Limites conhecidos

- Os arquivos que esperam não sobrevivem a fechar o app nem a recarregar a janela.
- Desligar ou remover o módulo (ou perder o adicional) tira da caixa os arquivos que esperavam, sem avisar.
- Mensagem com arquivos não entra na Fila de mensagens: ela espera a resposta acabar.
- Por máquina: o módulo ligado numa máquina não mostra o clipe nas conversas de outra.

## Licença

MIT. Veja [LICENSE](LICENSE).
