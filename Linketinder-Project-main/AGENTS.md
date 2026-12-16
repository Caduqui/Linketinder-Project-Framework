# AGENTS.md — Linketinder

Guia para agentes de IA que trabalham neste repositório. Leia inteiro antes de alterar código.

## Regra nº 1: na dúvida, pergunte

Sempre que houver dúvida, ambiguidade ou uma decisão que não esteja escrita aqui (regra de negócio, mudança de schema, nova dependência, contrato da API, o que fazer com uma pendência listada abaixo), **pare e pergunte ao autor antes de decidir sozinho**. Explique o que encontrou e quais são as opções. Não "resolva" silenciosamente uma inconsistência entre este documento e o código.

## Status atual do repositório (2026-12-15)

O backend foi reescrito com o **Micronaut Framework** na feature `backend-micronaut` (spec, plano e revisão em `docs/specs/backend-micronaut/`). Ele é formado por **quatro microsserviços** independentes em `microsservicos/`. O CLI, a API de servlets no Tomcat e o antigo `microservico-cadastro/` foram removidos, junto com o build Gradle da raiz e a pasta `lib/`.

Na época, o frontend era o `frontend/`, em TypeScript + Vite sem framework, e só a camada `ts/api/` dele mudou, para chamar cada microsserviço pela própria URL. Esse frontend foi removido depois do desafio CEP (ver abaixo): hoje o único frontend é o `frontend-angular/`.

As features anteriores (microsserviço de cadastro e recrutador) têm spec, plano e revisão em `docs/specs/microservico/` e `docs/specs/recrutador/`, que ficam como histórico: os caminhos e as classes citados nelas não existem mais. As regras de negócio delas continuam valendo e foram portadas para os microsserviços.

