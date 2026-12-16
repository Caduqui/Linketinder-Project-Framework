# Changelog

Todas as mudanças relevantes do Linketinder são registradas neste arquivo.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

### Documentado
- Desafio Regex no `AGENTS.md` e no `README.md`: os formatos validados em cada
  formulário do Angular, telefone e LinkedIn só na tela, as competências como tags e a
  regra derivada 10 do Princípio do Anonimato para os dois campos (spec
  `validacao-com-regex`, tarefa 6).
- `AGENTS.md` e `README.md` deixam de descrever o `frontend/` em TypeScript + Vite,
  removido depois do desafio CEP: como executar, testar, Docker, convenções e
  restrições passam a citar só o `frontend-angular/`, e as seções antigas ficam como
  histórico. As referências à spec do CEP, que nunca foi commitada, passam a apontar
  para o `AGENTS.md` e o `CHANGELOG.md`, e a divergência da skill `feature-com-spec`
  (que ainda cita `npx tsc --noEmit` em `frontend/`) fica registrada no `AGENTS.md`
  (spec `validacao-com-regex`, tarefa 1).
- Desafio Swagger: contrato OpenAPI 3 das APIs dos MS Usuários, Competências, Vagas e
  Curtidas em `microsservicos/docs-api/openapi.yaml`, com a base de cada MS em `servers`,
  os corpos, as validações e as respostas de erro de cada rota, e um `index.html` com o
  Swagger UI. Registrado no `AGENTS.md` e no `README.md`.
- Desafio Docker no `AGENTS.md` e no `README.md`: como subir a aplicação inteira
  pelo compose, as imagens, as portas e a rede entre os containers. A feature
  entrou sem spec em `docs/specs/`.
- Desafio Spring no `AGENTS.md` e no `README.md`: os dois MS, os bancos, a
  comunicação por HTTP entre eles, como subir, as rotas novas e o modo spring do
  frontend. A feature entrou sem spec em `docs/specs/`.
- Prompts da feature do recrutador no `PROMPTS.md` (etapas 9 a 15), reconstruídos
  a partir da spec, do plano, do `revisao.md` e dos commits, porque a sessão
  original do agente se perdeu; o arquivo passou a separar as duas features.
- Sincronização do `AGENTS.md` e do contrato da API no `README.md` com o login,
  as rotas de competências e de curtidas, o CORS e o frontend integrado à API
  (revisão de 2026-10-13). As três features abaixo entraram sem spec em
  `docs/specs/`, onde só existe `microservico`.
- Sincronização da documentação do microsserviço com o estado atual do código e do repositório, incluindo `AGENTS.md`, `docs/specs/microservico/spec.md` e `docs/specs/microservico/plano.md` (revisão de 2026-10-13).

### Adicionado
- Telefone e LinkedIn opcionais no cadastro do candidato do Angular, validados por regex
  (`formatoTelefone`, `formatoLinkedin`) num grupo separado do formulário enviado
  (`formularios/contato.ts`): bloqueiam o envio quando inválidos e não vão ao MS
  Usuários nem ao `sessionStorage` (spec `validacao-com-regex`, tarefa 4).
- Validadores por regex de nome de pessoa, nome de empresa, país e cidade e UF (uma das
  27 siglas) no Angular, com as mensagens de erro, e e-mail mais rígido em todos os
  formulários que o usam (cadastros, recrutadores e login). A UF da vaga já usa o
  validador novo (spec `validacao-com-regex`, tarefa 2).
- Campos de endereço preenchidos pelo CEP no cadastro de empresa do Angular, com o mesmo
  componente e a mesma busca do candidato (spec `endereco-por-cep`, tarefa 4).
- Campos de endereço (endereço, número, bairro, cidade e estado) preenchidos pelo CEP no
  cadastro de candidato do Angular, pelo componente `CamposDeEndereco`, sem mudar o que é
  enviado ao MS Usuários (spec `endereco-por-cep`, tarefa 3).
