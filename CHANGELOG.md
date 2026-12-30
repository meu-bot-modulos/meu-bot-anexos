# Mudanças

## 0.1.0 (29 dez 2026)

Os Anexos na conversa saem do repositório do meu-bot e passam a morar aqui, com as duas partes deles: o módulo que o
cartão instala na máquina e o código da janela, que entra no app como recurso.

- **O cartão agora instala.** Em Módulos › Adicionais, com o adicional na conta, o cartão mostra "Falta instalar":
  Instalar importa este repositório, e o módulo aparece em Meus módulos, onde se atualiza e se remove. É o mesmo
  caminho do Tema pelo chat e da Fila de mensagens. O Ligar e o Desligar do cartão passam a ser os do módulo.
- **Os anexos valem por máquina.** O clipe aparece nas conversas da máquina em que o módulo está ligado. Quem já
  usava os anexos instala uma vez em cada máquina onde os quer.
- **O que fica de fora é dito pelo tamanho certo.** O aviso do arquivo grande demais e o do limite por mensagem usam
  os limites que o app cobra, em vez de números escritos aqui.
- **O tamanho na etiqueta escolhe a unidade depois de arredondar**: nada de "1024 KB" nem de "10,0 MB".

As etiquetas só são redesenhadas quando os arquivos mudam: a faixa não perde a rolagem e o ✕ não sai de baixo do
ponteiro quando a caixa de escrever é repintada.
