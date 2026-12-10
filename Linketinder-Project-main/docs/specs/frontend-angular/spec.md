# Spec: frontend-angular

Branch: `feature/angular` · Escopo: frontend (projeto Angular novo em `frontend-angular/`) · Situação: implementada (aprovada pelo autor em 2026-12-09, implementada até 2026-12-10; o plano e a situação de cada tarefa estão em `plano.md`)

## 1. Contexto e objetivo

Desde o inicio, o frontend do Linketinder é feito em TypeScript, HTML e CSS puros (`frontend/`, com Vite): uma página HTML por tela, um `main.ts` que liga o que existe em cada página e um `fetch` por endpoint em `ts/api/`. O desafio de agora pede o **frontend completo em Angular**, integrado ao backend por API REST, com componentes, roteamento de SPA, formulários validados por `FormControl` e chamadas HTTP tratadas como `Observable`.

Esta feature cria um **projeto Angular novo em `frontend-angular/`**, com **paridade completa** com o frontend atual, e acrescenta duas telas que o frontend atual não tem:

- a **lista de todas as vagas** no perfil do candidato (hoje ele só vê a fila de um card por vez);
- a **lista de todos os candidatos, em anônimo**, no perfil da empresa, ao lado do gráfico de candidatos por competência (hoje a empresa só vê candidatos na fila de cada vaga).

O backend não muda. Todos os endpoints de que o Angular precisa já existem nos MS Micronaut (e, no modo `spring`, nos MS Spring), e o `frontend/` atual continua no repositório, funcionando como antes.

Caso de uso de referência:

1. Candidato abre a home, escolhe "Sou candidato" e, na tela de login, vai para o cadastro;
2. preenche o formulário. Cada campo é validado enquanto ele digita, e o botão de envio só manda dados válidos;
3. ao enviar, o componente chama `CandidatoService.cadastrar`, que faz `POST /candidatos` no MS Usuários e devolve um `Observable`. Com o `201`, a tela mostra "Cadastro realizado", abre a sessão e leva o candidato para a tela de competências;
4. a tela de competências carrega o catálogo (`GET /competencias` no MS Competências). Ele marca algumas competências, digita outras e envia (`POST /competencias`). Com o `201`, a tela mostra "Competências inseridas" e o leva ao perfil do candidato, onde estão os dados dele e a lista de todas as vagas, com o índice de afinidade e sem nada da empresa.

## 2. Regras de negócio

### Projeto e arquitetura

**RN-01 — Projeto Angular separado.** O frontend Angular fica em `frontend-angular/`, criado pelo Angular CLI **21** (LTS), porque o Angular 22 exige Node 22.22.3+ e a máquina tem o 22.22.1. Usa componentes *standalone*, o `Router` para as rotas da SPA, o `HttpClient` com `Observable` para falar com os MS e *Reactive Forms* (`FormGroup`/`FormControl` e validadores) em todos os formulários. O `frontend/` atual não é alterado.

**RN-02 — Separação de responsabilidades.** O projeto separa:

- **modelos**: tipos do domínio e dos corpos da API;
- **services de API**: um por MS, os únicos que usam o `HttpClient`, com um método por endpoint;
- **services de apoio**: sessão, afinidade, contagem do gráfico;
- **componentes**: telas e peças reutilizáveis (cabeçalho, card, fila de cards, mensagem). Eles só chamam services e não montam URL nem usam `HttpClient`;
- **guards**: proteção de rota por perfil.

Os nomes ficam em português, como no resto do projeto.

**RN-03 — Um endereço por MS, com dois modos.** Cada MS é chamado pela própria URL base, definida nos arquivos de *environment* do Angular:

- **padrão (Micronaut):** Usuários `http://localhost:8081`, Competências `8082`, Vagas `8083`, Curtidas `8084`;
- **`spring`:** usuários, vagas e curtidas no Núcleo (`http://localhost:8086`) e competências no MS Competências Spring (`http://localhost:8087`), como o `http.ts` atual.

Um MS fora do ar afeta só as telas que dependem dele.

**RN-04 — Porta 5173.** O servidor de desenvolvimento do Angular roda em `http://localhost:5173`, a origem que os MS já liberam no CORS por padrão. Por isso o Angular e o `frontend/` atual não rodam ao mesmo tempo.