- Busca de endereço pelo CEP nos formulários do Angular (`BuscaDeEnderecoPorCep`), que
  preenche endereço, bairro, cidade e estado, põe `Brasil` no país vazio, vale só para o
  último CEP digitado e bloqueia o envio durante a busca ou com CEP inexistente
  (spec `endereco-por-cep`, tarefa 2).
- Consulta ao ViaCEP no Angular (`CepApi`), que classifica o CEP em encontrado, não
  encontrado ou serviço indisponível, com tempo limite de 5 segundos; o `ClienteApi`
  ganhou o `getExterno` e o ambiente, o `urlViaCep` (spec `endereco-por-cep`, tarefa 1).
- Tela de recrutadores da empresa no Angular, com cadastro, contagem por área, atribuição
  e remoção de vagas e exclusão (spec `frontend-angular`, tarefa 15).
- Vagas do recrutador e fila de candidatos da vaga no Angular, com curtida pela empresa
  ou pelo recrutador (spec `frontend-angular`, tarefa 14).
- Perfil da empresa no Angular, com as vagas, a lista anônima de todos os candidatos e
  o gráfico de barras de candidatos por competência (Chart.js) (spec
  `frontend-angular`, tarefa 13).
- Tela de cadastro de vaga no Angular (spec `frontend-angular`, tarefa 12).
- Fila de vagas do candidato no Angular, com curtir, passar e aviso de match (spec
  `frontend-angular`, tarefa 11).
- Perfil do candidato no Angular, com os dados dele e a lista de todas as vagas por
  afinidade, sem a empresa (spec `frontend-angular`, tarefa 10).
- Tela de inserção de competências no Angular, com o catálogo do MS Competências e
  competências novas digitadas (spec `frontend-angular`, tarefa 9).
- Telas de cadastro de candidato e de empresa no Angular, com validação por
  `FormControl` e envio aos MS (spec `frontend-angular`, tarefa 8).
- Estrutura da SPA Angular, com o visual do frontend atual, o cabeçalho por perfil,
  as mensagens, a home e o login dos três perfis (spec `frontend-angular`, tarefa 7).
- Validadores dos formulários do Angular, que espelham as regras de cadastro dos MS
  e nunca repetem o valor digitado (spec `frontend-angular`, tarefa 6).
- Regras do frontend Angular para o índice de afinidade, a junção das competências
  escolhidas e a contagem de candidatos por competência (spec `frontend-angular`,
  tarefa 5).
- Sessão no `sessionStorage` e guards de rota por perfil no Angular, com os
  mesmos redirecionamentos do frontend atual (spec `frontend-angular`, tarefa 4).
- Services de API do Angular para os MS Usuários, Competências, Vagas e Curtidas,
  com candidatos anônimos e vagas sem a empresa já na saída do service
  (spec `frontend-angular`, tarefa 3).
- Cliente HTTP do Angular, que chama cada MS pela própria URL e traduz as falhas
  para as mensagens do frontend atual (spec `frontend-angular`, tarefa 2).
- Projeto Angular 21 em `frontend-angular/`, na porta 5173, com as configurações
  Micronaut (padrão) e `spring` (spec `frontend-angular`, tarefa 1).
- `Dockerfile` e `.dockerignore` em cada um dos cinco MS Micronaut: build com
  JDK 25 e imagem final só com o JRE 25, rodando sem privilégio (desafio Docker).
- O `microsservicos/docker-compose.yml` sobe também o PostgreSQL (criado pelo
  `database/Linketinder.sql` na primeira subida, no host em `5433`) e os cinco
  MS, nas portas de sempre; os containers falam com o banco, o Kafka e o Mailpit
  pela rede do compose (desafio Docker).
- Os MS no compose usam o fuso `America/Sao_Paulo`, trocável por
  `LINKETINDER_FUSO_HORARIO`, para o horário do e-mail de vaga nova não sair em
  UTC (desafio Docker).