Depois veio o **desafio Spring**, **sem spec**, no branch `feature/spring`: dois microsserviços Spring Boot em `microsservicos-spring/`, o **Núcleo** (candidato, empresa, vaga, recrutador, login, curtidas e match, porta 8086, banco `linketinder`) e o **Competências** (porta 8087, banco isolado `linketinder_competencias`, criado por `database/LinketinderCompetencias.sql`), com JPA e Hibernate e **chamadas HTTP entre os dois**. É um desafio separado do Micronaut: o site usa os MS Spring só no modo `spring` (hoje, `npm run start:spring` no `frontend-angular/`) e continua no Micronaut no modo padrão. O desafio foi escrito sobre outra versão do MS Competências, e as rotas de competências ainda não batem com o frontend deste repositório (ver [Microsserviços Spring](#microsserviços-spring-desafio-spring)).

Depois veio o **desafio Kafka**, **sem spec**, no branch `feature/kafka`: um **quinto MS Micronaut**, o **MS E-mails** (`microsservicos/ms-emails`, porta 8085), sem rotas de negócio. A cada vaga cadastrada, o MS Vagas publica uma mensagem no tópico Kafka `vagas-criadas`, e o MS E-mails a consome e envia um e-mail a cada candidato. O Kafka e o Mailpit (caixa de e-mails de teste) sobem por `microsservicos/docker-compose.yml` (ver [Notificação de vagas](#notificação-de-vagas-por-e-mail-ms-vagas-e-ms-e-mails-com-kafka)).

Depois veio o **desafio Docker**, **sem spec**, no branch `feature/docker`: cada um dos cinco MS Micronaut ganhou um `Dockerfile` (imagem `linketinder/ms-<nome>:1.0`), e o `microsservicos/docker-compose.yml` passou a subir a aplicação inteira — PostgreSQL (criado por `database/Linketinder.sql` na primeira subida), Kafka, Mailpit e os cinco MS — com um `docker compose up -d --build`. Nenhuma regra de negócio mudou. O frontend ficou fora do Docker e não mudou: os containers ficam nas mesmas portas do host (8081 a 8085). Os MS Spring ficaram fora do Docker (ver [Docker](#docker-desafio-docker)).

Depois veio o **desafio Angular**, na feature `frontend-angular` (spec e plano em `docs/specs/frontend-angular/`), no branch `feature/angular`: um **segundo frontend**, em **Angular 21**, na pasta `frontend-angular/`, com paridade completa com o `frontend/` (home, login dos três perfis, cadastros, competências, fila de vagas, cadastro de vaga, fila de candidatos da vaga e recrutadores) e as telas do desafio: perfil do candidato com a lista de vagas e perfil da empresa com as vagas, a lista anônima de candidatos e o gráfico de competências. Ele chama os mesmos MS, com o mesmo contrato, e tem o modo `spring`. O `frontend/` continuou no repositório até o fim do desafio CEP, quando foi removido (commit `a4fbd2d`), e o Angular passou a ser o único frontend. Nenhum MS, schema ou script de banco mudou.

Depois veio o **desafio Swagger**, no branch `feature/swagger`: a documentação OpenAPI 3 das APIs dos quatro MS Micronaut com rotas, em um só arquivo, `microsservicos/docs-api/openapi.yaml`, escrito à mão a partir dos controllers, com um `index.html` que mostra o arquivo no Swagger UI (por CDN). Nenhum MS, rota, dependência ou regra de negócio mudou; os MS Spring e o MS E-mails ficaram fora (ver [Documentação das APIs](#documentação-das-apis-desafio-swagger)).

Depois veio o **desafio CEP**, na feature `endereco-por-cep`, no branch `feature/cep`: os cadastros de candidato e de empresa do **Angular** consultam o [ViaCEP](https://viacep.com.br/) pelo navegador e preenchem endereço, bairro, cidade e estado a partir do CEP (ver [Endereço pelo CEP](#endereço-pelo-cep-frontend-angular-viacep)). Os campos de endereço só aparecem na tela e não são salvos: nenhum MS, schema, contrato ou `openapi.yaml` mudou. A feature não tem spec commitada: as regras estão na seção [Endereço pelo CEP](#endereço-pelo-cep-frontend-angular-viacep) e as tarefas no `CHANGELOG.md`. Ao fim dela, o `frontend/` em TypeScript + Vite foi removido do repositório.

Depois veio o **desafio Regex**, na feature `validacao-com-regex` (spec e plano em `docs/specs/validacao-com-regex/`), no branch `feature/regex`: todos os formulários do **Angular** validam os dados com expressões regulares, centralizadas em `formularios/validadores.ts`, e avisam o erro abaixo do campo (ver [Validação dos formulários](#validação-dos-formulários-frontend-angular-regex)). O cadastro do candidato ganhou telefone e LinkedIn opcionais, que só aparecem na tela e não são salvos, e as "tags pré-padronizadas" do desafio são as competências. Nenhum MS, schema, contrato ou `openapi.yaml` mudou.

Qualquer mudança nova deve ser refletida aqui, na spec da feature (quando houver) e no `CHANGELOG.md` antes de fechar a tarefa.

## Visão geral

Linketinder é um projeto de LinkedIn com Tinder em que **candidatos curtem vagas**, **empresas curtem candidatos** e, quando a curtida é recíproca, acontece um **match**. Até o match, as partes não sabem quem está do outro lado (ver [Princípio do Anonimato](#princípio-do-anonimato-restrição-obrigatória)).

O repositório tem três partes: o backend, em cinco microsserviços (MS) Micronaut (quatro com API REST e o MS E-mails, que só consome Kafka), o desafio Spring, em dois MS Spring Boot, e o frontend, em Angular, em `frontend-angular/`.

| Parte | O que é | Porta |
|---|---|---|
| MS Usuários (`microsservicos/ms-usuarios`) | Candidatos, empresas, recrutadores (com a atribuição de vagas) e login | `8081` |
| MS Competências (`microsservicos/ms-competencias`) | Catálogo de competências e competências do candidato | `8082` |
| MS Vagas (`microsservicos/ms-vagas`) | CRUD de vagas, com as competências de cada vaga | `8083` |
| MS Curtidas (`microsservicos/ms-curtidas`) | Curtidas nos três sentidos e criação do match | `8084` |
| MS E-mails (`microsservicos/ms-emails`) | Consome o tópico Kafka `vagas-criadas` e envia o e-mail de vaga nova a cada candidato; sem rotas de negócio | `8085` |
| Docker (`microsservicos/docker-compose.yml`) | PostgreSQL 17.6, Kafka 4.2.0 em modo KRaft, Mailpit (SMTP de teste com caixa web) e as imagens dos cinco MS Micronaut, só para desenvolvimento | `5433` (Postgres no host), `9092`, `1025`, `8025` e `8081` a `8085` |
| MS Núcleo Spring (`microsservicos-spring/nucleo`) | Desafio Spring: candidato, empresa, vaga, recrutador, login, curtidas e match, no banco `linketinder` | `8086` |
| MS Competências Spring (`microsservicos-spring/competencias`) | Desafio Spring: competências do candidato e da vaga, no banco `linketinder_competencias` | `8087` |
| Frontend Angular (`frontend-angular/`) | SPA em Angular 21 com as mesmas telas e mais os perfis do candidato e da empresa e a busca de endereço pelo CEP nos cadastros; chama os MS Micronaut com `HttpClient` (ou os Spring, na configuração `spring`) e o ViaCEP | `5173` (`ng serve`) |

- Cada MS é uma aplicação à parte: build Gradle, wrapper, `.gitignore` e código próprios (pacote `org.linketinder.<ms>`), aberta em uma janela própria do IntelliJ. **Nenhum MS importa código de outro**: o que é comum (formato de erro, CORS, log, conexão) é repetido em cada um.
- Os cinco Micronaut usam o **mesmo PostgreSQL** e **nenhum chama outro por HTTP**. Quando um MS precisa de dado de outro agregado (o MS Curtidas saber de quem é a vaga, o MS Vagas saber se a empresa existe, o MS E-mails saber os e-mails dos candidatos), ele consulta direto no banco.
- A única comunicação entre MS Micronaut é por **Kafka**, num sentido só: o MS Vagas publica no tópico `vagas-criadas` e o MS E-mails consome, no grupo `ms-emails`.
- Os dois MS Spring são a exceção: o Competências tem banco próprio e os dois **conversam por HTTP** (pacotes `org.linketinder.spring.nucleo` e `org.linketinder.spring.competencias`, sem importar código de outro MS).
- O Angular consulta também o ViaCEP (`https://viacep.com.br/ws/<cep>/json/`), um serviço público de fora do Linketinder, direto do navegador. Nenhum MS fala com o ViaCEP.
- O frontend Angular é o único cliente. Ele não guarda dados próprios: o `sessionStorage` guarda apenas quem está logado (`tipo`, `id`, `nome` e, para o recrutador, `idEmpresa`), na chave `usuariologado`.
- Curtida e match existem só no MS Curtidas e no banco. Não há rota nem tela que liste matches.

## Stack

- **Backend:** Micronaut Platform `5.2.2` (plugin Gradle `io.micronaut.application` `5.0.2`, servidor Netty), Groovy `5.0.8` sobre JDK 25, Gradle `9.6` (wrapper em cada MS).
- **JVM do Gradle:** o plugin do Micronaut 5 exige que o **próprio Gradle** rode no JDK 25. Cada MS tem `gradle/gradle-daemon-jvm.properties` com `toolchainVersion=25`, então pelo terminal o Gradle acha o JDK 25 instalado sozinho. No IntelliJ, a *Gradle JVM* de cada janela precisa apontar para um JDK 25.
- **Dependências de cada MS:** `micronaut-serde-jackson` (JSON), `micronaut-jdbc-hikari` (`DataSource`), `org.postgresql:postgresql:42.7.7`, `groovy`, `logback-classic`, `snakeyaml`; em teste, `micronaut-http-client` e `micronaut-test-spock` (pelo `testRuntime 'spock2'`).
- **Mensageria e e-mail:** `io.micronaut.kafka:micronaut-kafka` 6.2.0 (`kafka-clients` 4.3.1) no MS Vagas e no MS E-mails; `io.micronaut.email:micronaut-email-javamail` 3.2.0 com `org.eclipse.angus:angus-mail` 2.0.5 (runtime) no MS E-mails. Versões pelo BOM do Micronaut, sem número no `build.gradle`. No `docker-compose.yml`: `apache/kafka:4.2.0` e `axllent/mailpit:v1.28.0`.
- **Banco:** PostgreSQL via JDBC puro sobre o `DataSource` injetado, sem ORM, sem Micronaut Data e sem ferramenta de migração.
- **Microsserviços Spring:** Spring Boot 4.1.3 (plugin `org.springframework.boot` e o BOM do Boot), que fixa Groovy 5.0.8, Spring Framework 7, Hibernate 7.4, Jackson 3 e Tomcat 11 embutido (`jakarta.*`); `spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa` (Spring Data JPA com Hibernate e o pool Hikari), o mesmo driver PostgreSQL 42.7.7; `RestClient` do Spring para um MS chamar o outro. Nos testes, `spring-test` (MockMvc e `MockRestServiceServer`) e `groovy-json`, sem `spock-spring`. O Groovy compila com `parameters = true`.
- **Testes:** Spock 2.4 (`groovy-5.0`) com `@MicronautTest`, em JUnit Platform.
- **Frontend Angular:** Angular 21.2 (standalone, zoneless, signals, Reactive Forms, Router com `withComponentInputBinding()` e `HttpClient`), TypeScript ~5.9, RxJS 7.8 e Chart.js 4.6 pelo npm, registrado só com os módulos usados. Testes com Vitest 4 e jsdom pelo `ng test`. Prettier 3 (aspas simples, largura 100) só como dependência de desenvolvimento. Exige Node 22 (o Angular 22 não atende o Node da máquina) e npm 11: o npm 9.2.0 da distro não instala o Angular 21.

## Estrutura

```
database/Linketinder.sql                  schema + carga inicial + consultas de exemplo
database/LinketinderCompetencias.sql      banco isolado do MS Competências Spring + carga inicial
microsservicos/
  docker-compose.yml   aplicação inteira: Postgres (host 5433), Kafka (9092), Mailpit (SMTP 1025, web 8025) e os cinco MS
                       (8081 a 8085), tudo preso a 127.0.0.1; lê a senha do banco de microsservicos/.env
  iniciar.sh           sobe os cinco MS Micronaut juntos (lê a senha do banco de microsservicos/.env ou pergunta)
  Jenkinsfile          pipeline dos testes unitários (ver Como testar)
  docs-api/            openapi.yaml (contrato OpenAPI 3 dos MS 8081 a 8084) e index.html (Swagger UI por CDN)
  ms-usuarios/ (8081)  ms-competencias/ (8082)  ms-vagas/ (8083)  ms-curtidas/ (8084)  ms-emails/ (8085)
    cada um com:
      build.gradle, settings.gradle, gradle.properties (micronautVersion), gradlew*, .gitignore
      Dockerfile (build com JDK 25, imagem final só com JRE 25) e .dockerignore
      gradle/wrapper/*, gradle/gradle-daemon-jvm.properties
      src/main/groovy/org/linketinder/<ms>/
        Aplicacao            ponto de entrada; confere a senha do banco antes de subir
        VerificadorDeAmbiente, ConfiguracaoInvalidaException
        http/        controllers, Json (conversão), CorpoJson, ProcessadorDeErros, Tratador*,
                     RespostaDeErro, RegistroDeRequisicoes (filtro de log), RegistroDoServidor
                     (interface) + RegistroDoServidorEmLog, CabecalhoVaryOrigin
        service/     regras, validadores e exceções de regra
        repositorio/ interfaces de persistência (e Transacao, onde há transação)
        dao/         implementações JDBC
        banco/       ConexaoBanco, TransacaoJdbc e TradutorDeErroDeBanco (onde são usados)
        model/
        mensageria/  só no MS Vagas e no MS E-mails: PublicadorDeVagas (interface), PublicadorDeVagasKafka e
                     ClienteKafkaDeVagas (@KafkaClient) no MS Vagas; ConsumidorDeVagasCriadas (@KafkaListener) no MS E-mails
        email/       só no MS E-mails: EnviadorDeEmails (interface) e EnviadorDeEmailsSmtp (micronaut-email)
      src/main/resources/application.yml, logback.xml
      src/test/groovy/org/linketinder/<ms>/   specs Spock; DadosFicticios concentra os dados de teste
      src/test/resources/application-test.yml datasource desligado, servidor em localhost e porta aleatória
                                              (e kafka.enabled: false no MS Vagas e no MS E-mails)
    O MS E-mails tem só o que usa: em http/, ProcessadorDeErros, RespostaDeErro e RegistroDoServidor (sem controllers,
    CORS nem filtro de requisições); em service/, LeitorDeMensagem, ModeloDeEmailDeVaga e NotificacaoService.
microsservicos-spring/                    desafio Spring: duas aplicações Spring Boot independentes (build, wrapper e .gitignore próprios)
  nucleo/ (8086)  competencias/ (8087)
    src/main/groovy/org/linketinder/spring/<ms>/
      Aplicacao.groovy  sobe o Spring Boot (@SpringBootApplication)
      controller/       só HTTP (@RestController); Representacao monta os mapas JSON de resposta
      service/          regras (@Service, @Transactional), validadores, CamposDoCorpo e exceções de regra
      repositorio/      interfaces do Spring Data JPA, com as consultas em @Query
      model/            entidades JPA (@Entity) e modelos sem tabela
      integracao/       interface do outro MS, cliente HTTP (RestClient) e a configuração dele
      http/             TratadorDeErros (@RestControllerAdvice), FiltroDeRegistro, ConfiguracaoCors e RegistroDoServidor
    src/main/resources/application.yml   porta, banco, URL do outro MS, CORS e níveis de log
    src/test/groovy/org/linketinder/spring/<ms>/   specs Spock; ClienteDeTeste (MockMvc) e AplicacaoSpec (contexto sem banco)
    src/test/resources/application-test.yml  sobe o contexto sem abrir conexão com o banco
docs/specs/<feature>/                     spec.md, plano.md e revisao.md de cada feature
skills/                                   skills do fluxo: feature-com-spec e revisao-com-spec
CHANGELOG.md                              mudanças por tarefa, no formato Keep a Changelog
PROMPTS.md                                prompts usados para conduzir o agente em cada feature
frontend-angular/
  angular.json       porta 5173; configurações development, production e spring
  package.json       scripts start, start:spring, build e test
  public/icones/     curtir.png e passar.png
  src/
    index.html, main.ts, styles.css (estilo global, portado do antigo frontend/style.css)
    environments/    environment.ts (MS Micronaut 8081 a 8084) e environment.spring.ts (Núcleo 8086, Competências 8087);
                     os dois com o urlViaCep (https://viacep.com.br/ws)
    testes/          dados-ficticios.ts, só para os testes
    app/
      app.ts, app.config.ts, app.routes.ts (rotas com guards; perfil-empresa carregado sob demanda)
      modelos/       tipos do domínio, das sessões e dos corpos da API (CandidatoAnonimo para empresa e recrutador);
                     endereco.ts com RespostaViaCep, EnderecoDoCep e ResultadoDeCep
      api/           ClienteApi (único que usa HttpClient; URL de cada MS, ErroApi e getExterno), um service por MS,
                     CepApi (ViaCEP) e conversoes.ts
      sessao/        SessaoService (sessionStorage), guards.ts e paginas-iniciais.ts
      regras/        afinidade, competências escolhidas, contagem do gráfico e cep (digitosDoCep)
      formularios/   validadores (todas as regex FORMATO_*), mensagens de erro, leitura com os campos aparados,
                     campoDeTexto, grupoDeEndereco, grupoDeContato (telefone e LinkedIn, só na tela)
                     e BuscaDeEnderecoPorCep (service com escopo de componente)
      compartilhado/ cabecalho, mensagem, erro-de-campo, card, fila-de-cards, grafico-competencias e campos-de-endereco
      telas/         home, login, cadastro-candidato, cadastro-empresa, competencias, perfil-candidato,
                     fila-de-vagas, cadastro-vaga, perfil-empresa, vagas-recrutador, candidatos-da-vaga, recrutadores
```

Fluxo das camadas em cada MS: `http` (controller) → `service` → `repositorio` (interface) ← `dao` → `banco`. Com o Kafka: no MS Vagas, `service` → `mensageria` (interface `PublicadorDeVagas`) → Kafka; no MS E-mails, Kafka → `mensageria` (consumidor) → `service` → `repositorio` e `email` (interface `EnviadorDeEmails`). Nos MS Spring: `controller` → `service` → `repositorio` (Spring Data JPA, sem `dao`) e `service` → `integracao` → outro MS.

## Domínio

| Entidade | Tabela | Campos principais | Relacionamentos |
|---|---|---|---|
| **Candidato** | `candidatos` | nome, sobrenome, data de nascimento, e-mail (único), CPF (único), país, CEP, descrição, senha, formação | N:N com Competência (`candidato_competencia`) |
| **Empresa** | `empresas` | nome, e-mail (único), CNPJ (único), país, CEP, descrição, senha | 1:N com Vaga |
| **Vaga** | `vagas` | nome, descrição, estado (UF, 2 letras), cidade, `id_empresa` | pertence a uma Empresa; N:N com Competência (`vaga_competencia`) |
| **Competência** | `competencias` | nome (único) | ligada a candidatos e vagas |
| **Recrutador** | `recrutadores` | nome, área (lista fixa), descrição, e-mail (único), CPF (único), data de nascimento, senha, `id_empresa` | pertence a uma Empresa (1:N); N:N com Vaga (`recrutador_vaga`) |
| **Curtida** | `curtida_candidato_vaga`, `curtida_empresa_candidato`, `curtida_recrutador_candidato` | ver abaixo | modelo `Curtida` só no MS Curtidas, que representa o pedido recebido |
| **Match** | `matches` | `id_candidato`, `id_empresa`, `id_vaga` (trio único) e `id_recrutador` (anulável) | liga um Candidato a uma Vaga e à Empresa dona dela; `id_recrutador` aponta para o recrutador que fechou o match, ou é nulo quando foi a empresa |

Detalhes que costumam confundir:

- Empresa e Vaga são entidades diferentes: quem publica é a empresa, quem é curtida pelo candidato é a **vaga**.
- Cada MS tem os próprios modelos, só com o que usa. O `Candidato` existe no MS Usuários e no MS Competências; a `Vaga`, no MS Vagas e no MS Usuários (para as vagas atribuídas ao recrutador). Não há modelo compartilhado.
- Em `Candidato` e `Vaga` as competências são `List<String>` com os **nomes**. A resolução para `competencias` ignora maiúsculas: `java` reaproveita a `Java` já cadastrada (a mais antiga, se houver duas), e a que não existe é criada.
- No frontend o tipo `Vaga` recebe `empresa: {id, nome}`, como o MS Vagas devolve, e só o cadastro (`NovaVaga`) envia `idEmpresa`.
- No desafio Spring, `competencias`, `candidato_competencia` (com `nivel`) e `vaga_competencia` existem também no banco `linketinder_competencias`, com nome de competência único sem diferenciar maiúsculas e as ligações sem FK para candidato e vaga. São dados separados das tabelas homônimas do `linketinder`: o que um modo grava o outro não vê.

## Regras de negócio centrais

### Contrato HTTP comum aos quatro MS com API REST

O MS E-mails não tem rotas de negócio: qualquer caminho responde `404` no mesmo formato `{"erro": "Rota não encontrada"}`, e ele não tem CORS nem log de requisições.


- Corpo de requisição e de resposta em JSON UTF-8. Todo erro tem o formato `{"erro": "<mensagem>"}`, em português.
- Corpo vazio, JSON inválido ou que não é objeto → `400`; rota desconhecida → `404`; método não aceito em rota conhecida → `405` com `Allow`; falha de banco → `500` com `Erro ao acessar o banco de dados`, sem detalhe técnico.
- Exceções de regra viram status pelos `Tratador*` de `http/`: `RegraDeNegocioException` → `400`, `RecursoNaoEncontradoException` → `404`, `CadastroRepetidoException` → `409`, `SQLException` → `500` e, no MS Usuários, `CredenciaisInvalidasException` → `401`. O `ProcessadorDeErros` substitui o processador de erros do Micronaut para os erros do próprio framework saírem no mesmo formato.
- **CORS:** cada MS libera **uma** origem, `http://localhost:5173` por padrão ou o valor de `LINKETINDER_FRONTEND_ORIGEM`. O preflight `OPTIONS` é respondido; os métodos anunciados são os que o MS usa (o MS Curtidas anuncia só `POST`); toda resposta leva `Vary: Origin`. Requisição com `Origin` de outra origem recebe `403`. Chamada por `curl` sem `Origin` não passa por CORS.
- **Log:** só método, modelo da rota (ou `(rota desconhecida)`) e status. Nunca corpo, parâmetro, senha, e-mail, CPF, CNPJ, data de nascimento nem o caminho digitado.

### Cadastro e atualização de candidato e empresa (MS Usuários)

- **Validação:** campos obrigatórios, tamanhos das colunas, senha de 6 a 50 caracteres usada exatamente como enviada, data `AAAA-MM-DD` existente e não futura, formato de e-mail, CPF (11 dígitos), CNPJ (14) e CEP (8), só os dígitos ou na pontuação padrão, sem conferir dígito verificador (`ValidadorDeCadastro`). Os espaços das pontas saem de todos os campos, menos da senha. O `400` cita o campo e **nunca repete o valor**.
- **Cadastro repetido** (e-mail ou CPF de candidato, e-mail ou CNPJ de empresa) responde `409` com a mensagem genérica `Já existe um cadastro com esses dados`, sem dizer qual campo coincidiu. O banco garante a unicidade e o `TradutorDeErroDeBanco` converte o SQLState `23505`.
- **Atualização (`PUT`):** recebe os mesmos campos e regras do cadastro, inclusive a senha, e substitui os dados. A unicidade ignora o próprio registro. O `PUT /candidatos/{id}` não mexe nas competências.
- **Exclusão:** a do candidato apaga antes as competências dele, as curtidas nos três sentidos e os matches, numa transação; a da empresa é recusada com `400` se ela tiver vagas ou recrutadores.
- O cadastro do candidato tem **dois passos**: `POST /candidatos` no MS Usuários grava os dados pessoais; depois `POST /competencias` no MS Competências grava as competências. Quem leva ao segundo passo é o site, que vai do cadastro direto para a tela de competências. Candidato sem competência continua no banco.
- Depois do cadastro, o frontend já abre a sessão com os dados devolvidos e segue para o próximo passo: candidato vai para as competências, empresa vai para o cadastro de vaga.

### Competências (MS Competências)

- `GET /competencias` lista o catálogo (`id` e `nome`), usado na tela em que o candidato marca as dele.
- `POST /competencias` recebe `idCandidato` e `competencias` e **soma** as novas às que o candidato já tem: nomes sem espaços das pontas, vazios descartados, repetidos (ignorando caixa) contam uma vez, nome com mais de 50 caracteres é `400`, lista vazia depois da limpeza é `400`, candidato inexistente é `404`. A gravação é tudo ou nada. Sucesso é `201` com o cadastro do candidato, sem a senha (pendência conhecida).
- **Catálogo:** `POST /competencias/catalogo` cadastra uma competência avulsa (`{nome}`, até 50 caracteres) e responde `201` com `Location: /competencias/{id}`; `PUT /competencias/{id}` renomeia; nome já existente, ignorando caixa, é `409` com `Essa competência já está cadastrada`. `DELETE /competencias/{id}` é recusado com `400` se a competência estiver ligada a candidato ou vaga. Não existe `GET /competencias/{id}`.
- O frontend ainda troca o nome digitado pelo já cadastrado (`usarNomeJaCadastrado`), mas o MS já reaproveita em qualquer caixa.

### Vagas (MS Vagas)

- Obrigatórios: `nome`, `estado`, `cidade` e uma empresa existente (empresa inexistente é `400`). Vaga não tem as regras mais rígidas do cadastro: valor maior que a coluna (por exemplo, `estado` com mais de 2 letras) chega ao banco e responde `500`, como na API antiga — decisão do autor (revisão `AP-05`).
- A resposta traz `empresa: {id, nome}` (pendência conhecida). `GET /vagas?idEmpresa={id}` filtra pelas vagas de uma empresa.
- O `PUT` substitui os dados e as competências da vaga pelas enviadas e **não muda a empresa dona** (o `idEmpresa` enviado é ignorado).
- A exclusão apaga antes as competências, as curtidas nos três sentidos, os matches e os vínculos `recrutador_vaga` da vaga, numa transação.
- Depois de gravar uma vaga nova, o `POST /vagas` a publica no Kafka (ver [Notificação de vagas](#notificação-de-vagas-por-e-mail-ms-vagas-e-ms-e-mails-com-kafka)). `PUT` e `DELETE` não publicam.

### Curtida (MS Curtidas)

- **Candidato → Vaga:** grava `(id_candidato, id_vaga)` em `curtida_candidato_vaga`.
- **Empresa → Candidato, para uma vaga específica dela:** grava `(id_empresa, id_candidato, id_vaga)` em `curtida_empresa_candidato`. O `CurtidaService` compara o `idEmpresa` enviado com a empresa dona da vaga (diferente → `400`), e o banco garante com a FK composta `(id_empresa, id_vaga) → vagas(id_empresa, id)`.
- **Recrutador → Candidato, para uma vaga atribuída a ele:** grava `(id_recrutador, id_candidato, id_vaga)` em `curtida_recrutador_candidato` e vale como interesse **da empresa naquela vaga**. Vaga de outra empresa ou não atribuída a ele é `400`; o banco garante com a FK composta `(id_recrutador, id_vaga) → recrutador_vaga(id_recrutador, id_vaga)`.
- `POST /curtidas` atende os três sentidos conforme o campo `tipo` (`candidato`, `empresa` ou `recrutador`) e responde `201` com `{"match": true|false}`. Candidato, vaga ou recrutador inexistente é `404`; `tipo` fora dos três valores é `400`; `GET /curtidas` é `405` com `Allow: POST`.
- Curtidas são únicas: o `INSERT ... ON CONFLICT DO NOTHING` não insere a repetida, e a resposta é `201` com `match: false`, sem avisar que já havia sido curtido. Não existe "descurtir".

### Match

- O match acontece quando, **para a mesma vaga**, o candidato curtiu a vaga **e** o outro lado curtiu esse candidato — a empresa dona da vaga **ou** um recrutador com aquela vaga atribuída. A ordem das curtidas não importa.
- Após cada curtida, o `CurtidaService` chama `MatchRepositorio.criarMatchSePossivel`: um `INSERT ... SELECT` em `matches` que só insere se as duas curtidas existirem e a vaga for da empresa. Devolve `true` apenas quando o match foi criado naquele momento.
- `matches.id_recrutador` guarda quem fechou a reciprocidade: o recrutador da curtida de recrutador **mais antiga** daquele candidato naquela vaga, ou nulo quando só a empresa curtiu. Como o `UNIQUE (id_candidato, id_empresa, id_vaga)` não mudou, só o primeiro fecha.
- O match é do trio candidato–empresa–vaga: o mesmo candidato pode ter vários matches com a mesma empresa, um por vaga.
- Quem acabou de curtir fica sabendo do match na hora (`match: true`), e o frontend mostra isso acima da fila de cards. Não há rota nem tela que liste os matches existentes.

### Recrutador (MS Usuários)

- O recrutador é colaborador de **uma** empresa (`id_empresa` obrigatório), tem login próprio e não é candidato nem empresa. Quem cadastra, lista, atualiza e exclui é só a empresa: não há autocadastro, e o recrutador não cria, não edita e não exclui vagas.
- A **área** vem da lista fixa do enum `model/AreaDeRecrutamento` (`TI`, `RH`, `Marketing`, `Segurança da Informação`, `Vendas`, `Financeiro`, `Outros`). Ela é informativa e serve para a empresa ver a contagem de recrutadores por área, calculada no frontend a partir de `GET /recrutadores?idEmpresa={id}`.
- A validação fica em `service/ValidadorDeRecrutador`: obrigatórios, tamanhos das colunas, e-mail com formato, CPF de 11 dígitos (só dígitos ou `000.000.000-00`, sem conferir dígito verificador), data `AAAA-MM-DD` existente e não futura, senha de 6 a 50 usada exatamente como enviada. A mensagem cita o campo e **nunca repete o valor**.
- **E-mail e CPF são únicos só dentro de `recrutadores`** — podem existir em `candidatos` ou `empresas`, porque o login recebe o `tipo`. Repetido é `400` com a mensagem genérica `Já existe um recrutador com esses dados` (não `409`, para manter o contrato antigo).
- **Atualização:** `PUT /recrutadores/{id}` substitui os dados, inclusive a senha, e não muda a empresa. Não há tela no site para isso.
- **Escopo de atuação:** a empresa atribui explicitamente as vagas de cada recrutador em `recrutador_vaga`, e ele só vê e só curte nessas. Atribuir vaga de outra empresa é `400`; atribuição repetida não é erro e não grava nada. Desatribuir apaga as curtidas daquele recrutador **naquela vaga** e zera o `id_recrutador` dos matches daquele vínculo; os matches continuam valendo, porque são da empresa.
- **Exclusão:** apaga os vínculos e as curtidas dele e zera o `id_recrutador` dos matches que ele fechou.
- **Rotas:** `POST /recrutadores`, `GET /recrutadores?idEmpresa={id}`, `PUT`/`DELETE /recrutadores/{id}`, `GET`/`POST /recrutadores/{id}/vagas` e `DELETE /recrutadores/{id}/vagas/{idVaga}`. Os `DELETE` respondem `204` sem corpo.
- Senha, CPF e data de nascimento do recrutador **nunca saem do banco**: as consultas de leitura nem leem essas colunas — ver [Princípio do Anonimato](#princípio-do-anonimato-restrição-obrigatória).

### Login e sessão (MS Usuários e frontend)

- `POST /login` recebe `tipo` (`candidato`, `empresa` ou `recrutador`), `email` e `senha`. O `LoginService` busca pelo e-mail (`buscarParaLogin`, a única consulta que lê a coluna `senha`) e compara a senha **exatamente como enviada**, em texto puro.
- Credenciais corretas respondem `200` com `{tipo, id, nome}` — e, para o recrutador, também `idEmpresa`. Nada mais. E-mail ou senha errados respondem `401` com a mensagem genérica `E-mail ou senha inválidos`; `tipo` fora dos três valores é `400`.
- **Não há sessão no servidor:** nem token, nem cookie. Os MS não sabem quem está chamando e nenhuma rota exige login. Quem está logado é só o que o frontend guarda no `sessionStorage` (`SessaoService`) e reenvia como `idCandidato`/`idEmpresa`/`idRecrutador`; qualquer cliente pode enviar outro `id`.
- No frontend, esse papel é dos guards de `sessao/guards.ts` em cada rota (`perfilExigido(...)`, `somenteDeslogado` e `tipoDeLoginValido`), que mandam quem está logado com outro perfil para a página inicial dele, quem não está logado para o login do perfil da rota e um `:tipo` de login inválido para a home. Também é conveniência de navegação, não segurança.

### Notificação de vagas por e-mail (MS Vagas e MS E-mails, com Kafka)

Desafio Kafka, sem spec; o uso está no `README.md` ("Microsserviço de e-mails com Kafka").

- **Publicação:** depois da transação do cadastro, o `VagaService` chama o `PublicadorDeVagas` com a vaga relida do banco. O `PublicadorDeVagasKafka` publica no tópico `vagas-criadas`, com chave igual ao `id` e um JSON com **só** `id`, `nome`, `descricao`, `competencias` (nomes do catálogo), `estado`, `cidade` e `dataHoraCriacao` (ISO-8601 com fuso, gerada pelo MS Vagas na publicação, porque a tabela `vagas` não tem essa coluna). Nada da empresa nem do recrutador.
- **Kafka fora do ar não quebra o cadastro:** o producer desiste em até 3 segundos (`max.block.ms`, `request.timeout.ms` e `delivery.timeout.ms` no `application.yml`), o `POST /vagas` responde `201` como sempre e o log registra `Falha ao publicar a vaga <id> no Kafka (<tipo da exceção>)`. Aquela notificação se perde, sem nova tentativa.
- **Consumo:** o `ConsumidorDeVagasCriadas` (`@KafkaListener`, grupo `ms-emails`, `offsetReset = EARLIEST`) recebe o valor como texto. O `LeitorDeMensagem` exige `id` inteiro e `nome`; mensagem vazia, JSON inválido, que não é objeto ou sem esses campos é descartada, e o log registra só o motivo fixo, nunca o conteúdo. `dataHoraCriacao` ausente ou fora do formato vira `Não informado`.
- **Destinatários:** todos os candidatos (`CandidatoDAO`: `SELECT email FROM candidatos ORDER BY id`, só essa coluna). Um e-mail por candidato, com um único destinatário e sem cópia. Candidato cadastrado depois da vaga não recebe o e-mail dela.
- **E-mail** (`ModeloDeEmailDeVaga`): assunto `Nova vaga no Linketinder: <nome>`; corpo em texto puro com saudação genérica (`Olá!`, sem o nome do candidato), texto padrão, nome, descrição, competências, `cidade/estado` e data e hora (`dd/MM/yyyy HH:mm`, no fuso em que o MS Vagas gerou), com `Não informado` no campo vazio. Sem índice de afinidade e sem nada da empresa.
- **Falhas:** envio que falha para um candidato não impede os seguintes; ao fim, o log registra `Vaga <id> notificada: N e-mails enviados, M falhas`. Falha ao ler os candidatos não envia nada e registra só o `id` e o SQLState. Nada é reprocessado: o offset avança mesmo com falha, e mensagem entregue duas vezes pode gerar e-mails repetidos.
- **MS E-mails fora do ar:** as mensagens ficam no tópico e são consumidas quando ele volta.
- **SMTP:** `EnviadorDeEmailsSmtp` envia pelo `EmailSender` do `micronaut-email-javamail`, do remetente `linketinder.email.remetente`. O padrão aponta para o Mailpit local, que captura os e-mails sem entregá-los; o SMTP tem tempo limite de 5 segundos.

### Microsserviços Spring (desafio Spring)

Desafio separado do Micronaut, sem spec; o contrato está no `README.md` ("Backend em microsserviços com Spring"). Decisões do autor: só a empresa cria vagas (o "recrutador" do caso de uso é a pessoa que opera a conta da empresa); o Núcleo tem tudo que o site usa; o formulário do candidato mantém CEP e formação; o Núcleo usa o banco `linketinder` e o Competências um banco próprio.

- **Contrato dos MS Micronaut:** o Núcleo responde as rotas de Usuários, Vagas e Curtidas, e o Competências as de Competências, com os mesmos validadores, mensagens e códigos de status.
- **Pendência de contrato:** o desafio foi escrito sobre outra versão do MS Competências, com nível da competência do candidato e as rotas `POST`/`GET /candidatos/{id}/competencias` e `POST /competencias` cadastrando no catálogo. O MS Competências Micronaut deste repositório usa `POST /competencias` com `idCandidato` e `POST /competencias/catalogo`, sem nível, e é esse contrato que o `CompetenciasApi` do Angular chama. No modo `spring`, as telas de competências ainda não funcionam até as rotas serem alinhadas — pergunte ao autor qual lado ajustar.
- **Competências em outro banco:** as competências da vaga e do candidato ficam no `linketinder_competencias`. O Núcleo grava a vaga e, na mesma transação, chama `PUT /vagas/{id}/competencias` no Competências; se ele recusar (`400`, repassado com a mensagem dele) ou estiver fora do ar (`503`), a vaga não é gravada. As listagens de vagas e de candidatos pedem as competências em lote (`GET /vagas/competencias?ids=` e `GET /candidatos/competencias?ids=`), e excluir vaga ou candidato apaga as competências dele no Competências.
- **Candidato existente:** `POST` e `GET /candidatos/{id}/competencias` no Competências perguntam ao Núcleo por `HEAD /candidatos/{id}` (`200` ou `404`); Núcleo fora do ar é `503`.
- **Tabelas antigas:** ao excluir candidato ou vaga, o Núcleo também apaga as linhas de `candidato_competencia` e `vaga_competencia` do `linketinder` gravadas pelos MS Micronaut, porque as FKs impediriam a exclusão.
- **Erros:** os mesmos dos MS Micronaut, mais `503` com `{"erro": ...}` quando o outro MS não responde.

### Endereço pelo CEP (frontend Angular, ViaCEP)

Feature `endereco-por-cep`, sem spec commitada. Vale só nos cadastros de candidato e de empresa do `frontend-angular/`, nos modos Micronaut e `spring`.

- Abaixo do CEP, os cadastros mostram Endereço, Número, Bairro, Cidade e Estado. Esses campos ficam num `FormGroup` separado do formulário enviado: **não vão ao MS Usuários, ao `sessionStorage` nem ao banco**. O corpo do `POST /candidatos` e do `POST /empresas` não mudou.
- Quando o CEP passa a ter formato válido (o mesmo `FORMATO_CEP` do validador), o `BuscaDeEnderecoPorCep` consulta o ViaCEP pelo `CepApi`, só com os 8 dígitos. Formato inválido não consulta. CEP igual ao anterior (com ou sem hífen) não repete a consulta, e um CEP novo cancela a consulta em andamento (`switchMap`).
- **Encontrado:** preenche Endereço (`logradouro`), Bairro, Cidade (`localidade`) e Estado (`uf`), substituindo o que havia; mantém o Número; põe `Brasil` no País só se ele estiver vazio. Os campos continuam editáveis e nenhum é obrigatório.
- **Não encontrado** (`"erro": true` ou `"erro": "true"`, que é o que a API devolve hoje): `CEP não encontrado. Confira o número digitado.`, os quatro campos limpos e o envio bloqueado.
- **ViaCEP fora do ar** (rede, status diferente de `200`, corpo que não é objeto ou mais de 5 s): `Não foi possível consultar o CEP agora. Preencha o endereço manualmente.` e o envio liberado.
- Durante a busca, a tela mostra `Buscando endereço...` e o botão de envio fica desabilitado.
- O CEP `69921-000` do enunciado do desafio não existe no ViaCEP (conferido em 2026-12-15); por decisão do autor ele bloqueia o envio como qualquer CEP inexistente. O `75390-596` serve de exemplo nos dois cadastros.

### Validação dos formulários (frontend Angular, regex)

Spec `validacao-com-regex`. Vale em todos os formulários do `frontend-angular/`: cadastros de candidato e empresa, vaga, recrutador, login e competências. Os MS **não** repetem essas regras: um cliente que chama a API direto continua sujeito só às validações do backend descritas acima.

- **Um lugar só:** toda regex é uma constante `FORMATO_*` em `formularios/validadores.ts`, com um validador por formato, e cada chave de erro tem a mensagem em `mensagens-de-erro.ts`. Nenhuma tela declara regex própria. O texto é aparado antes do teste (menos a senha), campo vazio só tem o erro de obrigatório, e a mensagem cita o campo e o formato e **nunca repete o valor digitado**.
- **Formatos:**

  | Validador | Onde | Aceita |
  |---|---|---|
  | `formatoNomeDePessoa` | nome e sobrenome do candidato, nome do recrutador | letras (inclusive acentuadas) em palavras separadas por **um** espaço, hífen ou apóstrofo: `Ana-Clara`, `D'Ávila` |
  | `formatoNomeDeEmpresa` | nome da empresa | letras, dígitos, espaço e `& . , -`, começando por letra ou dígito: `Silva & Filhos Ltda.`, `3M` |
  | `formatoEmail` | todos os e-mails, inclusive o login | `nome@dominio.tld`, com parte local de letras, dígitos e `. _ % + -` e domínio de topo com 2 ou mais letras |
  | `formatoCpf`, `formatoCnpj`, `formatoCep` | cadastros | iguais ao backend: só os dígitos ou na pontuação padrão, sem dígito verificador |
  | `formatoLugar` | país do candidato e da empresa, cidade da vaga | as palavras do nome de pessoa, com ponto de abreviação: `Santa Bárbara d'Oeste`, `Sta. Rita` |
  | `formatoUf` | estado da vaga | uma das 27 siglas, em qualquer caixa; vai ao MS como digitada |
  | `formatoTelefone` | telefone do candidato | DDD de 1 a 9 e celular (`9` + 8 dígitos) ou fixo (8 dígitos de 2 a 5), sem `+55`: `(11) 91234-5678`, `11912345678`, `(11) 3456-7890` |
  | `formatoLinkedin` | LinkedIn do candidato | `linkedin.com/in/<3 a 100 letras, dígitos ou hífens>`, com `https://`, `www.` e barra final opcionais; sem parâmetros |
  | `competenciasValidas` | competências digitadas (tela de competências e cadastro de vaga) | cada item da lista por vírgula com até 50 caracteres, só letras, dígitos, espaço e `+ # . / -` e ao menos uma letra ou dígito: `C++`, `UI/UX`, `.NET` |

- **Sem formato:** descrição, formação, nome da vaga e senha têm só obrigatório e tamanho; a data mantém a regex `AAAA-MM-DD` e a conferência de data existente e não futura.
- **Telefone e LinkedIn:** opcionais, no `grupoDeContato()`, um `FormGroup` separado do formulário enviado, como o endereço do CEP. Não vão ao MS Usuários, ao `sessionStorage` nem ao banco; se algum estiver preenchido e inválido, o envio é bloqueado.
- **Tags:** as "tags pré-padronizadas" do desafio são as competências: as do candidato na tela de competências (o campo das digitadas não é obrigatório, as marcadas no catálogo não passam pela regex) e as da empresa nas competências de cada vaga.
- O login usa a mesma regex de e-mail dos cadastros: uma conta antiga com e-mail fora do formato (criada pela API) não entra pelo site. Os e-mails da carga inicial passam (conferido em 2026-12-15).

### Outras regras

- Índice de afinidade (só no frontend, `calcularAfinidade` em `regras/afinidade.ts`): competências em comum ÷ total de competências da vaga, em porcentagem arredondada, ignorando maiúsculas/minúsculas e espaços das pontas; vaga sem competências dá 0%.
- As filas de cards vêm em ordem decrescente de afinidade, com empate desfeito por sorteio (`ordenarPorAfinidade` embaralha antes de ordenar). Na fila de candidatos de uma vaga, quem tem 0% de afinidade não aparece; na fila de vagas do candidato, todas as vagas aparecem.
- O MS E-mails, o Kafka e o Mailpit não afetam o site: com qualquer um deles fora do ar, o site funciona igual e só os e-mails deixam de sair.
- Com um MS fora do ar, só as telas que dependem dele mostram "Não foi possível conectar ao serviço de ..." (no modo `spring`, "ao serviço núcleo" ou "ao serviço de competências").

## Princípio do Anonimato (restrição obrigatória)

**Esta regra vale para qualquer feature, em qualquer camada (microsserviços, frontend, banco, logs, testes, mensagens de erro). Nenhuma mudança pode expor dados fora do que está na tabela abaixo.**

| Quem vê | Antes do match | Depois do match |
|---|---|---|
| **Empresa → candidato** | Somente ID, formação, descrição e competências | Perfil completo do candidato, **exceto a senha** |
| **Candidato → vaga/empresa** | Somente os dados da vaga: ID, nome da vaga, descrição, cidade/estado, competências e índice de afinidade. **Nada da empresa, nem o nome** | Perfil completo da empresa dona da vaga, **exceto a senha** |
| **Candidato → recrutador** | Nada. O candidato não sabe que recrutadores existem, quantos são, nem qual deles o analisou ou o curtiu | Nada. A revelação pós-match é da empresa, não da pessoa que operou a conta |
| **Empresa → seus recrutadores** | A qualquer momento: `id`, nome, área, descrição, e-mail e as vagas atribuídas. **Nunca** CPF, data de nascimento ou senha | Igual: o match não muda o que a empresa vê dos próprios recrutadores |
| **Empresa → recrutadores de outra empresa** | Nada, em nenhum momento | Nada |
| **Recrutador → candidato** | O mesmo que a empresa: ID, formação, descrição, competências e o índice de afinidade com a vaga | O mesmo que a empresa. Não existe tela nem rota pós-match, então na prática o recrutador não vê perfil revelado em lugar nenhum |
| **Recrutador → própria empresa** | Nome da empresa dele (própria parte se identificando, como o `nome` no login) | Igual |
| **Recrutador → vaga atribuída** | Todos os dados da vaga, inclusive a empresa: a vaga é da empresa dele | Igual |
| **Recrutador → outros recrutadores** | Nada: nenhuma rota ou tela do recrutador lista colegas | Nada |

Regras derivadas:

1. Antes do match são proibidos para a empresa: nome, sobrenome, e-mail, CPF, data de nascimento, país e CEP do candidato. Para o candidato: nome, e-mail, CNPJ, país, CEP e descrição da empresa. Para o recrutador valem os mesmos campos proibidos à empresa.
2. A revelação pós-match vale apenas entre as duas partes daquele match, não para terceiros.
3. **A senha nunca é exibida nem devolvida**, em nenhum momento, por nenhuma camada (nem em JSON, nem em log, nem em mensagem de erro). Ela só é lida do banco no login. **CPF e data de nascimento do recrutador também nunca saem do banco**: não aparecem em `Json.deRecrutador`, em tela, em log nem em mensagem de erro.
4. Curtir não revela nada: uma parte não fica sabendo quem a curtiu até existir o match. A resposta de `POST /curtidas` traz só `match`.
5. Ao exibir candidatos para uma empresa ou para um recrutador, a tela mostra só `Candidato {id}`, formação, descrição e competências. Ao exibir vagas para um candidato não inclua a empresa. Ao exibir recrutadores para a empresa, nunca inclua CPF, data de nascimento ou senha.
6. Se uma feature parecer exigir a exposição de um dado fora da tabela (ou se não estiver claro de qual lado é a tela), **pergunte antes de implementar**.
7. O recrutador é interno à empresa: nenhuma saída, em nenhum momento, revela ao candidato que recrutadores existem ou qual deles o analisou. Curtida de recrutador vale como interesse da empresa, e é a empresa que aparece no match.
8. O e-mail de vaga nova é uma saída para o candidato antes do match: traz só nome, descrição, competências e cidade/estado da vaga e a data e hora da publicação, nunca a empresa, o recrutador ou o endereço de outro candidato. A mensagem do tópico `vagas-criadas` também não leva nada da empresa, e os logs do MS Vagas e do MS E-mails só registram o `id` da vaga, contagens e tipos de falha.
9. O CEP digitado nos cadastros do Angular vai ao ViaCEP, serviço externo, sozinho: só os 8 dígitos, por HTTPS, sem nome, e-mail, documento ou outro campo. O endereço devolvido só aparece no formulário de quem está se cadastrando e não é enviado a nenhum MS nem guardado.
10. Telefone e LinkedIn do candidato só existem no formulário de cadastro dele: não são enviados a nenhum MS, não ficam no `sessionStorage` e não aparecem para empresa ou recrutador, antes ou depois do match.

### Pendências conhecidas (código ainda fora da regra)

Replicadas da API antiga na feature `backend-micronaut`, por decisão do autor, para preservar o contrato. Não amplie nenhuma delas, não as use como exemplo a seguir e pergunte antes de alterá-las:

- **Leituras abertas:** `GET /vagas` (MS Vagas) devolve `empresa: {id, nome}`; `GET /candidatos`, `GET /candidatos/{id}`, `GET /empresas` e `GET /empresas/{id}` (MS Usuários) devolvem o cadastro completo (sem a senha) para qualquer cliente, sem autenticação. O frontend depende dessas rotas: as telas da empresa usam `GET /candidatos` e a do candidato usa `GET /vagas`.
- **`POST /competencias`** (MS Competências): responde com o perfil completo do candidato (nome, sobrenome, CPF, e-mail, data de nascimento, país e CEP, sem a senha) e aceita qualquer `idCandidato`, sem autenticação. Quem souber um `id` acrescenta competências e recebe o cadastro de volta. O frontend ignora essa resposta.
- **Frontend recebe mais do que mostra:** as telas da empresa trazem o cadastro completo de todos os candidatos e só renderizam `Candidato {id}`, formação, descrição e competências; a tela do candidato traz `empresa: {id, nome}` em cada vaga e não exibe a empresa. O dado proibido chega ao navegador e aparece no DevTools. O Angular converte a resposta em `CandidatoAnonimo` e descarta a empresa da vaga logo no service de API, mas a resposta completa continua passando pela rede.
- **Nenhuma rota tem autenticação:** existe `POST /login`, mas nenhuma outra rota confere quem chama. Qualquer cliente pode chamar `GET /candidatos`, `POST /curtidas` ou `POST /competencias` com o `id` que quiser.
- **`PUT` e `DELETE` sem autenticação:** os `PUT` e `DELETE` de candidato, empresa, vaga, competência e recrutador também ficam abertos — ampliação autorizada pelo autor na spec `backend-micronaut`. Quem souber um `id` altera ou exclui o registro. Não expõem dado novo (as respostas são as mesmas dos `GET`), mas o risco de integridade aumentou.
- **Rotas de recrutador sem autenticação:** aceitam qualquer `idEmpresa` e `idRecrutador`. Quem souber o `id` de uma empresa cadastra, altera e remove recrutadores dela e lê nome, área, descrição e e-mail deles. A spec do recrutador (seção 4.3) autorizou e deixou a autenticação para feature própria.
- **Senha em texto puro:** candidato, empresa e recrutador gravam a senha sem hash na coluna `senha`, e o `POST /login` compara em texto puro. Ela nunca é devolvida nem registrada em log, mas está legível no banco e trafega assim no corpo da requisição (HTTP, sem TLS, em desenvolvimento). Corrigir exige alterar as colunas, os cadastros e o login.
- **Microsserviços Spring sem autenticação:** os dois MS Spring repetem as pendências acima (leituras abertas, CRUD, curtidas, recrutadores e senha em texto puro), e as rotas que só o Núcleo deveria chamar no MS Competências (`PUT`/`DELETE /vagas/{id}/competencias`, `DELETE /candidatos/{id}/competencias` e as leituras em lote) aceitam qualquer cliente. Quem souber um `id` troca ou apaga as competências de uma vaga ou de um candidato; o `HEAD /candidatos/{id}` do Núcleo revela só se um `id` existe. O Competências devolve do candidato e da vaga só o `id`, e os loggers do Spring e do Hibernate que escreveriam o caminho digitado ou o detalhe de uma violação de unicidade ficam desligados no `application.yml`.

- **Tópico Kafka sem autenticação:** o Kafka do `docker-compose.yml` aceita qualquer cliente que alcance a porta 9092 (presa a `127.0.0.1`) ou, de dentro da rede do compose, a 29092. Quem chegar lá lê o tópico `vagas-criadas`, que só tem dados da vaga, ou publica nele uma mensagem que o MS E-mails transforma em e-mail para todos os candidatos.

Resolvidas pela remoção do backend antigo: o CLI imprimindo o nome da empresa na lista de vagas antes do match, o `Match.descrever()` incompleto e o `microservico-cadastro` sem login.

## Banco de dados

- **Scripts:** um único arquivo, `database/Linketinder.sql`, na ordem: criação das tabelas base → carga inicial (competências, candidatos, empresas, vagas, vínculos) → consultas de exemplo → tabelas de curtida e match → constraint empresa/vaga → curtidas e matches de exemplo → bloco do recrutador. O DER está em `assets/der.png`.
- **Conexão:** cada MS lê `LINKETINDER_BANCO_URL` (padrão `jdbc:postgresql://localhost:5432/linketinder`), `LINKETINDER_BANCO_USUARIO` (padrão `postgres`) e `LINKETINDER_BANCO_SENHA` (**sem padrão**, obrigatória) no `application.yml`. `Aplicacao.main` confere a senha antes de subir e, sem ela, encerra com uma mensagem que cita só o nome da variável.
- **Como aplicar:** o script não cria o banco e não é idempotente (sem `DROP`/`IF NOT EXISTS`), então rode uma única vez em um banco vazio:

  ```bash
  createdb -U postgres linketinder
  psql -U postgres -d linketinder -f database/Linketinder.sql
  ```

  Sem `psql` no PATH, abra o arquivo no pgAdmin ou no console SQL do IntelliJ e execute.
- **No Docker:** o container `postgres` roda o `database/Linketinder.sql` sozinho na primeira subida, com o volume `dados-do-banco` vazio, e para no primeiro erro do script. Mudou o script, recrie o volume (`docker compose down -v`, que apaga os dados). O `;` que faltava antes do bloco `-- curtidas` foi corrigido no desafio Docker, e o script roda inteiro de uma vez.
- **SQL específico do PostgreSQL:** os DAOs usam `RETURNING` e `ON CONFLICT`. Só o PostgreSQL é suportado.
- **Banco do MS Competências Spring:** `database/LinketinderCompetencias.sql` cria `competencias` (índice único em `LOWER(nome)`), `candidato_competencia` e `vaga_competencia` (sem FK para candidato e vaga) num banco à parte, com a mesma carga inicial de competências do `linketinder`. Também não é idempotente: `createdb -U postgres linketinder_competencias` e `psql -U postgres -d linketinder_competencias -f database/LinketinderCompetencias.sql`, uma vez. Os MS Spring usam a mesma `LINKETINDER_BANCO_SENHA` e conferem o schema na subida (`ddl-auto: validate`), sem criá-lo.
- **Mudanças de schema:** não há migrações. Qualquer alteração precisa ser refletida no script do banco (`database/Linketinder.sql` ou `database/LinketinderCompetencias.sql`), nos DAOs ou nas entidades JPA de todos os MS que usam a tabela e no DER — **pergunte antes de alterar o schema**.

## Como executar

Cada MS roda a partir da própria pasta; no Windows use `gradlew.bat` (ou `./gradlew` no Git Bash).

- **Microsserviços:** exigem o PostgreSQL no ar com o script aplicado e a variável `LINKETINDER_BANCO_SENHA`. Abra cada pasta `microsservicos/ms-*` em uma janela própria do IntelliJ, com a *Gradle JVM* no JDK 25, e rode a classe `Aplicacao` (ou a task `run`) com a variável em *Environment variables*. Pelo terminal:

  ```bash
  cd microsservicos/ms-usuarios
  LINKETINDER_BANCO_SENHA=<sua-senha> ./gradlew run
  ```

  ```powershell
  $env:LINKETINDER_BANCO_SENHA = "<sua-senha>"; .\gradlew.bat run
  ```

  Portas padrão: MS Usuários `8081`, MS Competências `8082`, MS Vagas `8083`, MS Curtidas `8084`, MS E-mails `8085`; troque com `MICRONAUT_SERVER_PORT`. O `microsservicos/iniciar.sh` sobe os cinco de uma vez (`bash iniciar.sh`; lê a senha de `microsservicos/.env` ou pergunta; Ctrl+C encerra todos). A origem liberada no CORS vem de `LINKETINDER_FRONTEND_ORIGEM` (padrão `http://localhost:5173`). Rotas e exemplos estão no `README.md`.
- **Kafka e Mailpit, com os MS fora do Docker:** exigem Docker com o plugin `docker compose` (o usuário precisa estar no grupo `docker`) e o `microsservicos/.env` com a senha do banco, que o compose sempre lê. Na pasta `microsservicos/`:

  ```bash
  docker compose up -d kafka mailpit     # Kafka em localhost:9092 e Mailpit (SMTP 1025, caixa em http://localhost:8025)
  docker compose ps
  docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic vagas-criadas --from-beginning --property print.key=true
  docker compose down      # para e remove os containers
  ```

  O MS Vagas e o MS E-mails leem o Kafka de `LINKETINDER_KAFKA_SERVIDORES` (padrão `localhost:9092`). O MS E-mails lê o SMTP de `LINKETINDER_SMTP_HOST` (padrão `localhost`) e `LINKETINDER_SMTP_PORTA` (padrão `1025`) e o remetente de `LINKETINDER_EMAIL_REMETENTE` (padrão fictício `nao-responda@linketinder.example.com`). Sem o Kafka, os dois MS sobem e só registram avisos de conexão; sem o Mailpit, os envios falham e o log mostra a contagem. Não aponte o SMTP para um provedor real: a carga inicial tem e-mails `@gmail.com` (ver [Pendências conhecidas (dados)](#pendências-conhecidas-dados)).
- **Microsserviços Spring:** exigem o PostgreSQL no ar com os bancos `linketinder` e `linketinder_competencias` e a variável `LINKETINDER_BANCO_SENHA`. Abra cada pasta de `microsservicos-spring/` numa janela do IntelliJ e rode a classe `Aplicacao` do pacote, ou, pelo terminal, a partir de cada pasta:

  ```bash
  LINKETINDER_BANCO_SENHA=<sua-senha> ./gradlew bootRun                        # Git Bash
  $env:LINKETINDER_BANCO_SENHA = "<sua-senha>"; .\gradlew.bat bootRun          # PowerShell
  ```

  Portas 8086 (Núcleo) e 8087 (Competências), trocáveis por `LINKETINDER_SPRING_NUCLEO_PORTA` e `LINKETINDER_SPRING_COMPETENCIAS_PORTA`; o endereço de um MS para o outro por `LINKETINDER_SPRING_NUCLEO_URL` e `LINKETINDER_SPRING_COMPETENCIAS_URL`; o banco do Competências por `LINKETINDER_COMPETENCIAS_BANCO_URL`; o CORS como nos Micronaut.
- **Frontend Angular:** exige os MS no ar; sem um deles, as telas que dependem dele mostram "Não foi possível conectar ao serviço de ..." (no modo `spring`, "ao serviço núcleo" ou "ao serviço de competências"). As URLs ficam em `src/environments/environment.ts` (Micronaut) e `environment.spring.ts` (Núcleo 8086 e Competências 8087), versionados com os valores padrão; para trocar uma URL, edite o arquivo (não há variável de ambiente para isso).

  ```bash
  cd frontend-angular
  npx -y npm@11 install    # uma vez; com um npm 11 no sistema, basta npm install
  npm start                # ng serve em http://localhost:5173, falando com os MS Micronaut
  npm run start:spring     # o mesmo, falando com os MS Spring
  npm run build            # checagem de tipos e build de produção em dist/
  ```

  A busca de endereço pelo CEP precisa de internet para chegar ao ViaCEP; sem ela, os cadastros só avisam e deixam preencher o endereço à mão.

  **Porta:** o `ng serve` usa a 5173, que é a única origem liberada no CORS dos MS. A sessão fica no `sessionStorage` (fechar a aba desloga), e o fluxo começa em `/` (escolher o perfil).

### Docker (desafio Docker)

A forma de subir tudo de uma vez. Exige só o Docker com o plugin `docker compose` (o usuário no grupo `docker`) e o arquivo `microsservicos/.env`, fora do git, com `LINKETINDER_BANCO_SENHA=<senha>`: ela vira a senha do Postgres do container e a dos MS. Sem ela, o compose para com `defina LINKETINDER_BANCO_SENHA em microsservicos/.env`. Na pasta `microsservicos/`:

```bash
docker compose up -d --build     # constrói as cinco imagens e sobe tudo
docker compose ps                # postgres e kafka ficam "healthy"; os MS sobem depois deles
docker compose logs -f ms-vagas ms-emails
docker compose down              # para e remove os containers; os dados do banco ficam no volume
docker compose down -v           # idem, apagando o volume do banco (a próxima subida roda o script de novo)
```

- **Imagens:** cada `microsservicos/ms-*/Dockerfile` tem dois estágios. O primeiro (`eclipse-temurin:25-jdk`) roda `./gradlew installDist` e dá leitura a todos em `build/install` (`chmod -R a+rX`: o Gradle grava os jars com permissão `600`, e sem isso o usuário da imagem final não os lê e o MS cai com `NoClassDefFoundError: groovy/lang/GroovyObject`); o segundo (`eclipse-temurin:25-jre`) leva só `build/install/<ms>`, roda como o usuário sem privilégio `linketinder` e começa por `bin/<ms>`. Os testes não rodam no build da imagem (rodam pelo Gradle ou pelo Jenkins). O `.dockerignore` deixa fora `build/`, `.gradle`, `.idea` e `.env`.
- **Rede:** os containers se acham pelo nome do serviço. Os MS usam `jdbc:postgresql://postgres:5432/linketinder`, o Kafka em `kafka:29092` (listener `INTERNO`, que não é publicado no host) e o SMTP em `mailpit:1025`. Do host, o Kafka continua em `localhost:9092` (listener `EXTERNO`), o Postgres do container em `localhost:5433` (a `5432` fica livre para um Postgres local) e cada MS na porta de sempre, tudo preso a `127.0.0.1`.
- **Ordem:** os MS esperam o `postgres` ficar saudável (`pg_isready` por TCP, que só responde depois do script); o MS Vagas e o MS E-mails também esperam o `kafka` (`kafka-broker-api-versions.sh`). Os MS não têm `healthcheck` nem `restart`.
- **Variáveis:** o compose fixa as de banco, Kafka e SMTP de cada MS e `MICRONAUT_SERVER_HOST=0.0.0.0`, para o Netty atender pela rede do container. O fuso dos MS vem de `TZ`, com padrão `America/Sao_Paulo` e trocável por `LINKETINDER_FUSO_HORARIO` no `.env` — sem isso o container usa UTC, e o horário do e-mail de vaga nova (gerado pelo MS Vagas) sai em UTC. `LINKETINDER_FRONTEND_ORIGEM` e `LINKETINDER_EMAIL_REMETENTE` também podem vir do `.env`; o padrão é o mesmo de fora do Docker.
- **Frontend:** `npm start` em `frontend-angular/`, como sempre, sem mudança nos environments. Ele não vai para o Docker.
- **Conflito de portas:** o compose inteiro e o `iniciar.sh` usam as portas 8081 a 8085; rode um ou outro. Os MS Spring não estão no compose.

### Documentação das APIs (desafio Swagger)

- O contrato fica em `microsservicos/docs-api/openapi.yaml` (OpenAPI 3.0.3). `servers` lista as bases `http://localhost:8081` a `8084`, e cada rota repete o `servers` do MS dela, para o "Try it out" ir à porta certa. As tags separam Login, Candidatos, Empresas e Recrutadores (MS Usuários), Competências, Vagas e Curtidas.
- **Ele é escrito à mão:** não há `micronaut-openapi` nem anotação nos controllers. Toda mudança de rota, campo, validação, status ou mensagem de erro de um MS precisa ser repetida no `openapi.yaml`, junto com o contrato do `README.md`.
- Para ver: `python3 -m http.server 8090` em `microsservicos/docs-api/` e abrir `http://localhost:8090`. O "Try it out" recebe `403` do CORS, a menos que os MS subam com `LINKETINDER_FRONTEND_ORIGEM=http://localhost:8090`.

## Como testar

Cada MS tem a própria suíte, rodada na pasta dele. Mudou algo em um MS, rode a suíte dele; mudou algo repetido entre eles (formato de erro, CORS, log), rode a de todos os que têm aquilo.

```bash
cd microsservicos/ms-usuarios
./gradlew test                                                                      # suíte do MS
./gradlew test --tests "org.linketinder.usuarios.service.CandidatoServiceSpec"      # uma spec
```

- Os testes **não precisam de banco**. Os services são testados com `Mock` das interfaces de `repositorio`. As rotas sobem o servidor Micronaut em porta aleatória (`@MicronautTest`), com os DAOs trocados por `@MockBean` e o datasource desligado em `src/test/resources/application-test.yml`.
- **Mocks só de interfaces:** o byte-buddy usado hoje não gera classes para o JDK 25, então os testes simulam só interfaces. Por isso `RegistroDoServidor` é interface, com a implementação `RegistroDoServidorEmLog`.
- Os dados de teste vêm de `DadosFicticios` de cada MS: e-mails em `example.com` e documentos com dígito verificador inválido.
- Os DAOs e a transação dependem de conferência manual contra o PostgreSQL real (`curl` e consulta ao banco).
- **Kafka e e-mail nos testes:** o `application-test.yml` do MS Vagas e do MS E-mails desliga o Kafka (`kafka.enabled: false`). O publicador, o consumidor, o leitor da mensagem, o texto do e-mail e o `EnviadorDeEmailsSmtp` são testados sem Kafka nem SMTP, com `Mock` das interfaces (`PublicadorDeVagas`, `ClienteKafkaDeVagas`, `CandidatoRepositorio`, `EnviadorDeEmails`, `EmailSender`, `RegistroDoServidor`); o consumidor é chamado direto, com o `LeitorDeMensagem` e o `NotificacaoService` reais. A ida e volta pelo Kafka e a entrega no Mailpit dependem de conferência manual com o `docker-compose` no ar.
- Interface simulada por `Mock` não declara exceção checada: se o teste precisa lançar `SQLException` por um mock, o método da interface declara `throws SQLException` (como `CandidatoRepositorio.listarEmails()` no MS E-mails); senão o Spock a entrega embrulhada em `UndeclaredThrowableException`.
- Cada MS Spring tem a própria suíte, que roda sem banco: `cd microsservicos-spring/nucleo` (ou `competencias`) e `./gradlew test`. Os services usam `Mock` dos repositórios do Spring Data e da interface do outro MS (`integracao/`); os controllers são chamados pelo MockMvc (`ClienteDeTeste`), com o `TratadorDeErros` da aplicação; os clientes HTTP são testados com o `MockRestServiceServer`. O `AplicacaoSpec` sobe a aplicação inteira no perfil `test`, com o Hibernate impedido de abrir conexão: mapeamento JPA ou consulta JPQL errada derruba o contexto. O SQL nativo (`ON CONFLICT` e o match) depende de conferência manual com o PostgreSQL.
- **Divergência com a skill `feature-com-spec`:** ela ainda manda rodar `npx tsc --noEmit` em `frontend/`, pasta que não existe mais. Vale este documento: no frontend, rode `npm test -- --watch=false` e `npm run build` em `frontend-angular/`.
- O `frontend-angular/` tem testes unitários (Vitest com jsdom, sem navegador nem backend): `cd frontend-angular` e `npm test -- --watch=false`. Cobrem o `ClienteApi` e os services de API (URL, método, corpo e tradução de erros, com `HttpTestingController`), as conversões (incluindo o `CandidatoAnonimo`), a sessão, os guards, as regras, os validadores, as mensagens de erro, o `MensagemService`, os formatos por regex (aceitos e recusados de cada validador), o `grupoDeContato`, o `CepApi` (URL, CEP inexistente, falha e tempo limite) e o `BuscaDeEnderecoPorCep` (preenchimento, país, bloqueio do envio e descarte da consulta antiga, sem rede). Os componentes, o gráfico, a navegação real e o modo `spring` dependem de conferência manual no navegador, com os MS no ar. `npm run build` faz a checagem de tipos dos templates. Instale com o npm 11 (`npx -y npm@11 install`).
- Toda mudança de comportamento no backend deve vir com spec nova ou ajustada, e a suíte deve passar antes de considerar a tarefa concluída.

### Pipeline no Jenkins

`microsservicos/Jenkinsfile` roda as suítes dos cinco MS Micronaut (ou de um só, pelo parâmetro `MICROSSERVICO`). Para cada MS, o Jenkins sobe um container `eclipse-temurin:25-jdk`, executa `sh ./gradlew cleanTest test` na pasta do MS, publica o relatório JUnit de `build/test-results/test/` e envia ao canal `#testes_unitarios` do Slack um resumo com nome do MS, data e hora, tempo de execução, número de testes e de falhas. Falha de teste deixa o build `UNSTABLE`; erro de build ou compilação marca o estágio como `FAILURE`, e os outros MS continuam rodando.

- **No Jenkins:** job do tipo *Pipeline* com *Pipeline script from SCM*, apontando para este repositório e com *Script Path* `microsservicos/Jenkinsfile`. Plugins: Git, JUnit, Docker Pipeline e Slack Notification. O usuário `jenkins` precisa estar no grupo `docker`.
- **Slack:** o token do bot fica numa credencial *Secret text* do Jenkins, configurada em *Manage Jenkins → System → Slack*. Nunca no `Jenkinsfile`.
- O `gradlew` dos MS está no git sem bit de execução; por isso o pipeline chama `sh ./gradlew`.
- O `application-test.yml` fixa `micronaut.server.host: localhost`. Sem isso o servidor de teste usa a variável `HOSTNAME`, que o Docker preenche com o ID do container, e o `CorsSpec` recebe `405` em vez de `403` no preflight de outra origem, porque a recusa vem da proteção do Micronaut para servidor em `localhost`.
- Os MS Spring (`microsservicos-spring/`) ainda não estão no pipeline.
- O pipeline não constrói as imagens Docker. A subida pelo `docker-compose.yml` depende de conferência manual.

## Convenções

- **Idioma:** tudo em português — classes, métodos, variáveis, mensagens e nomes de teste (`def "curtida repetida não é erro e não fecha match novo"()`).
- **Clean Code** é requisito do projeto: nomes autoexplicativos, funções pequenas e com uma responsabilidade, DRY dentro de cada MS, comentário só quando estritamente necessário, tratamento de erros explícito.
- **Camadas em cada MS:**
  - `http`: controllers recebem e devolvem JSON, sem regra de negócio nem SQL; a conversão fica em `Json` (`deX` escreve — e nunca inclui `senha`) e a leitura do corpo em `CorpoJson`;
  - `service`: concentra as regras e lança `RegraDeNegocioException`, `RecursoNaoEncontradoException` ou `CadastroRepetidoException`;
  - `repositorio`: interfaces; `dao`: só persiste e implementa uma interface de `repositorio`;
  - `banco`: `ConexaoBanco` abre conexões pelo `DataSource` injetado; `TransacaoJdbc` faz a transação por thread.
  - `mensageria`: só o que fala com o Kafka. O `service` depende de uma interface (`PublicadorDeVagas`), e a implementação com `@KafkaClient` captura a falha do Kafka e só a registra; o `@KafkaListener` não tem regra, só lê o texto, repassa ao `service` e registra o descarte;
  - `email`: interface `EnviadorDeEmails` e a implementação com o `EmailSender` do `micronaut-email`.
- **Micronaut:** beans com `@Singleton`, dependências por construtor apontando para interfaces; controllers com `@ExecuteOn(TaskExecutors.BLOCKING)`, porque o JDBC bloqueia e não pode rodar no event loop do Netty. Exceção nova de regra ganha um `Tratador*` em `http/`.
- **Valores padrão com `:` no `application.yml`:** vão entre crases (`` ${LINKETINDER_KAFKA_SERVIDORES:`localhost:9092`} ``). Sem elas, o Micronaut lê cada `:` como uma alternativa e o valor vira só `9092`.
- **Microsserviços independentes:** nenhum MS importa código de outro nem chama outro por HTTP (exceto os dois MS Spring, que conversam por HTTP). O MS Vagas e o MS E-mails só se falam pelo tópico `vagas-criadas`, e o formato da mensagem é contrato entre os dois: mudou um lado, mude o outro. O que é comum é repetido em cada um; ao mudar algo repetido, mude em todos os que o têm.
- **Microsserviços Spring:** as convenções dos Micronaut, com estas trocas: `@RestController` com `@RequestBody Map<String, Object> corpo` e `@PathVariable("id") Integer`; regras em beans `@Service`, com `@Transactional` nas operações com mais de uma escrita (no lugar de `Transacao`); persistência por interfaces do Spring Data JPA em `repositorio/`, com nomes em português e a consulta explícita em `@Query` (JPQL; SQL nativo só para `ON CONFLICT` e o match), sem pasta `dao`; o outro MS é acessado por uma interface em `integracao/`, implementada com `RestClient`, que transforma recusa (`400`) em `DadosInvalidosException` e qualquer outra falha em `ServicoIndisponivelException` (`503`). Erros traduzidos em `http/TratadorDeErros` (`@RestControllerAdvice`). Javadoc das classes só com o `@author`.
- **Leituras sem dado restrito:** consultas de listagem e de busca por id não leem a coluna `senha` (nem CPF e data de nascimento do recrutador). Só `buscarParaLogin` lê a senha.
- **Log:** só o `RegistroDoServidorEmLog` escreve no log das requisições e das notificações; o `Aplicacao` só escreve a mensagem de configuração inválida antes de subir. Nos MS com Kafka, o `logback.xml` deixa `org.apache.kafka` em `WARN`, para o cliente não despejar a configuração a cada subida.
- **SQL:** sempre por `conexaoBanco.executar(sql) { PreparedStatement statement -> ... }` com parâmetros `?`; nunca concatene valor de usuário na query.
- **Estilo Groovy:** tipos explícitos em vez de `def`; sem modificador de visibilidade em classes e métodos públicos; dependências como `private final`; constantes `static final` em `MAIUSCULAS`; indentação de 4 espaços; cabeçalho `@author Guilherme Lima Conte` nas classes.
- **Frontend Angular:** componentes standalone com signals, sem o sufixo `.component` nos arquivos; uma tela por pasta em `src/app/telas/`, peças reaproveitadas em `compartilhado/`. Só o `ClienteApi` usa `HttpClient`; serviço de fora do Linketinder (hoje, só o ViaCEP) passa pelo `getExterno`, sem a tradução de erro dos MS, e o service de `api/` dele decide o que fazer com a falha; as telas chamam os services de `api/`, que devolvem os modelos de `modelos/`. As telas da empresa e do recrutador recebem candidatos já convertidos em `CandidatoAnonimo` (id, formação, descrição e competências). Formulários reativos com os validadores de `formularios/`; os valores são aparados ao ler, menos a senha. Formato novo vira uma constante `FORMATO_*` e um validador em `validadores.ts`, com a mensagem em `mensagens-de-erro.ts`; nenhuma tela declara regex própria. Campo que só existe na tela (endereço do CEP, telefone e LinkedIn) fica num `FormGroup` separado do enviado. Regras puras (afinidade, competências, gráfico) em `regras/`, testadas sem componente. Mensagens pelo `MensagemService`. Texto vai para o template por interpolação: nada de `[innerHTML]` nem `bypassSecurityTrust*`. Formatação com o Prettier do projeto (`npx prettier --write src/app src/styles.css`). Testes nomeados em português, dados de `src/testes/dados-ficticios.ts`.

## Restrições

- Respeite o [Princípio do Anonimato](#princípio-do-anonimato-restrição-obrigatória) em toda feature.
- Nunca exponha senha em saída, JSON ou log.
- Não altere o schema, o contrato da API nem as dependências dos `build.gradle` dos MS ou do `package.json` sem perguntar.
- Não crie comunicação HTTP entre MS, código compartilhado entre eles, API gateway, tópico Kafka novo nem Docker sem pedido explícito. A única comunicação HTTP autorizada é a dos dois MS Spring entre si; a única mensageria, o tópico `vagas-criadas` (MS Vagas → MS E-mails); o único Docker, o `microsservicos/docker-compose.yml` com Postgres, Kafka, Mailpit e os cinco MS Micronaut (cada um com o próprio `Dockerfile`). Não ponha o frontend nem os MS Spring no Docker sem pedido explícito.
- Não aponte o SMTP do MS E-mails para um provedor real sem pedido explícito: os e-mails da carga inicial podem ser de pessoas reais.
- Não quebre a separação de camadas (ex.: SQL fora de `dao`, regra de negócio no controller, `HttpClient` fora de `frontend-angular/src/app/api/`).
- **Use dados fictícios.** Em scripts de carga e testes, nunca use CPFs, e-mails ou nomes reais. O mesmo vale para exemplos na documentação e para cadastros feitos em conferência manual, que devem ser apagados ao final.
- **Nunca faça commit de credenciais.** Senhas de banco, chaves de API e arquivos `.env` ficam fora do repositório: leia de variável de ambiente e não escreva o valor em código, teste, script ou documentação. Os `.gitignore` da raiz do projeto, do `frontend-angular/` e de cada MS ignoram `.env`.
- Não faça commit nem push por conta própria.
- Encontrou inconsistência, pendência ou algo não coberto aqui? Volte à [Regra nº 1](#regra-nº-1-na-dúvida-pergunte).

### Pendências conhecidas (dados)

- A carga inicial (`database/Linketinder.sql`) usa e-mails em domínio real (`@gmail.com`), que podem pertencer a alguém. Não amplie, não use como modelo e pergunte antes de corrigir. Desde o desafio Kafka, o MS E-mails manda o e-mail de vaga nova também para esses endereços: com o SMTP padrão eles ficam no Mailpit local e nada sai da máquina, mas um SMTP real os entregaria.

Resolvidas pela remoção do backend antigo: a senha de banco fixa em `ProvedorPostgreSQL`/`ProvedorMySQL` (os MS leem de variável de ambiente) e os e-mails `@gmail.com` das specs de `src/test`. O `.gitignore` da raiz do projeto passou a ignorar `.env`.