**RN-05 — Erros da API.** Toda falha de requisição vira uma mensagem em português, como no frontend atual:

- MS inacessível: `Não foi possível conectar ao <nome do serviço>. Verifique se ele está no ar.`, com os mesmos nomes de serviço do `http.ts` atual (no modo `spring`, "serviço núcleo" e "serviço de competências");
- resposta com corpo `{"erro": "..."}`: o texto de `erro`;
- outra resposta de erro: `Erro inesperado do servidor (HTTP <status>)`.

A mensagem aparece na área de mensagens da tela, nunca em `alert`.

**RN-06 — Sessão no navegador.** Quem está logado fica no `sessionStorage`, só com `tipo`, `id`, `nome` e, para o recrutador, `idEmpresa`, como hoje. Nada mais é guardado no navegador. Fechar a aba desloga, e "Sair" limpa a sessão e volta para a home.

**RN-07 — Rotas protegidas por perfil.** Cada rota declara quem pode abri-la, e um *guard* redireciona quem não se encaixa, com as mesmas regras do `navegacao.ts`:

- rota de deslogado (home, login, cadastro) aberta por quem está logado → página inicial do perfil dele;
- rota de perfil aberta sem sessão → login do primeiro perfil aceito pela rota;
- rota de outro perfil → página inicial do perfil logado.

É conveniência de navegação, não segurança (ver pendências na seção 3).

**RN-08 — Cabeçalho.** Todas as telas têm o cabeçalho com o menu do perfil logado e o texto `Logado como <nome> (<tipo>)`:

- **candidato:** Meu perfil, Curtir vagas, Competências e Sair;
- **empresa:** Meu perfil, Cadastrar vaga, Recrutadores e Sair;
- **recrutador:** Minhas vagas e Sair;
- **sem sessão:** só o título.

**RN-09 — Texto sempre como texto.** Dado vindo do usuário ou da API entra na tela só por interpolação (`{{ }}`) ou *property binding* de texto. Não se usa `[innerHTML]`, `bypassSecurityTrust*` nem manipulação direta do DOM com HTML.

### Rotas e telas

| Rota | Quem abre | Tela |
| --- | --- | --- |
| `/` | deslogado | Home: escolha entre candidato, empresa e recrutador |
| `/login/:tipo` | deslogado | Login do perfil (`tipo` inválido → home) |
| `/cadastro/candidato` | deslogado | Cadastro de candidato |
| `/cadastro/empresa` | deslogado | Cadastro de empresa |
| `/candidato/competencias` | candidato | Inserção de competências |
| `/candidato/perfil` | candidato | Perfil do candidato com a lista de todas as vagas |
| `/candidato/vagas` | candidato | Fila de vagas (curtir/passar) |
| `/empresa/perfil` | empresa | Perfil da empresa: vagas, lista anônima de candidatos e gráfico |
| `/empresa/vagas/nova` | empresa | Cadastro de vaga |
| `/empresa/recrutadores` | empresa | Recrutadores e atribuição de vagas |
| `/recrutador/vagas` | recrutador | Vagas atribuídas ao recrutador |
| `/vagas/:id/candidatos` | empresa, recrutador | Fila de candidatos da vaga (curtir/passar) |
| qualquer outra | todos | Redireciona para `/` |

Página inicial de cada perfil, para onde vão o login e os redirecionamentos: candidato → `/candidato/perfil`, empresa → `/empresa/perfil`, recrutador → `/recrutador/vagas`.

**RN-10 — Home e login.**

- A home oferece os três perfis, cada um levando a `/login/:tipo`. O login mostra o título do perfil ("Entrar como candidato", e assim por diante) e o formulário de e-mail e senha.
- Para candidato e empresa, o login tem um link para o cadastro daquele perfil. O recrutador não tem autocadastro.
- O envio chama `POST /login` com `tipo`, `email` e `senha`. A senha vai exatamente como digitada; o e-mail vai sem os espaços das pontas.
- Com sucesso, a sessão é aberta com a resposta e a tela vai para a página inicial do perfil. No `401`, aparece a mensagem do MS (`E-mail ou senha inválidos`).

**RN-11 — Cadastro de candidato.** O formulário tem nome, sobrenome, data de nascimento, e-mail, CPF, país, CEP, descrição, formação e senha. Os validadores espelham o `ValidadorDeCadastro` do MS Usuários:

| Campo | Validação |
| --- | --- |
| nome | obrigatório, até 50 |
| sobrenome | obrigatório, até 50 |
| data de nascimento | obrigatória, data existente, não futura |
| e-mail | obrigatório, até 200, formato `algo@dominio.ext` |
| CPF | obrigatório, 11 dígitos ou `000.000.000-00` |
| país | obrigatório, até 100 |
| CEP | obrigatório, 8 dígitos ou `00000-000` |
| descrição | obrigatória, até 500 |
| formação | obrigatória, até 100 |
| senha | obrigatória, de 6 a 50 caracteres |

- Os espaços das pontas são removidos de todos os campos antes da validação e do envio, menos da senha.
- O erro de um campo aparece embaixo dele depois que o campo é tocado, cita o campo e **nunca repete o valor digitado**.
- Ao enviar com campo inválido, todos os campos são marcados como tocados e nada é enviado. Enquanto a requisição está em andamento, o botão fica desabilitado.
- Com o `201`: a tela mostra `Cadastro realizado`, abre a sessão (`tipo: candidato`, `id` e `nome` da resposta) e vai para `/candidato/competencias`.
- No `409` (`Já existe um cadastro com esses dados`), no `400` e nas falhas de conexão, mostra a mensagem (RN-05) e mantém o que foi digitado.

**RN-12 — Cadastro de empresa.** Mesmo comportamento da RN-11, com estes campos:

| Campo | Validação |
| --- | --- |
| nome | obrigatório, até 100 |
| e-mail | obrigatório, até 200, formato |
| CNPJ | obrigatório, 14 dígitos ou `00.000.000/0000-00` |
| país | obrigatório, até 100 |
| CEP | obrigatório, como no candidato |
| descrição | obrigatória, até 500 |
| senha | obrigatória, de 6 a 50 |

Com o `201`, mostra `Cadastro realizado`, abre a sessão da empresa e vai para `/empresa/vagas/nova`, como hoje.

**RN-13 — Inserção de competências.**

- A tela carrega o catálogo (`GET /competencias`) e mostra cada competência como uma caixa de marcar. Também tem um campo para digitar competências novas, separadas por vírgula.
- No envio, junta as marcadas com as digitadas:
  - remove espaços das pontas e itens vazios;
  - troca o nome digitado pelo do catálogo quando eles coincidem ignorando a caixa;
  - tira as repetidas, ignorando a caixa.
- Se nada sobrar, mostra `Selecione ou digite ao menos uma competência.` sem chamar o MS.
- Senão chama `POST /competencias` com `idCandidato` (da sessão) e `competencias`. Com o `201`, mostra `Competências inseridas` e vai para `/candidato/perfil`. O corpo da resposta é ignorado (ver seção 3).
- As competências são **somadas** às que o candidato já tem (regra do MS), então a tela também serve para acrescentar competências depois do cadastro.

**RN-14 — Perfil do candidato.**

- A tela busca o candidato logado (`GET /candidatos/{id}`) e todas as vagas (`GET /vagas`).
- Mostra os dados do próprio candidato: nome e sobrenome, formação, descrição e competências (ou `Nenhuma competência cadastrada`, com um link para a tela de competências).
- Mostra a **lista de todas as vagas**. Cada item traz só nome, descrição, `cidade - estado`, competências e o índice de afinidade (RN-21).
- A lista vem em ordem decrescente de afinidade, com empate pelo `id` da vaga. Sem vagas cadastradas, mostra `Nenhuma vaga cadastrada no momento.`
- A lista não tem curtida: curtir é na fila (RN-15).

**RN-15 — Fila de vagas do candidato.**

- Mesma fila do frontend atual: um card por vez, com nome, `X% de afinidade`, descrição, `cidade - estado` e competências, e os botões Curtir e Passar.
- Todas as vagas entram, em ordem decrescente de afinidade, com empate desfeito por sorteio.
- Curtir chama `POST /curtidas` com `tipo: candidato`. Se a resposta trouxer `match: true`, mostra `Deu match com a vaga "<nome>"! A empresa também se interessou por você.`
- No fim da fila, mostra `Você já viu todas as vagas disponíveis. Volte mais tarde!`
- Os botões ficam desabilitados enquanto a curtida está em andamento. Erro na curtida mostra a mensagem e mantém o card.