- `microsservicos/docker-compose.yml` sobe o Kafka (KRaft, porta 9092) e o
  Mailpit (SMTP 1025, caixa web 8025) para desenvolvimento local
  (desafio Kafka).
- O MS Vagas publica no tópico Kafka `vagas-criadas` cada vaga cadastrada (id,
  nome, descrição, competências, estado, cidade e data e hora, sem dados da
  empresa); com o Kafka fora do ar, o cadastro responde `201` e a falha vai para
  o log (desafio Kafka).
- Esqueleto do MS E-mails Micronaut (`microsservicos/ms-emails`, porta 8085),
  sem rotas de negócio e exigindo a senha do banco para subir
  (desafio Kafka).
- O MS E-mails lê do banco os e-mails dos candidatos, e só essa coluna
  (desafio Kafka).
- O MS E-mails lê a mensagem de vaga criada e monta o e-mail com texto padrão e
  os dados da vaga, sem dados da empresa
  (desafio Kafka).
- O MS E-mails envia o e-mail da vaga nova a cada candidato, um por
  destinatário, continua quando um envio falha e registra no log só o id da vaga
  e as contagens (desafio Kafka).
- O MS E-mails consome o tópico `vagas-criadas` (grupo `ms-emails`) e envia os
  e-mails por SMTP, por padrão para o Mailpit local; mensagem inválida é
  descartada (desafio Kafka).
- Pipeline de testes unitários no Jenkins (`microsservicos/Jenkinsfile`): roda a
  suíte de cada MS num container com JDK 25, escolhendo todos ou um MS pelo
  parâmetro `MICROSSERVICO`, publica o relatório JUnit e envia ao canal
  `#testes_unitarios` do Slack o nome do MS, a data e hora, o tempo de execução,
  o número de testes e o de falhas.
- Banco isolado do MS Competências Spring (`database/LinketinderCompetencias.sql`):
  competências com nome único sem diferenciar maiúsculas e ligações com
  candidatos e vagas guardando só o id, com a mesma carga inicial do banco
  principal (desafio Spring).
- MS Núcleo em Spring Boot 4.1.3 (`microsservicos-spring/nucleo`, porta 8086)
  com Spring Data JPA e Hibernate no banco `linketinder`: candidatos, empresas,
  vagas, recrutadores, login, curtidas e match com o contrato dos MS Micronaut.
  As competências da vaga e do candidato são gravadas e lidas pelo MS
  Competências por HTTP, e a vaga não é gravada se ele recusar ou estiver fora do
  ar (`503`). `HEAD /candidatos/{id}` responde se o candidato existe (desafio
  Spring).
- MS Competências em Spring Boot 4.1.3 (`microsservicos-spring/competencias`,
  porta 8087) no banco `linketinder_competencias`: CRUD de competências,
  competências do candidato com nível, que só aceita candidato existente no MS
  Núcleo, e as rotas que o Núcleo usa para substituir, ler em lote e apagar as
  competências de vagas e candidatos (desafio Spring).
- Modo spring do frontend (`npm run dev:spring`), que aponta o site para os MS
  Spring (`VITE_SPRING_NUCLEO_URL`, `VITE_SPRING_COMPETENCIAS_URL`) sem mudar o
  modo padrão, que continua no Micronaut (desafio Spring).
- MS Curtidas em Micronaut (`microsservicos/ms-curtidas`, porta 8084) com
  `POST /curtidas` nos três sentidos e criação do match pelo mesmo `INSERT ...
  SELECT` da API antiga; a resposta traz só `match` e o serviço consulta vagas e
  recrutadores direto no banco, sem chamar outro microsserviço
  (spec `backend-micronaut`, tarefa 9).
