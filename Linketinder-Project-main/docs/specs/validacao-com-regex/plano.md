# Plano de implementação: validacao-com-regex

Implementa `docs/specs/validacao-com-regex/spec.md`. Os códigos `RN-xx` e `CA-xx` são as regras e os critérios de aceite da spec.

## Decisões de implementação

| Tema | Decisão |
| --- | --- |
| Testes | Vitest com jsdom, pelo `ng test`. `validadores.spec.ts` ganha casos aceitos e recusados para cada formato, com os exemplos da spec; `mensagens-de-erro.spec.ts` ganha a mensagem de cada chave nova e a garantia de que ela não repete o valor; `contato.spec.ts` (novo) cobre o grupo de telefone e LinkedIn. As telas são conferidas no navegador, como os outros componentes do projeto |
| Organização do código | Regex como constantes `FORMATO_*` e validadores em `formularios/validadores.ts`, pelo `validadorDeFormato` que já existe. `formatoUf` substitui o `exatamenteDuasLetras`, e `competenciasValidas` substitui o `competenciasAte50` (os dois só são usados no cadastro de vaga). Telefone e LinkedIn em `formularios/contato.ts`, com `grupoDeContato()`, no molde do `grupoDeEndereco()` |
| Banco, MS e contrato | Sem mudança |
| Ordem | Documentação primeiro (RN-15); depois os validadores com teste antes do código; por fim a ligação nas telas |
| Commits | O autor commita, um por tarefa, no estilo do repositório (`feat(angular): ...`, `docs: ...`). O agente não commita |

## Estrutura ao final

```
AGENTS.md, README.md, CHANGELOG.md                          alterados
docs/specs/validacao-com-regex/spec.md, plano.md            novos
frontend-angular/src/app/
  formularios/
    validadores.ts, validadores.spec.ts                     alterados
    mensagens-de-erro.ts, mensagens-de-erro.spec.ts         alterados
    contato.ts, contato.spec.ts                             novos
  telas/
    cadastro-candidato/cadastro-candidato.ts, .html         alterados
    cadastro-empresa/cadastro-empresa.ts                    alterado
    cadastro-vaga/cadastro-vaga.ts                          alterado
    recrutadores/recrutadores.ts                            alterado
    competencias/competencias.ts, .html                     alterados
```

O login não muda de arquivo: ele já usa o `formatoEmail`, que fica mais rígido na tarefa 2.

## Como rodar os testes

```bash
cd frontend-angular
npm test -- --watch=false     # 135 testes em 19 arquivos passando no início da feature (2026-12-15)
npm run build                 # checagem de tipos dos templates
npx prettier --write src/app  # formatação do projeto
```

Os testes cobrem as regex, os validadores, as mensagens e o grupo de contato, sem navegador nem backend. Dependem de conferência manual no navegador, com os MS no ar (`docker compose up -d` em `microsservicos/` e `npm start` em `frontend-angular/`): a mensagem aparecendo abaixo de cada campo, o bloqueio do envio, o corpo das requisições e o `sessionStorage` (pelo DevTools).

## Tarefas

### 1. Corrigir a documentação: `frontend/` removido e spec do CEP

- **O que:** o `AGENTS.md` e o README passam a descrever só o `frontend-angular/` como frontend: visão geral, tabela de partes, stack, estrutura, como executar e testar, Docker, convenções e restrições. Sai o que só valia para o `frontend/`: `npm run dev`/`dev:spring`, `VITE_URL_*`, `npx tsc --noEmit` em `frontend/`, o conflito de porta entre os dois frontends e as regras de `ts/api/` e `innerHTML`, que já têm equivalente no Angular. Os parágrafos de histórico (features antigas, desafio Angular) dizem que o `frontend/` foi removido depois do desafio CEP. As referências a `docs/specs/endereco-por-cep/` passam a apontar para a seção "Endereço pelo CEP" do `AGENTS.md` e para o `CHANGELOG.md`. A skill `feature-com-spec` cita `npx tsc --noEmit` em `frontend/`: a divergência é registrada no `AGENTS.md` e a skill não é alterada sem pedido (RN-15).
- **Arquivos:** `AGENTS.md`, `README.md`, `CHANGELOG.md`.
- **Testes:** não há; é documentação.
- **Validação:** CA-11 — `grep -n "frontend/" AGENTS.md README.md` só mostra histórico; `grep -rn "endereco-por-cep/" --include=*.md .` não aponta para pasta inexistente. Cada comando que continua no `AGENTS.md` para o Angular (`npm start`, `npm test -- --watch=false`, `npm run build`) é rodado antes de ficar no texto.
- **Anonimato:** não exibe dados de candidato, empresa ou vaga. A tabela do Princípio do Anonimato não muda; as regras que citam o `frontend/` passam a citar o Angular, com o mesmo conteúdo.
- **CHANGELOG:** Documentado — `AGENTS.md` e `README.md` deixam de descrever o `frontend/` em TypeScript + Vite, removido depois do desafio CEP, e as referências à spec do CEP, que nunca foi commitada, passam a apontar para o `AGENTS.md` e o `CHANGELOG.md` (spec `validacao-com-regex`, tarefa 1).
- **Situação:** implementada, aguardando conferência do autor.

