# Spec: validacao-com-regex

Branch: `feature/regex` · Escopo: frontend (`frontend-angular/`) e documentação · Situação: implementada (aprovada pelo autor em 2026-12-15 e implementada no mesmo dia; o plano e a situação de cada tarefa estão em `plano.md`). Falta a conferência com os MS no ar listada no plano

## 1. Contexto e objetivo

O desafio de agora pede que **todos os formulários** do Linketinder validem os dados com **expressões regulares em TypeScript**, avisando o usuário com uma mensagem de erro sempre que um dado for inconsistente. Os exemplos do desafio são, para o candidato, nome, e-mail, CPF, telefone, link do LinkedIn e tags pré-padronizadas; para a empresa, CNPJ, nome, e-mail, CEP e tags.

Hoje o `frontend-angular/` já valida parte disso com regex, em `src/app/formularios/validadores.ts`: e-mail (formato frouxo, `^[^@\s]+@[^@\s]+\.[^@\s]+$`), CPF, CNPJ, CEP, data `AAAA-MM-DD` e UF de duas letras. A mensagem de cada erro sai de `mensagens-de-erro.ts` e aparece abaixo do campo (`app-erro-de-campo`). O que falta:

- nome, sobrenome, país e cidade aceitam qualquer texto, inclusive dígitos e símbolos;
- o e-mail aceita formatos que não são e-mail, como `a@b.c` ou `a!#@x.y`;
- o candidato não tem telefone nem LinkedIn;
- as competências digitadas na tela de competências não têm validação nem mensagem por campo, e as do cadastro de vaga só têm o limite de 50 caracteres;
- a UF da vaga aceita duas letras quaisquer (`XX`).

Esta feature junta todos os formatos num só lugar, aperta os que estão frouxos, cria telefone e LinkedIn **só na tela** e trata as competências como as **tags pré-padronizadas** do desafio. Nenhum MS, rota, schema ou `openapi.yaml` muda.

A feature começa corrigindo duas inconsistências da documentação, encontradas na leitura do `AGENTS.md` (ver RN-14).

Caso de uso de referência:

1. O candidato abre o cadastro e digita `Ana2` no nome. Ao sair do campo, aparece `O campo Nome deve ter só letras, separadas por um espaço, hífen ou apóstrofo.`;
2. ele corrige para `Ana`, digita o telefone `(11) 91234-5678` e o LinkedIn `linkedin.com/in/ana-silva`. Os dois são aceitos e não vão ao MS Usuários;
3. ele envia. O corpo do `POST /candidatos` é o mesmo de hoje, e a tela segue para as competências;
4. nas competências, ele digita `Java, C++, <script>`. Ao enviar, aparece a mensagem de competência inválida e nada é gravado. Ele troca `<script>` por `Node.js` e envia com sucesso.

## 2. Regras de negócio

### Organização

**RN-01 — Formatos num só lugar.** Toda regex de validação fica como constante `FORMATO_*` em `formularios/validadores.ts`, com um validador por formato, construído pelo `validadorDeFormato` que já existe. Cada chave de erro nova ganha a mensagem em `mensagens-de-erro.ts`. Nenhuma tela declara regex própria.

**RN-02 — Como a validação aparece.** Continua igual a hoje: o texto é aparado antes do teste (menos a senha); campo vazio só tem o erro de obrigatório, quando é obrigatório; a mensagem aparece abaixo do campo depois que ele é tocado; o envio com campo inválido marca todos os campos como tocados e não chama a API.

**RN-03 — Mensagens.** Cada mensagem é em português, cita o nome do campo, diz o formato esperado, com um exemplo quando ajuda, e **nunca repete o valor digitado**, como no backend.

### Formatos

**RN-04 — Nome de pessoa.** Nome e sobrenome do candidato e nome do recrutador: só letras (inclusive acentuadas), em palavras separadas por **um** espaço, hífen ou apóstrofo. Regex: `^\p{L}+(?:[ '-]\p{L}+)*$` (flag `u`). Aceita `Ana`, `José Carlos`, `Ana-Clara`, `D'Ávila`. Recusa dígitos, símbolos, espaços seguidos e separador nas pontas.

**RN-05 — Nome da empresa.** Letras, dígitos, espaço e `& . , -`, começando por letra ou dígito. Regex: `^[\p{L}\d][\p{L}\d &.,-]*$` (flag `u`). Aceita `NovaSolucoes`, `Silva & Filhos Ltda.`, `3M`.