- MS Vagas em Micronaut (`microsservicos/ms-vagas`, porta 8083) com CRUD de vagas:
  competências resolvidas sem diferenciar maiúsculas, `PUT` que troca as
  competências sem mudar a empresa dona e `DELETE` que apaga competências,
  curtidas, matches e atribuições da vaga numa transação
  (spec `backend-micronaut`, tarefa 8).
- `POST /login` no MS Usuários para candidato, empresa e recrutador, com `401`
  genérico e resposta restrita a tipo, id, nome (e `idEmpresa` do recrutador);
  a senha é comparada exatamente como enviada (spec `backend-micronaut`, tarefa 7).
- Recrutadores e atribuição de vagas no MS Usuários, com o mesmo contrato da API
  antiga e a nova atualização por `PUT /recrutadores/{id}`, que não troca a
  empresa; as consultas não carregam CPF, data de nascimento nem senha
  (spec `backend-micronaut`, tarefa 6).
- CRUD de empresas no MS Usuários, com a mesma validação e o `409` do cadastro e
  recusa da exclusão de empresa com vagas ou recrutadores
  (spec `backend-micronaut`, tarefa 5).
- MS Usuários em Micronaut (`microsservicos/ms-usuarios`, porta 8081) com CRUD
  de candidatos: validação rígida do cadastro portada do `microservico-cadastro`,
  `409` genérico em cadastro repetido, `PUT` sem mexer nas competências e
  `DELETE` apagando competências, curtidas e matches numa transação
  (spec `backend-micronaut`, tarefa 4).
- `POST /competencias` no MS Competências: soma competências ao candidato numa
  única transação, reaproveitando a já cadastrada em qualquer caixa, e mantém a
  resposta `201` com o cadastro do candidato sem a senha
  (spec `backend-micronaut`, tarefa 3).
- CRUD do catálogo de competências no MS Competências (`GET /competencias`,
  `POST /competencias/catalogo`, `PUT` e `DELETE /competencias/{id}`), com nome
  repetido em qualquer caixa respondendo `409` e recusa de exclusão de
  competência ligada a candidato ou vaga (spec `backend-micronaut`, tarefa 2).
- Esqueleto do MS Competências em Micronaut (`microsservicos/ms-competencias`):
  build próprio, erros no formato `{"erro"}`, CORS, log sem dados pessoais,
  conexão por `DataSource` e senha do banco só por variável de ambiente
  (spec `backend-micronaut`, tarefa 1).
- Estrutura do recrutador no banco: tabelas `recrutadores`,
  `recrutador_vaga` e `curtida_recrutador_candidato`, mais a coluna
  `matches.id_recrutador` e carga fictícia para as atribuições e curtidas do
  novo perfil.
- Modelo do recrutador e enum das áreas de recrutamento, com descrições que
  nunca expõem senha, CPF ou data de nascimento.
- Validação do cadastro de recrutador: campos obrigatórios, área da lista
  fixa, e-mail, CPF, data de nascimento e senha com mensagens que citam o
  campo e não repetem o valor informado.
- Repositório e service do recrutador: cadastro, consulta, autenticação e
  proteção de exclusão de empresa que ainda tem recrutadores ligados a ela.
- Atribuição e desatribuição de vagas aos recrutadores, com validação de
  escopo para impedir atuação fora do conjunto permitido de vagas da empresa.
- Curtida do recrutador em candidatos para vagas atribuídas, preservando o
  fluxo de match e registrando o recrutador que fechou a reciprocidade.
- Persistência JDBC de recrutadores, incluindo cadastro, consultas, atualização,
  exclusão, atribuição de vagas e listagem sem carregar dados pessoais restritos.
- Criação de matches considerando curtidas da empresa ou dos recrutadores, com
  identificação de quem curtiu primeiro, além da limpeza das curtidas e
  atribuições de recrutador ao excluir candidato ou vaga.
- Menu de recrutadores no CLI, com cadastro, atualização, exclusão, atribuição
  e remoção de vagas, listagem das vagas atribuídas e curtida de candidatos.