### 2. Formatos de nome, lugar, UF e e-mail

- **O que:** em `validadores.ts`, as constantes e os validadores `formatoNomeDePessoa` (RN-04), `formatoNomeDeEmpresa` (RN-05), `formatoLugar` (RN-08) e `formatoUf` (RN-09, no lugar do `exatamenteDuasLetras`), e a regex nova do `formatoEmail` (RN-06). CPF, CNPJ e CEP ficam como estão (RN-07). Em `mensagens-de-erro.ts`, as mensagens `nomeDePessoa`, `nomeDeEmpresa`, `lugar` e `uf`, e o texto de `email` revisto; sai `duasLetras` (RN-03). O e-mail mais rígido já passa a valer em todas as telas que usam `formatoEmail`: cadastros, recrutadores e login.
- **Arquivos:** `formularios/validadores.ts`, `validadores.spec.ts`, `mensagens-de-erro.ts`, `mensagens-de-erro.spec.ts`, `telas/cadastro-vaga/cadastro-vaga.ts` (só a troca do import de `exatamenteDuasLetras` por `formatoUf`, para o projeto continuar compilando).
- **Testes (escritos antes):**
  - given `Ana`, `José Carlos`, `Ana-Clara`, `D'Ávila`, when `formatoNomeDePessoa`, then sem erro; given `Ana2`, `Ana  Clara`, `-Ana`, then `{ nomeDePessoa: true }`;
  - given `Silva & Filhos Ltda.`, `3M`, when `formatoNomeDeEmpresa`, then sem erro; given `@Empresa`, `Empresa!`, then erro;
  - given `Santa Bárbara d'Oeste`, `Sta. Rita`, when `formatoLugar`, then sem erro; given `Brasil1`, then erro;
  - given `SP`, `sp`, when `formatoUf`, then sem erro; given `XX`, then `{ uf: true }`;
  - given `ana.silva+vagas@example.com.br`, when `formatoEmail`, then sem erro; given `ana@example`, `a!#@x.com`, `ana@.com`, `a@b.c`, then erro;
  - given campo vazio ou só com espaços, when qualquer formato, then sem erro (o obrigatório é outro validador);
  - given cada chave nova, when `mensagemDeErro('Nome', ...)`, then a mensagem cita o campo e o formato.
- **Validação:** `npm test -- --watch=false` e `npm run build` passam. No navegador: login com `ana@example` mostra o erro de e-mail (CA-03).
- **Anonimato:** as mensagens não recebem o valor digitado, só o nome do campo (CA-09). Nada novo é exibido ou enviado.
- **CHANGELOG:** Adicionado — validadores por regex de nome de pessoa, nome de empresa, país e cidade e UF no Angular, e e-mail mais rígido em todos os formulários (spec `validacao-com-regex`, tarefa 2).
- **Situação:** implementada, aguardando conferência do autor.

### 3. Aplicar os formatos nos cadastros de candidato, empresa, recrutador e vaga