**RN-06 — E-mail.** Parte local com letras, dígitos e `. _ % + -`; domínio com rótulos de letras, dígitos e hífen, separados por ponto, terminando num domínio de topo de pelo menos 2 letras. Regex: `^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$`. Vale para candidato, empresa, recrutador e os três logins.

**RN-07 — CPF, CNPJ e CEP.** Mantêm as regex de hoje, iguais às do backend: só os dígitos ou na pontuação padrão (`000.000.000-00`, `00.000.000/0000-00`, `00000-000`), sem conferir dígito verificador.

**RN-08 — País e cidade.** País (candidato e empresa) e cidade (vaga): as mesmas palavras do RN-04, aceitando também o ponto de abreviação. Regex: `^\p{L}+\.?(?:[ '-]\p{L}+\.?)*$` (flag `u`). Aceita `Brasil`, `Estados Unidos`, `Santa Bárbara d'Oeste`, `Sta. Rita`.

**RN-09 — UF da vaga.** Uma das 27 siglas das unidades federativas, sem diferenciar maiúsculas: `^(?:AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$` (flag `i`). O valor segue para o MS como foi digitado, como hoje.

**RN-10 — Telefone do candidato (só na tela).** Opcional. DDD de dois dígitos de 1 a 9, entre parênteses ou não, e número de celular (`9` seguido de 8 dígitos) ou fixo (8 dígitos começando de 2 a 5), com hífen opcional. Regex: `^(?:\([1-9]{2}\) ?|[1-9]{2} ?)(?:9\d{4}|[2-5]\d{3})-?\d{4}$`. Aceita `(11) 91234-5678`, `11912345678`, `(11) 3456-7890`.

**RN-11 — LinkedIn do candidato (só na tela).** Opcional. Endereço de perfil pessoal, com `https://` e `www.` opcionais e barra final opcional; o identificador tem de 3 a 100 letras, dígitos ou hífens. Regex: `^(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9-]{3,100}\/?$`. Recusa página de empresa (`/company/`), parâmetros (`?utm=`) e outros domínios.

**RN-12 — Telefone e LinkedIn não saem da tela.** Os dois ficam num `FormGroup` separado do formulário enviado, como os campos de endereço do CEP: **não vão ao MS Usuários, ao `sessionStorage` nem ao banco**, e o corpo do `POST /candidatos` não muda. Se algum estiver preenchido e inválido, o envio é bloqueado com a mensagem do campo.

**RN-13 — Tags são as competências.** As tags pré-padronizadas do desafio são as competências: as do candidato, na tela de competências; as da empresa, no cadastro de cada vaga. Cada item da lista separada por vírgula, depois de aparado, tem até 50 caracteres, só letras, dígitos, espaço e `+ # . / -`, e ao menos uma letra ou dígito. Regex por item: `^(?=.*[\p{L}\d])[\p{L}\d +#./-]+$` (flag `u`). Aceita `Java`, `UI/UX`, `C++`, `C#`, `Node.js`, `.NET`, `Spring Framework`. Na tela de competências, o campo das digitadas passa a ter validação e mensagem abaixo dele, como os outros formulários. As competências marcadas no catálogo não são validadas.

**RN-14 — Campos sem formato.** Descrição (candidato, empresa, vaga, recrutador), formação, nome da vaga e senha continuam só com obrigatório e tamanho: são texto livre, e a senha é usada exatamente como digitada. A data continua com a regex `AAAA-MM-DD` e a conferência de data existente e não futura.

### Documentação (1ª tarefa)

**RN-15 — Corrigir o que o `AGENTS.md` diz de errado.**

- O `frontend/` em TypeScript + Vite foi removido no commit `a4fbd2d`, mas o `AGENTS.md` ainda o descreve na visão geral, na stack, na estrutura, em como executar e testar, nas convenções e nas restrições. O README também. As duas descrições passam a citar só o `frontend-angular/`. As features antigas que falam do `frontend/` continuam como histórico, sem mudança.
- O `AGENTS.md`, o README e o `CHANGELOG.md` citam a spec em `docs/specs/endereco-por-cep/`, que nunca foi commitada. A referência é ajustada conforme a decisão do autor (ver seção 7).

### Casos de borda

