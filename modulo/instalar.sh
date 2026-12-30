#!/bin/sh
# Liga o módulo dos Anexos na conversa. Não grava regras, não sobe serviço e não abre porta: quem anexa é a janela do
# app (o código dela, em codigo/, vem dentro do app), e o que mostra o clipe nas conversas de uma máquina é este módulo
# estar ligado nela. Quem marca o módulo como ligado é o meu-bot, quando este script termina bem.
# Quem roda é o meu-bot (página Módulos), neste computador ou por SSH numa cópia desta pasta: nada aqui olha para fora dela.
# Recebe MODULO_DIR (a pasta do módulo na máquina). Pode rodar de novo à vontade: versão nova chama de novo.
set -eu
: "${MODULO_DIR:?rode pelo meu-bot (página Módulos): falta MODULO_DIR}"
mkdir -p "$MODULO_DIR"
chmod go-rwx "$MODULO_DIR"
echo "anexos=ligado (o clipe aparece ao lado do Novo; arrastar um arquivo para a caixa de escrever também anexa)"