- **O que:** ligar os validadores da tarefa 2 aos campos: nome e sobrenome do candidato e nome do recrutador com `formatoNomeDePessoa`; nome da empresa com `formatoNomeDeEmpresa`; país do candidato e da empresa e cidade da vaga com `formatoLugar`; UF da vaga com `formatoUf` (RN-04, RN-05, RN-08, RN-09). Descrição, formação, nome da vaga e senha continuam sem formato (RN-14).
- **Arquivos:** `telas/cadastro-candidato/cadastro-candidato.ts`, `telas/cadastro-empresa/cadastro-empresa.ts`, `telas/recrutadores/recrutadores.ts`, `telas/cadastro-vaga/cadastro-vaga.ts`.
- **Testes:** não há teste de componente no projeto; os validadores já foram testados na tarefa 2.
- **Validação:** `npm test -- --watch=false` e `npm run build` passam. No navegador, CA-01, CA-02 e CA-05: cada valor recusado da spec mostra a mensagem ao sair do campo e o envio não chama a API (aba Network vazia); os aceitos cadastram normalmente. Os cadastros feitos na conferência usam dados fictícios e são apagados ao final.
- **Anonimato:** os corpos enviados não mudam; conferir no DevTools que o `POST /candidatos`, o `POST /empresas`, o `POST /recrutadores` e o `POST /vagas` têm os mesmos campos de antes.
- **CHANGELOG:** Modificado — cadastros de candidato, empresa, recrutador e vaga do Angular validam nome, país, cidade e UF por regex, com mensagem abaixo do campo (spec `validacao-com-regex`, tarefa 3).
- **Situação:** implementada, aguardando conferência do autor. A UF da vaga entrou na tarefa 2, junto com a troca do `exatamenteDuasLetras`. CA-01, CA-02 e CA-05 conferidos no navegador em 2026-12-15 pelo agente, sem os MS no ar (valores recusados e aceitos de cada campo e envio sem requisição); falta conferir o corpo dos `POST` com os MS no ar.

### 4. Telefone e LinkedIn no cadastro do candidato, só na tela

- **O que:** `formatoTelefone` (RN-10) e `formatoLinkedin` (RN-11) em `validadores.ts`, com as mensagens `telefone` e `linkedin`; `grupoDeContato()` em `formularios/contato.ts`, com `telefone` e `linkedin` opcionais. No cadastro do candidato, o grupo fica separado do `form` enviado, como o `endereco`, com os dois campos e o `app-erro-de-campo` de cada um logo depois do e-mail; o `cadastrar()` marca o grupo como tocado e não envia se ele for inválido (RN-12).
- **Arquivos:** `formularios/validadores.ts`, `validadores.spec.ts`, `mensagens-de-erro.ts`, `mensagens-de-erro.spec.ts`, `formularios/contato.ts`, `formularios/contato.spec.ts`, `telas/cadastro-candidato/cadastro-candidato.ts`, `cadastro-candidato.html`.
- **Testes (escritos antes):**
  - given `(11) 91234-5678`, `11912345678`, `(11) 3456-7890`, when `formatoTelefone`, then sem erro; given `1234-5678`, `+55 11 91234-5678`, `(01) 91234-5678`, `(11) 81234-5678`, then `{ telefone: true }`;
  - given `linkedin.com/in/ana-silva`, `https://www.linkedin.com/in/ana-silva/`, when `formatoLinkedin`, then sem erro; given `linkedin.com/company/x`, `https://www.linkedin.com/in/ana?utm_source=x`, `https://exemplo.com/linkedin.com/in/ana`, then `{ linkedin: true }`;
  - given `grupoDeContato()` com os dois campos vazios, then válido; given um telefone inválido, then inválido.
- **Validação:** `npm test -- --watch=false` e `npm run build` passam. No navegador, CA-06 (valores recusados bloqueiam, vazios e válidos cadastram) e CA-07: no DevTools, o corpo do `POST /candidatos` não tem `telefone` nem `linkedin`, e o `sessionStorage` (`usuariologado`) tem só `tipo`, `id` e `nome`.
- **Anonimato:** CA-10. Depois do cadastro, entrar como empresa e abrir o perfil da empresa e a fila de candidatos de uma vaga: o candidato aparece só como `Candidato {id}`, formação, descrição e competências. Telefone e LinkedIn não estão em nenhuma resposta, porque não foram enviados.
- **CHANGELOG:** Adicionado — telefone e LinkedIn opcionais no cadastro do candidato do Angular, validados por regex e mantidos só na tela, sem ir ao MS Usuários nem ao `sessionStorage` (spec `validacao-com-regex`, tarefa 4).
- **Situação:** implementada, aguardando conferência do autor. CA-06 e o corpo do CA-07 conferidos no navegador em 2026-12-15 pelo agente, sem os MS no ar: a requisição interceptada levou só os 10 campos de antes. Falta conferir com os MS no ar o `sessionStorage` depois do cadastro e o CA-10.

### 5. Competências como tags: formato por item

