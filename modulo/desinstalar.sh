#!/bin/sh
# Desliga o módulo dos Anexos na conversa. Não há o que tirar da máquina: o instalador não grava nada além da pasta do
# módulo, que é do meu-bot. Quem tira o clipe das conversas é o app, ao ver o módulo desligado. As cópias que o app
# levou para a pasta de passagem desta máquina não são deste módulo: o próprio app apaga as antigas.
set -eu
: "${MODULO_DIR:?rode pelo meu-bot (página Módulos): falta MODULO_DIR}"
echo "anexos=desligado (o clipe sai das conversas desta máquina)"