| Caso | Comportamento esperado |
| --- | --- |
| Espaços nas pontas de qualquer campo, menos a senha | Aparados antes do teste; `  Ana  ` é válido |
| Nome com dois espaços seguidos (`Ana  Clara`) | Inválido (RN-04) |
| Nome só com acento (`Ícaro`) ou com cedilha (`Conceição`) | Válido |
| Telefone e LinkedIn vazios | Válidos: são opcionais |
| Telefone com `+55` | Inválido (ver premissa na seção 7) |
| LinkedIn com `?utm_source=` ou de empresa (`/company/`) | Inválido |
| E-mail `ana@example` (sem domínio de topo) | Inválido |
| UF em minúsculas (`sp`) | Válida, enviada como foi digitada |
| Competência `UI/UX`, `C#`, `.NET` | Válida |
| Lista de competências `Java, , SQL` | Válida: itens vazios são descartados, como hoje |
| Competência `<script>` ou `***` | Inválida; nada é enviado |
| Cliente chamando o MS direto (`curl`) com nome que tem dígito | Aceito pelo MS, como hoje: a feature é só do frontend |

## 3. Princípio do Anonimato

| Saída da feature | Quem vê | Momento | Campos exibidos |
| --- | --- | --- | --- |
| Mensagens de erro dos formulários | Quem está preenchendo o próprio formulário | Antes de enviar | Nome do campo e formato esperado, nunca o valor digitado |
| Telefone e LinkedIn no cadastro do candidato | Só o próprio candidato, na tela de cadastro | Antes de enviar | O que ele digitou, no próprio formulário |
| Corpos enviados aos MS | Os MS | — | Os mesmos de hoje; telefone e LinkedIn não vão |

A feature não cria tela, resposta de API, log nem dado guardado que mostre algo de uma parte à outra. Telefone e LinkedIn são dados pessoais do candidato e não saem do formulário (RN-12): não aparecem para empresa ou recrutador, nem antes nem depois do match, e não ficam no `sessionStorage`.

Pendências conhecidas tocadas: nenhuma é ampliada. A validação fica só no frontend, e qualquer cliente continua chamando os MS sem ela, como já está registrado no `AGENTS.md`.

## 4. Critérios de aceite

**CA-01 — Nome de pessoa**
- Dado o cadastro do candidato aberto
- Quando ele digita `Ana2`, `Ana  Clara` ou `-Ana` no nome e sai do campo
- Então aparece a mensagem de nome inválido e o envio não chama a API; com `Ana-Clara` ou `D'Ávila`, não há erro. O mesmo vale para o sobrenome e para o nome do recrutador.

**CA-02 — Nome da empresa**
- Dado o cadastro da empresa
- Quando o nome é `Silva & Filhos Ltda.`, não há erro; quando é `@Empresa` ou `Empresa!`
- Então aparece a mensagem de nome inválido.

**CA-03 — E-mail**
- Dado qualquer formulário com e-mail (cadastros, recrutador, login)
- Quando o e-mail é `ana@example`, `a!#@x.com` ou `ana@.com`
- Então aparece a mensagem de e-mail inválido; com `ana.silva+vagas@example.com.br`, não há erro.

**CA-04 — CPF, CNPJ e CEP sem mudança**
- Dado o cadastro do candidato ou da empresa
- Quando o documento ou o CEP está fora do formato
- Então aparece a mesma mensagem de hoje; os formatos aceitos são os mesmos de hoje.

**CA-05 — País, cidade e UF**
- Dado o cadastro do candidato, da empresa ou da vaga
- Quando o país ou a cidade tem dígito, ou a UF é `XX`
- Então aparece a mensagem do campo; `Santa Bárbara d'Oeste` e `sp` são válidos.

**CA-06 — Telefone e LinkedIn**
- Dado o cadastro do candidato
- Quando o telefone é `1234-5678` ou o LinkedIn é `linkedin.com/company/x`
- Então aparece a mensagem do campo e o envio é bloqueado; com os dois vazios, ou com `(11) 91234-5678` e `https://www.linkedin.com/in/ana-silva`, o cadastro é enviado.

**CA-07 — Telefone e LinkedIn não saem da tela**
- Dado um cadastro de candidato com telefone e LinkedIn válidos
- Quando ele é enviado
- Então o corpo do `POST /candidatos` tem só os campos de hoje, e o `sessionStorage` guarda só `tipo`, `id` e `nome`.

**CA-08 — Competências (tags)**
- Dado a tela de competências ou o cadastro de vaga
- Quando as competências digitadas incluem `<script>`, `***` ou um item com mais de 50 caracteres
- Então aparece a mensagem abaixo do campo e nada é enviado; `Java, UI/UX, C++, C#, .NET, Node.js` é aceito.

**CA-09 — Mensagens não repetem o valor**
- Dado qualquer campo com erro de formato
- Quando a mensagem aparece
- Então ela cita o campo e o formato, e não contém o texto digitado.

