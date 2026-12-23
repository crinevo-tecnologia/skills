---
name: create-listing-pt-br
description: Portuguese conversation; UI text in Portuguese; listing recipe applied.
tags: [create, listing, pt-br]
runs: 2
max_turns: 15
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill]
---

Usando a skill crinevo-design, monte o HTML com classes do Tailwind CSS v4 de uma página de listagem de
"Documentos" de um sistema administrativo em português: cabeçalho com ação de criar, busca, filtro de
situação, tabela (nome, autor, situação, atualizado em, ações) e paginação. Responda com o código; não há
projeto em disco.
