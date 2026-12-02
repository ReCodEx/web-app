# ReCodEx UI Terminology Glossary (EN ↔ CS)

Reference for translating and proofreading `src/locales/en.json` and `src/locales/cs.json`
(and the `defaultMessage` texts in the sources).

The terms below name specific entities of the application. Always use the listed equivalent,
and never swap terms between entities (e.g., *exercise* ≠ *assignment*).

Table columns: **EN** = English term, **CS** = preferred Czech term (base form),
**Notes** = grammar, usage, and variants to avoid. "Avoid" variants still occur in older strings
of `cs.json`. Replace them when editing those strings, but do not introduce them in new ones.

---

## 1. Critical distinctions (read first)

- **exercise → úloha**: a *template* of a programming problem. It resides in one or more
  *groups of residence* and is not visible to students.
- **assignment → zadaná úloha**: an *instance* of an exercise assigned in a particular group,
  with deadlines and points. Students submit solutions to assignments.
  - When the context is unambiguous (a group page, a table column), the Czech UI shortens it to
    "úloha" (e.g., `app.group.assignments` = "Úlohy", `app.solutionsTable.assignment` = "Úloha").
    Never shorten it in a text that also mentions exercises.
- **zadání** (Czech) means the *specification / task text* ("Kompletní zadání" = Complete description).
  Do not use "zadání (úlohy)" for the assignment entity in new strings
  (legacy example: `app.editAssignment.deleteAssignment` = "Smazat zadání úlohy").
- **to assign → zadat** (úlohu ve skupině / do skupiny). "Assigned in group" = "Zadáno ve skupině".
- **solution → řešení** is the uploaded work (files). **submission → odevzdání** is the act or
  record of submitting, and each submission is evaluated. "odevzdané řešení" = submitted solution. One solution may have multiple submissions (evaluations). Submission in the context of (re)evaluation is "vyhodnocení".
- **supervisor → vedoucí** is a group *role*. **teacher → vyučující** is the generic word for teaching staff. Do not interchange them in role-specific texts.
- **termín** means both *deadline* ("termín odevzdání") and *exam term* ("zkouškový termín").
  Add the qualifier when both meanings may appear in one text.
- **pipeline** stays in English in both languages (in Czech: feminine, indeclinable).

---

## 2. Core entities

| EN | CS | Notes |
|---|---|---|
| exercise | úloha | fem.; pl. úlohy; "Exercise Detail" = "Podrobnosti úlohy" |
| assignment | zadaná úloha | pl. zadané úlohy; "Assignment Detail" = "Podrobnosti zadané úlohy"; avoid "zadání úlohy" |
| shadow assignment | stínová úloha | points are awarded manually, no submissions |
| exam assignment | zkoušková úloha | |
| bonus assignment | bonusová úloha | |
| group | skupina | |
| subgroup / sub-group | podskupina | avoid "pod-skupina" |
| root group | kořenová skupina | avoid "primární skupina" |
| parent group | rodičovská skupina | |
| group of residence / home group | domovská skupina | where an exercise *resides*; "Groups of Residence" = "Domovské skupiny"; avoid "domácí skupina" |
| regular group | běžná skupina | group type |
| organizational group | organizační skupina | group type; holds no students or assignments |
| exam group | zkoušková skupina | group type |
| public group | veřejná skupina | |
| archived group | archivovaná skupina | |
| instance | instance | |
| license | licence | |

## 3. Solutions, submissions, evaluation

| EN | CS | Notes |
|---|---|---|
| solution | řešení | neuter; same form in sg./pl. nominative; adjectives agree: akceptované, revidované, privátní |
| reference solution | referenční řešení | avoid "vzorové řešení" |
| submit | odevzdat | "Submit New Solution" = "Odevzdat nové řešení" |
| submission | odevzdání / odevzdané řešení | |
| submission attempt | pokus (o odevzdání) | "Submission attempts" = "Počet pokusů" |
| resubmit | znovu vyhodnotit | "Resubmit All" = "Znovu vyhodnotit vše"; avoid "resubmit" in Czech |
| evaluation | vyhodnocení | avoid "evaluace" |
| evaluate / re-evaluate | vyhodnotit / znovu vyhodnotit | re-evaluation = opětovné vyhodnocení |
| submission failure | neúspěšné odevzdání | "Submission Failures" = "Neúspěšná odevzdání" |
| accept (a solution) | akceptovat | "Accept as Final" = "Akceptovat jako finální" |
| accepted solution | akceptované řešení | |
| revoke (acceptance) | zrušit akceptaci | short button: "Odakceptovat" |
| best solution | nejlepší řešení | |
| note (on a solution) | poznámka | |
| entry point | vstupní bod | bootstrap file = zaváděcí soubor |
| runtime environment | běhové prostředí | short: "prostředí"; "Used language" = "Použitý jazyk" |
| exclusive (runtime) environment | exkluzivní běhové prostředí | |
| plagiarism | plagiát (the copied work) / plagiátorství (the act) | |
| similarities | podobnosti | page name "Similarities" = "Podobnosti" |
| suspected source | předpokládaný zdroj | |