**RN-16 — Cadastro de vaga.**

- A tela mostra `A vaga será publicada em nome de <nome da empresa logada>`. O formulário tem nome (obrigatório, até 100), descrição (obrigatória, até 500), estado (obrigatório, exatamente 2 letras, enviado em maiúsculas), cidade (obrigatória, até 100) e competências (obrigatório, separadas por vírgula, cada uma com até 50 caracteres).
- O envio chama `POST /vagas` com `idEmpresa` da sessão e a lista de competências limpa. A publicação no Kafka continua por conta do MS Vagas.
- Com o `201`, mostra `Vaga cadastrada` e vai para `/empresa/perfil`.

**RN-17 — Perfil da empresa.**

- A tela busca as vagas da empresa (`GET /vagas?idEmpresa={id}`) e todos os candidatos (`GET /candidatos`), e mostra três blocos.
- **Minhas vagas:** cada vaga com nome, `cidade - estado`, competências e o link "Ver candidatos" para `/vagas/:id/candidatos`. Sem vagas, mostra `Você ainda não cadastrou nenhuma vaga.` com o link para o cadastro de vaga.
- **Candidatos:** a lista de **todos** os candidatos, em anônimo. Cada item traz só `Candidato <id>`, formação, descrição e competências, sem índice de afinidade (a afinidade é com uma vaga, e esta lista não é de uma vaga). Campo vazio aparece como `Não informado`. Sem candidatos, mostra `Nenhum candidato cadastrado no momento.`
- **Gráfico de barras de candidatos por competência:** para cada competência, quantos candidatos a têm.
  - A contagem é feita no frontend, sobre os mesmos candidatos da lista. Nomes que coincidem ignorando a caixa e os espaços das pontas contam juntos, com o rótulo da primeira grafia encontrada.
  - As barras vêm em ordem decrescente de quantidade, com empate em ordem alfabética.
  - O eixo Y começa em zero e tem passo 1. Sem nenhuma competência, o lugar do gráfico mostra `Ainda não há competências cadastradas pelos candidatos.`
  - O gráfico é desenhado com o Chart.js, dependência npm do projeto Angular, num componente próprio, sem *wrapper* e sem CDN.
- Se o MS de Vagas ou o de Usuários estiver fora do ar, só o bloco que depende dele mostra a mensagem de erro, e o outro continua aparecendo.

**RN-18 — Vagas do recrutador.**

- A tela lista as vagas atribuídas ao recrutador (`GET /recrutadores/{id}/vagas`), com nome, `cidade - estado`, competências e o link "Ver candidatos".
- Sem vagas atribuídas, mostra `Você ainda não tem vagas atribuídas pela empresa.`
- O recrutador não vê a lista geral de candidatos nem o gráfico, como hoje.

**RN-19 — Fila de candidatos da vaga.**

- A tela confere se a vaga é da empresa logada (pelas vagas da empresa) ou está atribuída ao recrutador logado (pelas vagas dele). Se não for:
  - empresa: `Esta vaga não existe ou não pertence à sua empresa.`
  - recrutador: `Esta vaga não existe ou não está atribuída a você.`
- Se for, mostra o nome da vaga, `cidade - estado` e as competências, e a fila dos candidatos com afinidade **acima de 0%** com aquela vaga, em ordem decrescente de afinidade, com empate por sorteio.
- Cada card traz só `Candidato <id>`, `X% de afinidade`, formação, descrição e competências.
- Curtir chama `POST /curtidas` com `tipo: empresa` (`idEmpresa`) ou `tipo: recrutador` (`idRecrutador`), conforme o perfil. No match, mostra `Deu match com o candidato <id> para a vaga "<nome>"!`
- No fim da fila, mostra `Não há mais candidatos com afinidade para esta vaga.`
- Um `id` que não é inteiro positivo mostra `Vaga inválida.` com o link para a página inicial do perfil.

**RN-20 — Recrutadores (empresa).** Mesma tela do frontend atual:

- **Formulário de cadastro:**
  - campos: nome (até 50), área, descrição (opcional, até 500), e-mail (até 200), CPF, data de nascimento e senha (6 a 50);
  - a área é um `select` com a lista fixa `TI`, `RH`, `Marketing`, `Segurança da Informação`, `Vendas`, `Financeiro` e `Outros`;
  - os validadores espelham o `ValidadorDeRecrutador`;
  - o envio chama `POST /recrutadores` com o `idEmpresa` da sessão.
- **Contagem de recrutadores por área:** todas as áreas aparecem, inclusive as que têm zero.
- **Lista de recrutadores:** cada um com nome, área, descrição, e-mail, as vagas atribuídas (cada uma com o botão Remover) e um `select` com as vagas da empresa ainda não atribuídas, com o botão Atribuir. O `select` mostra `Todas as vagas já estão atribuídas` ou `Cadastre uma vaga antes de atribuí-la` quando não há opção.
- **Excluir recrutador:** pede confirmação antes. Os `DELETE` respondem `204`.
- Depois de cada alteração, a lista é recarregada e aparece a mensagem de sucesso: `Recrutador cadastrado.`, `Vaga atribuída ao recrutador.`, `Vaga removida do recrutador.` ou `Recrutador excluído.`

### Regras compartilhadas

**RN-21 — Índice de afinidade.** Igual ao `calcularAfinidade` atual: competências em comum ÷ total de competências da vaga, em porcentagem arredondada, ignorando maiúsculas, minúsculas e os espaços das pontas. Vaga sem competências dá 0%.

**RN-22 — Candidato anônimo desde o service.** As telas da empresa e do recrutador (perfil da empresa e fila de candidatos da vaga) não recebem o `Candidato` completo. O service que lê `GET /candidatos` para essas telas converte cada candidato em `CandidatoAnonimo` (`id`, `formacao`, `descricao`, `competencias`) antes de entregá-lo ao componente. O dado proibido ainda chega ao navegador pela resposta da API (pendência conhecida), mas não fica no estado de nenhum componente da empresa ou do recrutador. Do mesmo jeito, as telas do candidato recebem `VagaParaCandidato`, sem o campo `empresa`.

**RN-23 — Testes.** O projeto usa o *runner* de testes que o Angular CLI 21 configura (Vitest, pelo `ng test`), sem dependência a mais. Têm teste unitário:

- os services de API: URL, método e corpo de cada endpoint, e a tradução de erros da RN-05, com `HttpTestingController`;
- os validadores dos formulários;
- a afinidade e a ordenação;
- a montagem das competências enviadas (RN-13);
- a contagem do gráfico;
- a conversão para `CandidatoAnonimo` e `VagaParaCandidato`;
- o service de sessão e os guards.

Os componentes são validados no navegador.

### Casos de borda

| Caso | Comportamento esperado |
| --- | --- |
| MS de Competências fora do ar na tela de competências | O catálogo não carrega e aparece `Não foi possível conectar ao serviço de competências...`; o campo de digitar continua disponível, mas o envio também falha com a mesma mensagem |
| MS de Usuários fora do ar no perfil da empresa | Lista de candidatos e gráfico mostram o erro; o bloco de vagas aparece normalmente (e vice-versa com o MS de Vagas) |
| Candidato sem competências | No perfil, `Nenhuma competência cadastrada` e link para competências; todas as vagas têm 0% e aparecem mesmo assim |
| Vaga sem competências | Afinidade 0%; aparece na lista e na fila do candidato; nunca aparece candidato na fila dela (afinidade 0) |
| Mesma competência com grafias diferentes entre candidatos (`Java`, `java `) | Uma barra só no gráfico, com a primeira grafia |
| Data de nascimento de hoje | Válida; amanhã é inválida |
| Senha com espaços nas pontas | Enviada como digitada; o tamanho conta os espaços |
| Digitar competência já marcada, em outra caixa | Enviada uma vez só, com o nome do catálogo |
| Sessão no `sessionStorage` corrompida (JSON inválido) | Sessão descartada; o usuário é tratado como deslogado |
| `/login/qualquercoisa` | Redireciona para `/` |
| `/vagas/abc/candidatos` | `Vaga inválida.` |
| Recarregar a página (F5) numa rota interna | A rota abre de novo (o servidor de desenvolvimento devolve o `index.html`), e a sessão continua |
| Clique duplo em enviar ou curtir | O botão fica desabilitado durante a requisição; uma requisição só |
| Modo `spring` nas telas de competências | Falham como hoje, por causa da pendência de contrato do desafio Spring; a mensagem de erro do MS é mostrada |

