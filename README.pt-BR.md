# Crinevo Skills

Agent Skills da Crinevo Tecnologia: skills reutilizáveis e opinativas para o Claude e outros agentes compatíveis
com o padrão aberto [Agent Skills](https://agentskills.io).

[English](README.md)

| Skill | Versão | O que faz |
|---|---|---|
| [crinevo-design](plugins/crinevo-design/skills/crinevo-design/SKILL.md) | 1.2.0 | Design system opinativo e mensurável para interfaces web: cria, audita e reestrutura telas |

## crinevo-design

<img src="plugins/crinevo-design/.claude-plugin/icon.png" alt="" width="72" height="72">

Um design system para aplicações web e suas páginas de divulgação, escrito como regras verificáveis. Cada regra
tem um ID, um valor mensurável (px, ms, razão de contraste) e uma forma de conferência, e o agente faz uma
autoauditoria contra a checklist antes de dar a tarefa por concluída.

**Modos**
- **Criar** — telas, fluxos e esqueletos de projetos novos (shell com sidebar recolhível, header e footer;
  listagens; formulários; sheets e diálogos; estados; landing e telas de acesso).
- **Auditar** — relatório somente leitura, com achados por ID de regra, evidência, severidade e plano por
  camada. Nenhum arquivo é alterado.
- **Aplicar** — reestrutura uma interface existente uma camada por vez (tokens → componentes base → telas), só
  com a sua aprovação, preservando funcionamento, acessibilidade e traduções.

**Destaques**
- Temas claro, escuro e sistema; paleta padrão índigo ardósia ou gerada a partir da cor da sua marca, com todos
  os pares de contraste em WCAG 2.x AA ou melhor.
- Implementações de referência em CSS custom properties e Tailwind CSS v4.
- Precedência: sem pedido explícito, as instruções de design do seu projeto prevalecem; com pedido explícito, a
  skill prevalece só em visual e layout e lista cada conflito.
- Validação visual opcional no navegador que você escolher, com uma sonda de layout somente leitura (salto de
  layout, alvos, contraste, movimento, saída de overlays, mutações de DOM na revalidação).
- O agente conversa no seu idioma e escreve os textos de interface no idioma do projeto.

### Instalação

**Claude Code** — adicione o marketplace uma vez e instale o plugin:

```text
/plugin marketplace add crinevo-tecnologia/skills
/plugin install crinevo-design@crinevo
```

Pelo terminal, os mesmos dois passos:

```bash
claude plugin marketplace add crinevo-tecnologia/skills
```

```bash
claude plugin install crinevo-design@crinevo --scope user
```

Escopos: `user`, `project`, `local`. Para atualizar, rode `/plugin marketplace update crinevo` numa sessão ou, no
terminal:

```bash
claude plugin update crinevo-design@crinevo
```

A versão nova carrega na próxima sessão, ou após `/reload-plugins` numa sessão aberta. Marketplaces de terceiros não se
atualizam sozinhos por padrão; ative na aba Marketplaces do `/plugin` se quiser.

*Para um time num projeto* — versione isto no `.claude/settings.json` do projeto:

```json
{
  "extraKnownMarketplaces": {
    "crinevo": {
      "source": { "source": "github", "repo": "crinevo-tecnologia/skills" },
      "autoUpdate": true
    }
  },
  "enabledPlugins": {
    "crinevo-design@crinevo": true
  }
}
```

O marketplace é registrado quando cada pessoa confia na pasta do projeto. O `enabledPlugins` não instala o
plugin sozinho: cada pessoa roda `claude plugin install crinevo-design@crinevo --scope project` uma vez.

**Claude (claude.ai)** — baixe `crinevo-design-v<versão>.zip` nas
[releases](https://github.com/crinevo-tecnologia/skills/releases) e, em *Explorar → Plugins → Adicionar*,
envie o zip como skill. Nos planos Team e Enterprise, um administrador precisa liberar skills antes.
Para atualizar, remova a versão atual e envie o zip novo; substituir a skill no lugar não está documentado.
Uma skill enviada pelo claude.ai também ficou disponível no Claude Code logado na mesma conta
(como `/crinevo-design:crinevo-design`).

**Codex** — copie a pasta da skill para um diretório de skills que o Codex lê:

```bash
git clone https://github.com/crinevo-tecnologia/skills.git
cp -R skills/plugins/crinevo-design/skills/crinevo-design ~/.agents/skills/
```

Use `.agents/skills/` dentro de um repositório para compartilhar com o projeto. Acione com `$crinevo-design` ou
deixe o Codex escolher pela descrição.

**Outros agentes** compatíveis com Agent Skills — copie `plugins/crinevo-design/skills/crinevo-design` para a
pasta de skills do agente. A pasta é autossuficiente (licença, aviso, referências, scripts e assets).

### Uso

- "Use o crinevo-design para criar a página de listagem de projetos com busca, filtros e paginação."
- "Audite esta tela com o crinevo-design e diga o que corrigir." (nenhum arquivo é alterado)
- "Aplique o crinevo-design neste app." (o agente varre o projeto, lista conflitos e pede aprovação por camada)
- "Gere a paleta do crinevo-design para a cor da marca #0f766e."

Os scripts exigem Node.js 18 ou mais recente e não têm dependências.

Cite "crinevo-design" no pedido e o agente carrega a skill. Ela é conservadora de propósito: um pedido genérico de
interface pode não acioná-la, e as instruções de design do próprio projeto prevalecem. Para forçar o uso:

| Ferramenta | Acionamento explícito |
|---|---|
| Claude Code (plugin) | `/crinevo-design:crinevo-design` (digite `/crinevo` e escolha na lista) |
| Claude Code (pasta copiada para `~/.claude/skills/` ou `.claude/skills/`) | `/crinevo-design` |
| Codex | `$crinevo-design` |
| Claude (claude.ai) | Peça pelo nome: "use a skill crinevo-design para…" |

### Testado × deve funcionar

| Ambiente | Situação |
|---|---|
| Claude Code (plugin) | Testado: a versão 1.2.0 passou em 11 de 11 casos do `claude plugin eval`, com 2 execuções cada (23/12/2026, Claude Opus). Modelos menores não foram avaliados |
| Claude (upload no claude.ai) | Testado com o zip da 1.0.0: upload aceito, aciona em pedido de interface, não aciona em pergunta de backend. O zip da 1.2.0 tem a mesma estrutura |
| Codex | Ainda não testado — release pendente |
| Outros clientes de Agent Skills | Deve funcionar (não testado) |

## Estrutura do repositório

```text
.claude-plugin/marketplace.json     marketplace do Claude Code
plugins/<plugin>/
  .claude-plugin/plugin.json        manifesto do plugin (a versão fica aqui)
  CHANGELOG.md
  evals/                            casos de avaliação do `claude plugin eval` (resultados ficam locais)
  skills/<skill>/                   a pasta da skill (é o conteúdo do zip da release)
tests/                              testes dos scripts
.github/                            CI, workflow de release e verificações do repositório
```

## Contribuição

Rode as verificações antes de abrir um pull request:

```bash
node .github/scripts/check-public.mjs --verbose
node --test tests/*.test.mjs
claude plugin validate --strict ./plugins/crinevo-design
```

Depois de mudar uma receita, rode `node .github/scripts/build-components.mjs`, que regenera os componentes prontos, depois
sirva a raiz do repositório e meça `tests/fixtures/recipes-page.html` como o cabeçalho dela
explica. As avaliações consomem o seu próprio uso:

```bash
claude plugin eval ./plugins/crinevo-design --scaffold --allow-tools Bash Write Edit --no-publish
```

As releases têm tag por skill (`crinevo-design-v1.2.0`); o workflow de release anexa um zip por skill.

## Licença

[Apache License 2.0](LICENSE). Veja o [NOTICE](NOTICE). As fontes recomendadas (Inter e Sora) usam a SIL Open
Font License 1.1 e não estão incluídas.