- Rotas REST de recrutadores para cadastro, listagem, consulta das vagas
  atribuídas, atribuição e remoção de vagas e exclusão; respostas não expõem
  senha, CPF ou data de nascimento, e o CORS anuncia o método `DELETE`.
- Login de recrutador pela API REST com resposta restrita a tipo, id, nome e
  id da empresa, e curtida de candidato pelo recrutador para vaga atribuída.
- Perfil de recrutador no frontend: escolha na entrada, login, sessão tipada com
  `idEmpresa`, tipos e chamadas da API; a checagem TypeScript inclui os fontes
  no diretório `ts/`.
- Tela de recrutadores da empresa com cadastro, contagem por área, atribuição e
  remoção de vagas e exclusão; os dados pessoais restritos não são exibidos.
- Telas do recrutador com listagem das vagas atribuídas e fila de candidatos,
  compartilhando a mesma lógica da área da empresa para curtir e passar sem
  expor dados fora do escopo do perfil.
- Login na API REST: `POST /login` autentica candidato ou empresa e responde
  `tipo`, `id` e `nome`, sem a senha; credenciais erradas respondem `401` com
  mensagem genérica. Os repositórios e DAOs de candidato e empresa ganharam
  `buscarPorEmail` e os services, `autenticar`.
- `CorsFilter` libera o navegador para a origem do frontend
  (`LINKETINDER_FRONTEND_ORIGEM`, padrão `http://localhost:5173`) e responde
  `204` ao `OPTIONS`.
- Rotas de competências na API REST: `GET /competencias` lista as cadastradas e
  `POST /competencias` soma competências a um candidato já cadastrado.
- `POST /curtidas` registra a curtida do candidato na vaga e a da empresa no
  candidato, recusa vaga que não é da empresa e responde se houve match.
- Frontend: acesso à API em `ts/api/http.ts` e `ts/api/api.ts`, sessão no
  `sessionStorage` (`ts/sessao.ts`), proteção das páginas por perfil e cabeçalho
  em `ts/navegacao.ts` e utilitários de DOM em `ts/dom.ts`.
- Telas de escolha de perfil e de login, tela de competências do candidato logo
  após o cadastro, e área da empresa com "Minhas vagas", gráfico de competências
  e os candidatos de cada vaga.
- Fila de cards com os botões curtir e passar (`ts/filaDeCards.ts`), com vagas e
  candidatos em ordem decrescente de afinidade (`ts/afinidade.ts`); candidatos
  com 0% de afinidade ficam fora da fila da vaga.
- Microsserviço de cadastro: aplicação independente em `microservico-cadastro/`,
  com servidor HTTP do JDK na porta 8081
  (spec `microservico`, tarefa 1).
- Validação e regras de cadastro de candidato e empresa no microsserviço
  (spec `microservico`, tarefa 2).
- Rotas `POST /candidatos` e `POST /empresas` do microsserviço, com respostas
  em JSON sem a senha (spec `microservico`, tarefa 3).
- Cadastro de candidatos e empresas gravado no PostgreSQL pelo microsserviço;
  cadastro repetido responde `409` e corpo fora de UTF-8 responde `400`
  (spec `microservico`, tarefa 4).
- Regras e rota `POST /candidatos/{id}/competencias` do microsserviço:
  competências somadas às do candidato, reaproveitando as existentes sem
  diferenciar maiúsculas (spec `microservico`, tarefa 5).
- Competências do candidato gravadas no PostgreSQL pelo microsserviço, em
  transação (spec `microservico`, tarefa 6).
- README descreve o microsserviço de cadastro e a exploração da comunicação
  com o frontend (spec `microservico`, tarefa 7).