## 3. Princípio do Anonimato

| Saída da feature | Quem vê | Momento | Campos exibidos |
| --- | --- | --- | --- |
| Perfil do candidato: dados próprios | o próprio candidato | qualquer | nome, sobrenome, formação, descrição, competências do próprio candidato |
| Perfil do candidato: lista de todas as vagas | candidato | antes do match | id (só para a chave da lista, não exibido), nome da vaga, descrição, cidade/estado, competências, índice de afinidade. **Nada da empresa** |
| Fila de vagas | candidato | antes do match | nome da vaga, descrição, cidade/estado, competências, afinidade |
| Mensagem de match na fila de vagas | candidato | no match | nome da vaga e o texto fixo "A empresa também se interessou por você", **sem o nome da empresa** (igual ao atual; não há tela pós-match) |
| Perfil da empresa: lista de candidatos | empresa | antes do match | `Candidato <id>`, formação, descrição, competências |
| Perfil da empresa: gráfico | empresa | qualquer | nomes de competência e contagens; nenhum dado individual |
| Perfil da empresa: minhas vagas | empresa | qualquer | dados das próprias vagas |
| Fila de candidatos da vaga | empresa ou recrutador | antes do match | `Candidato <id>`, afinidade, formação, descrição, competências |
| Mensagem de match na fila de candidatos | empresa ou recrutador | no match | id do candidato e nome da vaga |
| Vagas do recrutador | recrutador | qualquer | dados das vagas atribuídas a ele |
| Cadastro de vaga | empresa | — | nome da própria empresa (da sessão) |
| Recrutadores | empresa | qualquer | id, nome, área, descrição, e-mail e vagas atribuídas de cada recrutador **da própria empresa**. Nunca CPF, data de nascimento ou senha |
| Cabeçalho | o próprio usuário | qualquer | nome e tipo do próprio usuário |
| `sessionStorage` | o próprio navegador | qualquer | `tipo`, `id`, `nome` e `idEmpresa` (recrutador). Nunca senha |
| Mensagens de erro e de validação | quem preencheu | — | o nome do campo e a regra; **nunca o valor digitado** |
| Console do navegador | — | — | a feature não escreve dados de usuário no console |

- A senha só existe no `FormControl` enquanto o formulário está aberto e no corpo do `POST` de cadastro e de login. Não vai para a sessão, para mensagens nem para o console.
- O candidato nunca vê nada que indique a existência de recrutadores.

Pendências conhecidas do `AGENTS.md` que a feature toca, sem ampliar nem corrigir:

- **Leituras abertas e "frontend recebe mais do que mostra":** as telas da empresa e do recrutador usam `GET /candidatos` (cadastro completo sem senha), e as do candidato usam `GET /vagas` (com `empresa: {id, nome}`). O dado proibido continua chegando ao navegador e aparece no DevTools. A RN-22 garante que ele não chega aos componentes, mas a pendência continua aberta.
- **`POST /competencias` devolve o perfil completo:** o Angular ignora o corpo da resposta, como hoje.
- **Nenhuma rota tem autenticação** e os guards são só navegação: quem trocar o `id` no `sessionStorage` age como outro usuário, como hoje.
- **Senha em texto puro:** trafega no corpo do `POST`, como hoje.

## 4. Critérios de aceite

Verificação: os critérios marcados com (T) têm teste unitário pelo `ng test`; os demais são conferidos manualmente no navegador, com os MS Micronaut no ar (`docker compose up -d` ou `iniciar.sh`) e `ng serve` em `frontend-angular/`.

**CA-01 — Projeto sobe e compila**
- Dado o `frontend-angular/` com as dependências instaladas
- Quando rodo `npm start` e `npm run build`
- Então o servidor abre em `http://localhost:5173` e o build termina sem erro de tipo

**CA-02 — Caso 1: cadastro do candidato até o perfil**
- Dado um e-mail e CPF fictícios ainda não cadastrados
- Quando faço o cadastro, marco duas competências do catálogo, digito uma nova e envio
- Então vejo "Cadastro realizado", depois "Competências inseridas", e chego ao perfil com meus dados, as três competências e a lista de todas as vagas com afinidade