- **O que:** `competenciasValidas` no lugar do `competenciasAte50`, mantendo as chaves `semCompetencia` e `competenciaLonga` e acrescentando `competenciaInvalida` quando um item não casa com a regex do RN-13, com a mensagem dela. No cadastro de vaga, o campo de competências usa o validador novo. Na tela de competências, o campo `digitadas` ganha o `competenciasValidas` (sem obrigatório: dá para enviar só as marcadas) e o `app-erro-de-campo`; o `salvar()` marca o campo como tocado e não envia se ele for inválido. A mensagem geral "Selecione ou digite ao menos uma competência." continua (RN-13).
- **Arquivos:** `formularios/validadores.ts`, `validadores.spec.ts`, `mensagens-de-erro.ts`, `mensagens-de-erro.spec.ts`, `telas/cadastro-vaga/cadastro-vaga.ts`, `telas/competencias/competencias.ts`, `competencias.html`.
- **Testes (escritos antes):**
  - given `Java, UI/UX, C++, C#, .NET, Node.js, Spring Framework`, when `competenciasValidas`, then sem erro;
  - given `Java, <script>` ou `***`, then `{ competenciaInvalida: true }`;
  - given um item com 51 caracteres, then `competenciaLonga`; given `Java, , SQL`, then sem erro; given `, ,`, then `semCompetencia` (os casos atuais do `competenciasAte50` continuam passando com o nome novo).
- **Validação:** `npm test -- --watch=false` e `npm run build` passam. No navegador, CA-08 nas duas telas: os itens recusados mostram a mensagem abaixo do campo e não há requisição; a lista aceita é gravada.
- **Anonimato:** não exibe dados de outra parte; a mensagem não repete a competência digitada (CA-09).
- **CHANGELOG:** Modificado — competências digitadas na tela de competências e no cadastro de vaga do Angular validadas por regex, item a item, com mensagem abaixo do campo (spec `validacao-com-regex`, tarefa 5).
- **Situação:** implementada, aguardando conferência do autor. CA-08 conferido no navegador em 2026-12-15 pelo agente, sem os MS no ar, nas duas telas: itens recusados mostram a mensagem e não geram requisição; a lista aceita sai no corpo do `POST`. Falta conferir a gravação com os MS no ar.

### 6. Regressão e documentação

- **O que:** no `AGENTS.md`, o desafio Regex no status, a seção "Validação dos formulários (frontend Angular, regex)" nas regras de negócio, com os formatos e a regra de telefone e LinkedIn só na tela, a regra derivada do anonimato para os dois campos e `contato.ts` na estrutura; no README, a seção do desafio Regex; situação da spec e do plano. Repassar o checklist de validação.
- **Arquivos:** `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/specs/validacao-com-regex/spec.md`, `plano.md`.
- **Validação:** checklist da etapa 6 preenchido:
  - `npm test -- --watch=false` e `npm run build` passam (total de testes e falhas);
  - CA-01 a CA-11 repassados, um por um;
  - Princípio do Anonimato conferido item por item, inclusive o corpo das requisições e o `sessionStorage`;
  - funcionalidades listadas em "Impacto" conferidas, inclusive a busca pelo CEP e o login das contas fictícias da carga inicial;
  - nenhum arquivo fora do escopo alterado (nenhum MS, `openapi.yaml` ou script de banco);
  - `CHANGELOG.md` com uma entrada por tarefa.
- **CHANGELOG:** Documentado — desafio Regex no `AGENTS.md` e no `README.md`: os formatos validados em cada formulário do Angular e o telefone e o LinkedIn só na tela (spec `validacao-com-regex`, tarefa 6).
- **Situação:** implementada, aguardando conferência do autor. Checklist em 2026-12-15: 158 testes passando e build sem erro; CA-01 a CA-09 conferidos por teste e no navegador sem os MS; CA-11 por `grep`; a branch não altera nenhum MS, `openapi.yaml` ou script de banco; uma entrada do `CHANGELOG.md` por tarefa. Dependem dos MS no ar: o `sessionStorage` depois do cadastro (CA-07), o CA-10 e a gravação das competências e da vaga.

## Pendências

- Nenhuma decisão em aberto. A validação vale só no frontend: os MS continuam aceitando o que o contrato aceita hoje, como está em "Fora do escopo" na spec.
- Conferência do autor com os MS no ar (`docker compose up -d` e `npm start`): cadastrar um candidato fictício com telefone e LinkedIn e ver que o `usuariologado` só tem `tipo`, `id` e `nome` (CA-07); entrar como empresa e ver esse candidato só como `Candidato {id}`, formação, descrição e competências (CA-10); salvar competências e cadastrar uma vaga com `C#` e `UI/UX`; apagar os cadastros fictícios ao final.