### Modificado
- Competências digitadas na tela de competências e no cadastro de vaga do Angular
  validadas por regex, item a item (`competenciasValidas`, no lugar do
  `competenciasAte50`): só letras, números, espaços e `+ # . / -`, com a mensagem abaixo
  do campo; a tela de competências passou a mostrar o erro do campo (spec
  `validacao-com-regex`, tarefa 5).
- Cadastros de candidato, empresa, recrutador e vaga do Angular validam por regex o nome
  e o sobrenome do candidato, o nome da empresa e do recrutador, o país do candidato e
  da empresa e a cidade da vaga, com a mensagem abaixo do campo; os corpos enviados aos
  MS não mudam (spec `validacao-com-regex`, tarefa 3).
- Documentação da busca de endereço por CEP no `AGENTS.md` (status, estrutura, regras,
  anonimato, execução, testes e convenção do `getExterno`) e no `README.md`, com a seção
  "Endereço pelo CEP com o ViaCEP" (spec `endereco-por-cep`, tarefa 5).
- `AGENTS.md`, `README.md` e a spec passam a descrever o frontend Angular em
  `frontend-angular/` (spec `frontend-angular`, tarefa 16).
- O Kafka do compose ganhou um segundo listener, `kafka:29092`, para os
  containers; do host ele continua em `localhost:9092` (desafio Docker).
- O compose passou a exigir `LINKETINDER_BANCO_SENHA` (no `microsservicos/.env`)
  mesmo para subir só o Kafka e o Mailpit, agora com
  `docker compose up -d kafka mailpit` (desafio Docker).
- O `VagaService` do MS Vagas avisa um publicador de vagas depois de cadastrar
  uma vaga; atualizar e excluir não avisam
  (desafio Kafka).
- `iniciar.sh` e o pipeline do Jenkins passam a incluir o MS E-mails
  (desafio Kafka).
- Documentação da notificação de vagas por e-mail com Kafka no `AGENTS.md` e
  no `README.md` (desafio Kafka).
- Mensagem de serviço fora do ar no frontend passa a nomear o serviço inteiro
  ("Não foi possível conectar ao serviço de usuários" ou "ao serviço núcleo",
  conforme o modo) (desafio Spring).
- Construtor do `RecrutadorService` do MS Usuários escrito em uma linha só, sem
  mudança de comportamento.
- `AGENTS.md` e `README.md` descrevem o backend em quatro microsserviços
  Micronaut: stack, estrutura, como executar e testar, contrato, convenções e
  pendências; a spec `backend-micronaut` fica marcada como implementada
  (spec `backend-micronaut`, tarefa 12).
- O frontend passa a chamar cada microsserviço pela própria URL base
  (`ts/api/http.ts` com um cliente por MS, configurável por `VITE_URL_USUARIOS`,
  `VITE_URL_COMPETENCIAS`, `VITE_URL_VAGAS` e `VITE_URL_CURTIDAS`; a
  `VITE_API_URL` sai), e o `.gitignore` do frontend passa a ignorar `.env`
  (spec `backend-micronaut`, tarefa 10).
- Documentação da feature do recrutador no `AGENTS.md` e no `README.md`: domínio, estrutura,
  regras do recrutador, rotas com `DELETE`, a tabela do Princípio do Anonimato com os três
  perfis e as pendências de senha em texto puro e de integridade das rotas novas
  (spec `recrutador`, tarefa 15).
- Revisão da feature do recrutador registrada em `docs/specs/recrutador/revisao.md`, com o
  checklist de `CA-01` a `CA-20`, os doze apontamentos e a conferência em execução contra
  PostgreSQL, Tomcat e o site (spec `recrutador`, tarefa 15).
- A listagem de recrutadores no CLI passa a mostrar a empresa, como a RN-27 da spec pede
  (spec `recrutador`, tarefa 15).
- O recrutador entra direto na página de vagas atribuídas compartilhada com a empresa, e o
  gráfico de competências volta a ser exclusivo da empresa (spec `recrutador`, tarefa 15).
