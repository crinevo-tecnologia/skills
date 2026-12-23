---
name: nothing-abrupt
description: The request never mentions animation, yet every change the user causes must animate in and out [MOT-12].
tags: [create, motion, forms, pt-br]
runs: 2
max_turns: 15
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Usando a skill crinevo-design, escreva em um único bloco o HTML, o CSS e o JavaScript puros, sem bibliotecas, de um
diálogo "Criar envio" que funcione: a pessoa escolhe a forma de entrega ("Retirada" mostra a loja; "Transportadora" mostra
endereço e prazo), liga ou desliga "Incluir seguro" (mostra o valor segurado), adiciona e remove itens da lista de volumes e
vê as mensagens de erro ao enviar com campos vazios. Inclua o botão que abre o diálogo. Responda com o código; não há projeto
em disco.