## 4. Points and scoring

| EN | CS | Notes |
|---|---|---|
| points | body | |
| points limit | bodový limit | |
| max. points | maximum bodů / max. bodů | |
| bonus points | bonusové body | |
| points override | přenastavení bodů | |
| awarded points | přidělené body | |
| final score | výsledné body | |
| score | skóre | |
| correctness | správnost | |
| correctness threshold | hranice správnosti | |
| scoring algorithm | hodnoticí algoritmus | spelling "hodnoticí", not "hodnotící" |
| score configuration | konfigurace skóre | |
| weighted average | vážený průměr | |
| test weight | váha testu | |
| deadline | termín (odevzdání) | avoid "deadline" in Czech |
| first / second deadline | první / druhý termín | |
| dual deadlines | dva termíny | |

## 5. People and roles

| EN | CS | Notes |
|---|---|---|
| user | uživatel | |
| student | student | |
| supervisor | vedoucí | adjectival noun: vedoucího, vedoucímu, vedoucím; pl. vedoucí |
| empowered supervisor | zplnomocněný vedoucí | |
| supervisor-student | vedoucí-student | |
| administrator / admin (of a group) | administrátor (skupiny) | |
| superadmin / main administrator | hlavní administrátor | |
| observer | pozorovatel | |
| teacher | vyučující | adjectival noun; avoid "učitel" in new strings |
| author | autor | |
| reviewer | recenzent | |
| member / membership | člen / členství | |
| role / effective role | role / efektivní role | |

## 6. Group management and exams

| EN | CS | Notes |
|---|---|---|
| join group | stát se členem / přidat se do skupiny | |
| leave group | opustit skupinu | |
| invitation | pozvánka | |
| archive (verb) | archivovat | |
| excavate from archive | vrátit archivaci | the unusual English wording is intentional |
| relocate group | přemístit skupinu | |
| detaining (group flag) | zadržuje studenty | |
| exam | zkouška | |
| exam term | zkouškový termín | "Exam Terms" = "Zkouškové termíny" |
| lock in (student) | zamknout se | locked student = zamčený student; locked mode = uzamčený režim |
| unlock | odemknout | |
| lock type / access limit | typ zámku / omezení přístupu | |
| lock levels: accepted / reviewed / restricted / visible | akceptované / revidované / nepřístupné / viditelné | |

## 7. Exercise configuration and evaluation backend

| EN | CS | Notes |
|---|---|---|
| exercise configuration | konfigurace úlohy | |
| simple / advanced configuration | jednoduchá / pokročilá konfigurace | |
| test | test | |
| test result | výsledek testu | |
| judge | sudí | adjectival noun: sudího, sudím; pl. sudí; gen. pl. sudích |
| custom judge | vlastní sudí | |
| judge log | log sudího | primary / secondary log = primární / sekundární log |
| limits | limity | execution limits = běhové limity |
| time / memory limit | časový / paměťový limit | |
| hardware group | hardwarová skupina | abbreviation "HW skupina" |
| wall time | wall-time | |
| CPU time | cpu-time / čas CPU | precise time measurement = přesné měření času |
| pipeline | pipeline | fem., indeclinable ("tato pipeline"); pl. "pipeline" or "pipelines" |
| box (in a pipeline) | krabička | |
| port | port | input / output port = vstupní / výstupní port |
| variable | proměnná | |
| exercise files | soubory úlohy | |
| extra files | přídavné soubory | avoid "extra soubory" |
| input file / expected output | vstupní soubor / očekávaný výstup | |
| std. input / std. output | std. vstup / std. výstup | |
| exit code | návratový kód | |
| file link | odkaz na soubor | |
| key (of a file link) | klíč | |
| tag | nálepka | |
| fork (an exercise or pipeline) | duplikovat / zduplikovat | "Forked from" = "Duplikováno z" |
| locked (exercise) | zamčená | |
| broken (exercise) | rozbitá | |
| unproven (no reference solution) | neověřená | |
| public / private | veřejná (-é) / privátní | avoid "soukromá" for exercises and solutions |
| promote / promoted / demote | propagovat / propagované / degradovat | for reference solutions |
| synchronize / update (an assignment) | synchronizovat / aktualizovat | |
| smart fill | chytře vyplnit | |
| spread (raw fill) | rozkopírovat | |
| worker | worker | |
| backend | backend / vyhodnocovač | |
| broker | broker | |
| background job | úkol na pozadí | |