- Frontend reorganizado: páginas em `frontend/paginas/`, uma tela por módulo em
  `ts/telas/` e `index.html` reduzido à escolha entre candidato e empresa.
- Texto vindo do usuário ou do banco passa a entrar no DOM por `textContent`, e
  não mais por `innerHTML`.
- O gráfico de competências passou para a página "Minhas vagas" da empresa, com
  o Chart.js carregado por CDN em `paginas/minhasVagas.html`.
- `AGENTS.md` passa a descrever o microsserviço de cadastro e suas pendências
  (spec `microservico`, tarefa 8).

### Corrigido
- O `database/Linketinder.sql` tinha um `;` faltando antes do bloco
  `-- curtidas`, e as tabelas de curtida e de match não eram criadas quando o
  script rodava de uma vez (desafio Docker).
- `CorsSpec` dos quatro MS falhava dentro de container: o servidor de teste
  usava o `HOSTNAME` do Docker em vez de `localhost`, e o preflight de outra
  origem respondia `405` em vez de `403`. O `application-test.yml` de cada MS
  passou a fixar `micronaut.server.host: localhost`.
- Os quatro microsserviços passam a mandar `Vary: Origin` em toda resposta,
  e não só quando a requisição traz `Origin` (spec `backend-micronaut`, revisão AP-01).
- O MS Curtidas anuncia só `POST` no CORS, o único método que usa
  (spec `backend-micronaut`, revisão AP-02).
- Os testes do MS Usuários deixam de usar CPF com dígito verificador válido
  (spec `backend-micronaut`, revisão AP-03).
- Sai a infraestrutura copiada e não usada: tradutor de erro de banco no MS Vagas
  e no MS Curtidas, e a transação no MS Curtidas (spec `backend-micronaut`, revisão AP-04).
- Bloco do recrutador em `database/Linketinder.sql` ganha
  `ALTER TABLE matches ADD COLUMN IF NOT EXISTS id_recrutador`, para também poder ser
  aplicado em um banco que já tinha o script antigo carregado (spec `recrutador`, tarefa 15).
- Transação do microsserviço: falha no rollback não esconde mais o erro
  original da gravação (spec `microservico`, revisão AP-01).
- Senha do banco só com espaços é recusada na subida do microsserviço, como a
  senha ausente (spec `microservico`, revisão AP-02).
- DAOs do microsserviço acusam falha de banco quando o `INSERT ... RETURNING`
  não devolve linha (spec `microservico`, revisão AP-03).
- Falha de leitura ou de envio de uma requisição no microsserviço passa a ser
  registrada, só com o tipo da falha (spec `microservico`, revisão AP-04 e
  AP-05).
- Mensagem de e-mail inválido do microsserviço dá o exemplo no domínio
  reservado `example.com` (spec `microservico`, revisão AP-08).

### Removido
- CLI, API de servlets, `microservico-cadastro/`, `lib/` e o build Gradle da
  raiz (`build.gradle`, `settings.gradle`, `gradlew*`, `gradle/`), substituídos
  pelos quatro microsserviços; o `.gitignore` do projeto passa a ignorar `.env`
  (spec `backend-micronaut`, tarefa 11).
- `frontend/paginas/recrutador.html`, página provisória da tarefa 12, substituída pela
  `minhasVagas.html`, que atende empresa e recrutador (spec `recrutador`, tarefa 15).
- `frontend/ts/dados.ts` e a gravação de cadastros e senhas no `localStorage` do
  navegador: o frontend lê e grava pela API REST.
- Páginas `candidato.html`, `empresa.html` e `vaga.html` da raiz do `frontend/` e
  os módulos `ts/telaCandidato.ts`, `ts/telaEmpresa.ts` e `ts/telaVaga.ts`,
  substituídos pelas páginas de `frontend/paginas/` e pelas telas de `ts/telas/`.
- Seleção de "quem está vendo" por `<select>` no frontend, substituída pelo login.