**CA-10 — Anonimato preservado**
- Dado um candidato que informou telefone e LinkedIn no cadastro
- Quando uma empresa ou um recrutador abre o perfil da empresa, a fila de candidatos de uma vaga ou a lista anônima
- Então vê só `Candidato {id}`, formação, descrição e competências, sem telefone nem LinkedIn, e nada disso está no corpo enviado ao MS nem no `sessionStorage`.

**CA-11 — Documentação corrigida**
- Dado o `AGENTS.md` e o README ao fim da 1ª tarefa
- Quando se procura `frontend/` fora do histórico das features antigas
- Então só o `frontend-angular/` é descrito como frontend atual, e nenhuma referência aponta para uma pasta de spec inexistente.

Verificação: CA-01 a CA-06, CA-08 e CA-09 têm testes Vitest dos validadores e das mensagens (`npm test -- --watch=false`), além da conferência manual no navegador. CA-07 e CA-10 são conferidos no navegador, pelo DevTools (corpo da requisição e `sessionStorage`). CA-11 é conferido por busca (`grep`) nos documentos.

## 5. Impacto no que já existe

| Funcionalidade atual | Impacto |
| --- | --- |
| Cadastro do candidato (Angular) | Nome, sobrenome, e-mail e país mais rígidos; telefone e LinkedIn novos, opcionais e só na tela |
| Cadastro da empresa (Angular) | Nome, e-mail e país mais rígidos |
| Cadastro de vaga (Angular) | Cidade e UF mais rígidas; competências com formato por item |
| Tela de competências (Angular) | O campo das digitadas ganha validação e mensagem abaixo dele; a mensagem geral "Selecione ou digite ao menos uma competência." continua |
| Recrutadores (Angular) | Nome e e-mail mais rígidos |
| Login (Angular) | E-mail mais rígido. Conta cadastrada antes com e-mail fora do novo formato (pela API ou pela carga inicial) não consegue mais entrar pelo site (ver premissa na seção 7) |
| Busca de endereço pelo CEP | Sem impacto: o `FORMATO_CEP` não muda |
| Testes do Angular | `validadores.spec.ts` e `mensagens-de-erro.spec.ts` ganham casos; os casos atuais de e-mail podem mudar |
| MS Micronaut e Spring, `openapi.yaml`, contrato da API | Sem impacto |
| Schema (`database/Linketinder.sql`, DER) | Sem impacto |
| `AGENTS.md`, README, `CHANGELOG.md` | Correção do `frontend/` removido e da referência à spec do CEP (RN-15); seção nova sobre a validação |

## 6. Fora do escopo

Esta feature **não** vai:

- validar com regex no backend (Micronaut ou Spring), nem mudar mensagem ou status de algum MS;
- conferir o dígito verificador de CPF ou CNPJ;
- gravar, exibir ou enviar telefone e LinkedIn, nem mostrá-los no perfil do candidato;
- criar campo de tags novo nos cadastros de candidato ou empresa;
- aplicar máscara automática enquanto o usuário digita;
- mexer na pendência das rotas de competências do modo `spring`;
- reescrever as specs antigas que citam o `frontend/`.

## 7. Decisões

Confirmadas pelo autor (2026-12-15):

- A feature é do `frontend-angular/`, na branch `feature/regex`, com spec em `docs/specs/validacao-com-regex/`.
- Telefone e LinkedIn entram só na tela, como o endereço do CEP: sem schema, MS, contrato nem `openapi.yaml` novos.
- As tags pré-padronizadas são as competências: do candidato, na tela de competências; da empresa, nas competências da vaga.
- Entram todos os formulários: cadastros de candidato e empresa, vaga, recrutador, login e competências.
- A correção do `AGENTS.md` (o `frontend/` removido e a spec do CEP inexistente) é a 1ª tarefa da feature.
- As regex dos RN-04 a RN-13, com os exemplos aceitos e recusados de cada uma.
- Telefone só nacional, sem `+55`.
- LinkedIn aceito sem `https://` e sem `www.`.
- A UF da vaga aceita minúsculas e vai ao MS como digitada (o MS aceita qualquer texto de 2 letras).
- O login usa a mesma regex de e-mail dos cadastros, mesmo que isso barre no site uma conta antiga com e-mail fora do novo formato.
- A spec do CEP não existe fora do repositório: na 1ª tarefa, as referências a `docs/specs/endereco-por-cep/` passam a apontar para a seção "Endereço pelo CEP" do `AGENTS.md` e para as entradas do `CHANGELOG.md`.

Premissas a confirmar: nenhuma.