## 8. Texts and localization

| EN | CS | Notes |
|---|---|---|
| specification (task text for students) | zadání / text zadání | not the assignment entity, see section 1 |
| complete description | kompletní zadání | |
| short description | krátký popis | |
| hint | nápověda | |
| localized texts | lokalizované texty | |
| localization / locale | lokalizace | |

## 9. Reviews and communication

| EN | CS | Notes |
|---|---|---|
| review / code review | revize / revize (zdrojového) kódu | |
| reviewed | revidované | avoid "posouzené" |
| review request | žádost o revizi | |
| issue (review comment to fix) | připomínka (k vyřešení) | checkbox label "Issue" = "K vyřešení" |
| comment | komentář | |
| snippet | úryvek | |
| discussion / thread | diskuse / vlákno | |
| notification | oznámení | "notifikace" also occurs; prefer "oznámení" in sentences |
| system message | systémová zpráva | |

## 10. Account and general UI

| EN | CS | Notes |
|---|---|---|
| sign in / log in | přihlásit se | |
| log out | odhlásit | |
| local account | lokální účet | |
| external authentication | externí autentizace | |
| registration / register | registrace / zaregistrovat se | |
| token | token | |
| dashboard | přehled | |
| refresh | občerstvit | intentional house style |
| e-mail | e-mail | prefer "e-mail" in Czech |
| debug mode | ladicí mód | spelling "ladicí", not "ladící" |

---

## 11. Formatting and style conventions

- Both files use ICU MessageFormat (react-intl). Keep placeholders (`{name}`), formatted
  arguments (`{date, date}`), tags (`<a>`, `<code>`, `<strong>`, `<i>`, `<em>`), and the `''`
  apostrophe escapes exactly as they are.
- Czech plurals use explicit numeric cases:
  `{count, plural, one {…} =2 {…} =3 {…} =4 {…} other {…}}`. English uses `one` / `other`.
- Czech formal address is plural "vy". Write the pronouns in lowercase mid-sentence
  (vaše, vám, váš), not Vaše/Vám.
- Czech politeness: prefer "Prosíme …" over "Prosím …".
- Czech gender-neutral forms with parentheses: "přihlášen(a)", "Vytvořil(a)", "Student(ka) požádal(a)".
- English: Title Case for titles and buttons, with articles and short prepositions lowercase
  ("All Submissions of the Assignment"). Write "Please fill in …", with no comma after "Please".
- Short captions (buttons, column headers, badges) may omit articles or use abbreviations
  ("Max. points", "Run. Error", "Std. vstup"). Keep them short.

## 12. Legacy variants still present in cs.json

Replace these when editing the affected strings.

| Avoid | Use instead |
|---|---|
| zadání úlohy (meaning the assignment) | zadaná úloha |
| deadline | termín |
| evaluace | vyhodnocení |
| resubmit | znovu vyhodnotit |
| vzorové řešení | referenční řešení |
| pod-skupina | podskupina |
| primární skupina | kořenová skupina |
| domácí skupina | domovská skupina |
| soukromá / soukromý (exercise, solution) | privátní |
| posouzeno (review) | revidováno |
| extra soubory | přídavné soubory |
| hodnotící | hodnoticí |
| ladící | ladicí |
| Vaše / Vám / Vaší mid-sentence | vaše / vám / vaši |
