# Content writing

Voice, action labels and vocabulary, casing, punctuation, length budgets, and the copy patterns for errors,
validation, empty states, toasts, confirmations, hints, numbers, dates and translations. Read it before writing or
reviewing any interface text.

## Contents

1. Voice
2. Action labels
3. Action vocabulary
4. Casing and punctuation
5. Length budgets
6. Errors and validation
7. Empty states, toasts, confirmations and fixed patterns
8. Hints and tooltips
9. Numbers and dates
10. Internationalization
11. Rules added in this file

## 1. Voice

- Talk to the person: second person, present tense, active voice. en uses contractions ("can't", "haven't");
  pt-BR uses "você" (often implicit); es-419 uses "tú" ("Puedes", "Revisa", "Inténtalo").
- Direct and natural: what happened, what to do. No blame ("You entered…"), no "Oops", no exclamation marks, no
  emojis, no marketing adjectives, no internal jargon.
- One noun per entity everywhere: title, button, toast and empty state call a Project a "project".

## 2. Action labels

- Verb + object, 1–4 words, no period [TXT-01]: en imperative ("Create project"), pt-BR and es infinitive ("Criar
  projeto", "Crear proyecto"). The verb comes from section 3 [TXT-02]; the icon matches it [BTN-06].
- A bare verb is enough only when the object is the title of the surrounding dialog or sheet ("Save", "Cancel").
  Destructive actions always repeat the object ("Delete project") [OVL-09].
- In progress: same button, gerund + "…": "Saving…" · "Salvando…" · "Guardando…"; "Deleting…" · "Excluindo…" ·
  "Eliminando…"; "Loading…" · "Carregando…" · "Cargando…" [BTN-07].

| Avoid | Use | Why |
|---|---|---|
| New project · Novo projeto | Create project · Criar projeto | verb + object |
| OK · Yes · Confirm | Delete project | repeats the verb of the question |
| Submit | Save changes | says what happens |
| Close or Cancel in a sheet footer | Back | one exit label [OVL-03] |
| Click here · Learn more | View report | names the destination |
| Saving... | Saving… | typographic ellipsis [TXT-04] |

## 3. Action vocabulary

Equivalents as used in en-US, pt-BR and es-419 interface copy [TXT-02].

| Intent | en | pt-BR | es | Use for |
|---|---|---|---|---|
| Change data | Change | Alterar | Cambiar | data, choices, limits, permissions of something that exists ("Change project details" · "Alterar projeto" · "Cambiar datos del proyecto") |
| Edit content | Edit | Editar | Editar | authored content: text, note, document body |
| Replace | Replace | Trocar | Reemplazar | swap one thing for another: file, image, key |
| Configure | Configure | Configurar | Configurar | how something works: notifications, rules, integrations |
| Add | Add | Adicionar | Agregar | put an item into a collection: a member into a project, a tag onto a task |
| Create | Create | Criar | Crear | a new standalone entity |
| Delete | Delete | Excluir | Eliminar | permanent removal, always confirmed [OVL-09] |
| Remove | Remove | Remover | Quitar | unlink; the item still exists elsewhere |
| Archive | Archive | Arquivar | Archivar | hide from active lists, reversible ("Unarchive" · "Desarquivar" · "Desarchivar") |
| Back | Back | Voltar | Volver | leave a sheet, a step or the discard dialog without acting |
| Cancel | Cancel | Cancelar | Cancelar | dismiss a confirmation; stop an operation in progress |
| Save | Save · Save changes | Salvar · Salvar alterações | Guardar · Guardar cambios | persist edits |
| Try again | Try again | Tentar novamente | Intentar de nuevo | transient failures only [STA-06] |
| Discard changes | Discard changes | Descartar alterações | Descartar cambios | the discard dialog [OVL-10] |
| Clear filters | Clear filters | Limpar filtros | Limpiar filtros | no-results state and filter bar [STA-04] |
| Refresh data | Refresh data | Atualizar dados | Actualizar datos | conflict 409 [STA-12] |
| View | View details | Ver detalhes | Ver detalles | open a read view |

A word the user asks for, or the product already uses ("Edit", "Editar"), wins over this table: keep it in every screen.

- "Delete" never means unlink and "Remove" never means permanent deletion: the verb tells the user what survives.
- en uses "Switch" to move between alternatives: "Switch account" · "Trocar conta" · "Cambiar cuenta".
- pt-BR: infinitive labels; "Criar X", never "Novo X"; "Excluir" (definitive) ≠ "Remover" (unlink); "Alterar" for
  data ≠ "Editar" for content; "Trocar" for replacing; "Configurar" for behavior; "Adicionar" for collections.
- es-419: infinitive labels; "Eliminar" for delete, "Quitar" for remove, "Agregar" (not "Añadir"), "Guardar" for
  save; "Cambiar" also covers replace in casual copy, so prefer "Reemplazar" when the difference matters.

## 4. Casing and punctuation

- Sentence case everywhere: titles, labels, buttons, column headers, menu items, tabs, toasts [TXT-03]. Title Case
  (en) only for module and navigation names.
- Uppercase only through CSS `text-transform` (sidebar group labels, landing eyebrow); strings stay in sentence
  case [TXT-11].
- Never "successfully", "com sucesso", "correctamente" [TXT-04].

| Element | Rule | Example |
|---|---|---|
| Titles, labels, buttons, headers, menu items, control names | no final period | Create project |
| Confirmation titles | end with "?"; es also opens with "¿" | Delete project? · ¿Eliminar proyecto? |
| Descriptions, hints, errors, validation, toasts | end with a period | Project deleted. |
| In progress | "…" (U+2026), never "..." [TXT-04] | Saving… |
| Metadata | " · " (middle dot with spaces) | 12 tasks · Updated today |
| Ranges | "–" (en dash, no spaces) | 1–20 of 52 · 09:00–18:00 |
| Names inside sentences | typographic quotes “ ” | The project “Website” will be deleted. |

## 5. Length budgets

Word counts; a placeholder counts as one word [TXT-05].

| Text | Typical (median) | Maximum |
|---|---|---|
| Action label | — | 4 [TXT-01] |
| Title (page, dialog, sheet, panel) | 3 | 6 |
| Description, subtitle | 13 | 24 |
| Hint (inline help, info hint) | 15 | 29 |
| Error message | 10 | 18 |
| Toast | 4 | 7 |

- Budgets apply to every shipped language; pt-BR and es usually run longer than en, so layouts must not depend on en
  lengths.
- Over budget: cut first, then move detail into an info hint (section 8), never into a longer paragraph.

## 6. Errors and validation

Title = what happened; message = what to do, in the imperative [TXT-06]. No technical identifiers [TXT-10].

| Situation | Title | Message |
|---|---|---|
| Connection | Unstable connection | Try again in a moment. If it continues, check your internet connection. |
| Server (5xx) | Service temporarily unavailable | Try again in a moment. If the problem persists, contact support. |
| Permission | You don't have permission for this action | Ask an administrator for access. |
| Not found | Content not found | It may have been deleted. Go back to the list. |
| Conflict | This item changed while you were editing | Refresh the data, then apply your changes again. |
| Session | Your session has ended | Log in again to continue. |
| Rate limit | Too many attempts | Wait {seconds} seconds before trying again. |

| | en | pt-BR | es |
|---|---|---|---|
| Title | Unstable connection | Conexão instável | Conexión inestable |
| Message | Try again in a moment. If it continues, check your internet connection. | Tente novamente em instantes. Se continuar, verifique sua conexão com a internet. | Inténtalo de nuevo en unos instantes. Si continúa, revisa tu conexión a internet. |

**Validation** states the rule or the fix, under the field, at most 18 words, with a period; shown on submit and
cleared while the user edits [FRM-04, FRM-06]. Avoid "Invalid value", "Error" and "Field required" alone.

| Case | en | pt-BR | es |
|---|---|---|---|
| Required | Enter the project name. | Informe o nome do projeto. | Ingresa el nombre del proyecto. |
| Format | Enter an email like name@example.com. | Informe um e-mail como nome@exemplo.com. | Ingresa un correo como nombre@ejemplo.com. |
| Length | Use up to 80 characters. | Use até 80 caracteres. | Usa hasta 80 caracteres. |
| Range | Choose a date after today. | Escolha uma data posterior a hoje. | Elige una fecha posterior a hoy. |
| Duplicate | A project with this name already exists. | Já existe um projeto com este nome. | Ya existe un proyecto con este nombre. |

## 7. Empty states, toasts, confirmations and fixed patterns

| Pattern | en | pt-BR | es |
|---|---|---|---|
| Empty, no data: title | No projects yet | Nenhum projeto cadastrado | Todavía no hay proyectos |
| Empty, no data: action | Create project | Criar projeto | Crear proyecto |
| No results: title | No results | Nenhum resultado | Sin resultados |
| No results: description | Adjust your search or filters. | Ajuste a busca ou os filtros. | Ajusta la búsqueda o los filtros. |
| No results: action | Clear filters | Limpar filtros | Limpiar filtros |
| Toast | Project created. | Projeto criado. | Proyecto creado. |
| Toast | Changes saved. | Alterações salvas. | Cambios guardados. |
| Toast | Member removed. | Membro removido. | Miembro quitado. |
| Confirmation title | Delete project? | Excluir projeto? | ¿Eliminar proyecto? |
| Irreversible note | This action can't be undone. | Esta ação não pode ser desfeita. | Esta acción no se puede deshacer. |
| Discard title | Discard changes? | Descartar alterações? | ¿Descartar cambios? |
| Discard description | Changes you haven't saved will be lost. | As alterações ainda não salvas serão perdidas. | Se perderán los cambios que no hayas guardado. |
| Read-only strip | You can view these settings, but you can't change them. | Você pode consultar estas configurações, mas não alterá-las. | Puedes ver estas configuraciones, pero no cambiarlas. |
| Usage | {used} of {limit} in use | {used} de {limit} em uso | {used} de {limit} en uso |
| Stale data | Couldn't refresh. Showing the last loaded data. | Não foi possível atualizar. Exibindo os últimos dados. | No se pudo actualizar. Mostrando los últimos datos. |
| Row menu label | Actions for {name} | Ações para {name} | Acciones para {name} |
| Info hint label | About {topic} | Sobre {topic} | Acerca de {topic} |
| Dependency link | Open required setting | Abrir configuração necessária | Abrir configuración necesaria |

- Empty, no data: the description says what the entity is for and how to start (one sentence).
- Toasts: object + past participle + period, at most 7 words [TST-01]. Add "Undo" or "View project" as the action
  when useful, never a second sentence of praise.
- Confirmations: title = verb + object + "?"; description = consequence, plus the irreversible note only when true;
  buttons "Cancel" + the same verb ("Delete project"). Full template in [overlays.md](overlays.md).

## 8. Hints and tooltips

Use the three hint levels instead of long visible text [TIP-01]:

1. **Inline help** under a field: 12px, at most 29 words, with a period.
2. **Info hint** ("About {topic}"): concepts, rules and consequences, 1–3 sentences, at most 29 words.
3. **Tooltip or control hint**: the name of an icon-only control, without period ("Edit project"), or why a
   control is blocked, as a sentence ("Projects with open tasks can't be deleted.").

- A disabled reason says why and, when possible, how to unblock it. Essential instructions never live only in a
  hint, and never in the `title` attribute [TIP-02].

## 9. Numbers and dates

Format with `Intl` and the UI locale; never build dates or numbers by hand [TXT-08].

| Use | `Intl` options | en-US | pt-BR | es-419 |
|---|---|---|---|---|
| Table date | `{ day: '2-digit', month: '2-digit', year: 'numeric' }` | 12/18/2026 | 18/12/2026 | 18/12/2026 |
| Date and time | `{ dateStyle: 'short', timeStyle: 'short' }` | 12/18/26, 2:05 PM | 18/12/2026, 14:05 | 18/12/26, 2:05 p.m. |
| Full (tooltip) | `{ dateStyle: 'long', timeStyle: 'short' }` | December 18, 2026 at 2:05 PM | 18 de dezembro de 2026 às 14:05 | 18 de diciembre de 2026 a las 2:05 p.m. |
| Relative | `RelativeTimeFormat` with `{ numeric: 'auto' }` | yesterday | ontem | ayer |
| Number | `NumberFormat()` | 1,234,567.5 | 1.234.567,5 | 1,234,567.5 |

- Tables use numeric short dates; add the time only when it matters (logs, schedules, audit, deadlines).
- Relative labels ("Today", "Yesterday") only for recent activity; older items show the numeric date. Put the full
  date and time in a tooltip and in `<time datetime="…">`. Capitalize a relative label that starts a cell.
- Tabular figures in tables, KPIs, counters and pagination [TYP-04]; percentages with `style: 'percent'`; currency
  with `style: 'currency'` and an explicit currency code; compact notation ("1.2K") only in KPIs, with the full
  value in a tooltip.

## 10. Internationalization

- Every user-visible string comes from a translation key: labels, `aria-label`, sr-only text, placeholders, toasts,
  page titles, validation [TXT-07]. Keys by feature and purpose (`projects.actions.create`,
  `projects.toasts.deleted`); shared verbs in a common namespace (`common.actions.cancel`).
- Plurals through the library's plural categories (`Intl.PluralRules`: en one/other; pt-BR and es-419
  one/many/other); never `count === 1 ? … : …` [TXT-09].