**CA-03 — Validação no formulário (T)**
- Dado o cadastro de candidato
- Quando informo CPF `123`, CEP `1234`, e-mail sem `@`, senha de 5 caracteres e data de amanhã
- Então cada campo mostra o erro dele sem repetir o valor, e nenhuma requisição é feita

**CA-04 — Cadastro repetido**
- Dado um candidato já cadastrado com um e-mail
- Quando tento cadastrar outro com o mesmo e-mail
- Então vejo `Já existe um cadastro com esses dados` e continuo no formulário com os dados preenchidos

**CA-05 — Cadastro de empresa e de vaga**
- Dado o cadastro de empresa preenchido com dados fictícios válidos
- Quando envio e, na tela seguinte, cadastro uma vaga com estado `sp` e competências `Java, Angular`
- Então chego ao perfil da empresa com a vaga listada, com estado `SP`

**CA-06 — Perfil da empresa com lista anônima e gráfico**
- Dado candidatos com competências cadastradas
- Quando a empresa abre o perfil
- Então vê suas vagas, a lista de todos os candidatos só com `Candidato <id>`, formação, descrição e competências, e o gráfico com uma barra por competência na contagem correta

**CA-07 — Contagem do gráfico (T)**
- Dado candidatos com `["Java", "Python"]`, `["java ", "Groovy"]` e `[]`
- Quando a contagem é montada
- Então resulta em Java 2, Groovy 1, Python 1, nessa ordem

**CA-08 — Lista de vagas do candidato (T para a ordenação)**
- Dado vagas com afinidades diferentes com o candidato
- Quando ele abre o perfil
- Então vê todas as vagas em ordem decrescente de afinidade, sem o nome da empresa em nenhum lugar da tela

**CA-09 — Curtida e match**
- Dado que a empresa curtiu o candidato X na vaga V (fila de candidatos da vaga)
- Quando o candidato X curte a vaga V na fila de vagas
- Então vê a mensagem de match com o nome da vaga e sem o nome da empresa

**CA-10 — Recrutador**
- Dado a empresa logada
- Quando cadastra um recrutador, atribui uma vaga a ele e entra como esse recrutador
- Então o recrutador vê só a vaga atribuída, abre a fila dela e curte candidatos; o menu dele não tem perfil da empresa nem recrutadores

**CA-11 — Guards (T)**
- Dado um candidato logado
- Quando abre `/empresa/perfil` ou `/login/empresa`
- Então é levado a `/candidato/perfil`; e sem sessão, `/candidato/perfil` leva a `/login/candidato`

**CA-12 — Erros da API (T)**
- Dado o MS de Vagas fora do ar
- Quando uma tela pede as vagas
- Então aparece `Não foi possível conectar ao serviço de vagas. Verifique se ele está no ar.`; e uma resposta `400` com `{"erro": "X"}` mostra `X`

**CA-13 — Um MS fora do ar não derruba os outros**
- Dado só o MS Usuários parado
- Quando a empresa (já logada) abre o perfil
- Então o bloco de vagas aparece, e a lista de candidatos e o gráfico mostram a mensagem de erro

**CA-14 — Modo spring**
- Dado os MS Spring no ar
- Quando rodo o Angular na configuração `spring`
- Então login, cadastros, vagas e curtidas usam as portas 8086/8087 (conferido na aba Rede do DevTools)

**CA-15 — Anonimato preservado (T para a conversão)**
- Dado uma empresa sem match com o candidato X
- Quando abre o perfil e a fila de uma vaga
- Então em nenhum lugar da tela aparecem nome, sobrenome, e-mail, CPF, data de nascimento, país ou CEP de X; o componente recebe só `CandidatoAnonimo`; e, na visão do candidato, nenhuma tela mostra o nome da empresa; nenhuma tela, mensagem, `sessionStorage` ou console contém senha

**CA-16 — `frontend/` intacto**
- Dado o commit de partida
- Quando a feature termina
- Então nenhum arquivo de `frontend/`, `microsservicos/`, `microsservicos-spring/` ou `database/` foi alterado, e `npm run dev` em `frontend/` funciona como antes

## 5. Impacto no que já existe