- No concatenation: one key per full sentence with named placeholders ("{count} tasks", "Delete {name}?"); word
  order and agreement differ by language. Use one key per entity when gender or number changes the sentence
  ("Projeto criado." · "Tarefa criada.") [TXT-09].
- Every key exists in every locale the project ships; no fallback to another language on screen [TXT-12]. When
  restructuring, never delete keys; rename them in every locale.
- `<html lang>` matches the UI language [A11Y-03].
- Interface text is in the project's language(s); the agent talks to the user in the user's language. Without
  i18n, write UI text in the language the project's UI already uses; in a new project, ask once.

## 11. Rules added in this file

| ID | Rule | Criterion |
|---|---|---|
| TXT-08 | Dates and numbers through `Intl` with the UI locale; numeric short dates in tables; relative time only for recent activity, with the full date in a tooltip | S: no display strings built from `getDate()`/`getMonth()` or `toFixed()` |
| TXT-09 | No sentence concatenation; plurals through plural categories | S: no translated fragments joined with `+` or template literals; no `count === 1` branches |
| TXT-10 | No technical identifiers in user-facing text (HTTP status, error codes, exception names, internal IDs) | S: locale scan for status codes, "Error:", "Exception", "undefined", "null" returns 0 |
| TXT-11 | Uppercase only through CSS `text-transform`; strings stored in sentence case | S: no all-caps words in locale files except acronyms |
| TXT-12 | Every key exists in every shipped locale | S: identical key sets across locale files |