| Funcionalidade atual | Impacto |
| --- | --- |
| `frontend/` (TypeScript puro) | Sem impacto no código. Os dois usam a porta 5173, então rodam um de cada vez |
| MS Micronaut e MS Spring | Sem impacto: mesmos endpoints, mesmo contrato e mesma origem de CORS |
| `docker-compose.yml` | Sem impacto: o Angular roda fora do Docker, como o frontend atual |
| Jenkinsfile | Sem impacto: os testes do Angular não entram no pipeline nesta feature |
| Schema (`database/Linketinder.sql`, DER) | Sem impacto |
| Dependências | Projeto novo com dependências próprias em `frontend-angular/package.json`: as do Angular CLI 21 e `chart.js`. Nada muda nos `build.gradle` nem no `package.json` do `frontend/` |
| `AGENTS.md`, `README.md`, `CHANGELOG.md` | Passam a descrever o `frontend-angular/` (estrutura, stack, como executar e testar, convenções) |
| `.gitignore` | O `frontend-angular/` tem o `.gitignore` gerado pelo CLI, acrescido de `.env` |

## 6. Fora do escopo

Esta feature **não** vai:

- alterar ou remover o `frontend/`;
- mudar backend, contrato da API, schema ou CORS;
- criar autenticação, token ou sessão no servidor, nem resolver as pendências de leitura aberta, senha em texto puro ou `POST /competencias`;
- criar tela pós-match, lista de matches ou revelação de perfil;
- criar telas de edição ou exclusão de candidato, empresa ou vaga, nem edição de recrutador (o frontend atual também não tem);
- alinhar as rotas de competências do modo `spring` (pendência do desafio Spring);
- pôr o Angular no Docker ou no Jenkins;
- usar Angular Material ou outra biblioteca de componentes;
- adicionar testes de componente ou end-to-end.

## 7. Decisões

Confirmadas pelo autor (2026-12-09):

- O projeto Angular fica numa pasta nova, `frontend-angular/`, ao lado do `frontend/`, que continua como está.
- Escopo: paridade completa com o frontend atual (home, login dos três perfis, cadastros, competências, fila de vagas, cadastro de vaga, fila de candidatos da vaga, recrutadores), mais as telas do desafio.
- Candidato: perfil com os dados dele e a lista de todas as vagas; a fila de curtir/passar continua numa rota própria.
- Empresa: "Minhas vagas" vira "Perfil da empresa", com as vagas, a lista de todos os candidatos (id, formação, descrição e competências) e o gráfico; a fila por vaga continua ao abrir cada vaga.
- Modo `spring` mantido, por configuração de ambiente do Angular.
- Porta 5173.
- Gráfico com Chart.js direto, como dependência npm, sem *wrapper*.
- Testes unitários dos services (Vitest, padrão do Angular 21); componentes no navegador.
- Angular 21 (LTS), porque o Node da máquina (22.22.1) não atende o Angular 22.
- Visual: o `style.css` atual é portado como estilo global, e o que é específico de cada tela vai para o componente; sem Angular Material.

Premissas assumidas na escrita e confirmadas pelo autor com a aprovação da spec (2026-12-09):

- **P-01:** descrição e formação ficam **obrigatórias** nos cadastros, como no `frontend/` atual, embora o MS as aceite vazias.
- **P-02:** as URLs dos MS ficam nos arquivos de *environment* (`environment.ts` e `environment.spring.ts`), versionados com os valores padrão. Para trocar uma URL, edita-se o arquivo. Não há equivalente às variáveis `VITE_URL_*` do frontend atual.
- **P-03:** a lista de vagas do perfil do candidato desempata pelo `id` (ordem estável), enquanto as filas mantêm o sorteio.
- **P-04:** o gráfico junta as grafias que diferem só na caixa e ordena por quantidade, mudando um pouco o gráfico atual, que separa por grafia e segue a ordem de aparição.
- **P-05:** nomes das rotas conforme a tabela da seção 2.
- **P-06:** mensagens novas de sucesso (`Cadastro realizado`, `Competências inseridas`, `Vaga cadastrada`), mostradas na tela de destino depois do redirecionamento. Hoje o frontend redireciona sem mensagem.
- **P-07:** o cadastro de vaga exige ao menos uma competência, como o `required` do frontend atual.
