autor: Guilherme Lima Conte

**Como executar:**

O backend são cinco microsserviços Micronaut, em `microsservicos/`, e o site fica em `frontend-angular/`, em Angular (seção [Frontend em Angular](#frontend-em-angular), no fim deste arquivo). O primeiro site, em TypeScript + Vite na pasta `frontend/`, foi removido depois do desafio CEP; as seções mais antigas deste arquivo ainda o citam como histórico. Nos cadastros do Angular, o endereço é preenchido a partir do CEP pela API do ViaCEP (seção [Endereço pelo CEP com o ViaCEP](#endereço-pelo-cep-com-o-viacep)). Todos os formulários do Angular validam os dados com expressões regulares (seção [Validação dos formulários com Regex](#validação-dos-formulários-com-regex)). O jeito mais simples de subir o backend é pelo Docker, na seção [Execução com Docker](#execução-com-docker), no fim deste arquivo; sem Docker, o passo a passo está em [Backend em microsserviços Micronaut](#backend-em-microsserviços-micronaut).

As seções a seguir contam a evolução do projeto, mas o CLI e a API de servlets que várias delas descrevem foram substituídos pelos microsserviços.

# Informações do projeto:

Optei por explorar o máximo que dava dos benefícios que o groovy proporciona. Para deixar o mais limpo possível não utilizei tipo de visibilidade nas classes, atributos, métodos e construtores e também deixei a maioria dos tipos como def, com exceção das competências que tem como tipo uma lista genérica de strings.
Utilizei do conceito de "Groovy Truth" do curso da udemy no método formatarCompetencias, como listas vazias já possuem valor false me permitiu já iniciar o operador ternário validando a verdade.

É possível adicionar novos candidatos e novas empresas, não foi feito nenhuma validação para confirmar se os tipos estão corretos e no modelo que deve ser seguido no cadastro, mas já é possível.

Devido a diversidade que eu quis deixar nas empresas, não deixei as competências já pré-determinadas para quem vai fazer o cadastro, possibilitando ser qualquer nova competência.

# Front-end

Foi implementando a listagem dos candidatos disponíveis na visão da empresa e as vagas disponíveis na visão do candidato, mostrando todas as informações do candidato/vaga deixando anônimo apenas o nome.
Foi adicionado um cadastro ao lado, da empresa e do candidato.
Por fim da listagem dos candidatos disponíveis há um gráfico em barras adicionado usando a biblioteca chart.js que indica o número de candidatos por competências

## Perfil de recrutador

A feature de recrutador adiciona um terceiro tipo de usuário em `frontend/` e na API REST. O recrutador entra com seu próprio login, vê apenas as vagas atribuídas pela empresa e pode curtir candidatos dentro desse escopo, sem ver dados pessoais sensíveis do candidato fora do que a própria empresa teria acesso.

O recrutador não se autocadastra: a empresa cadastra, atribui e remove vagas dele e pode excluí-lo. Atualizar os dados de um recrutador é feito por `PUT /recrutadores/{id}` no MS Usuários, sem tela no site. As rotas estão no contrato dos microsserviços, mais abaixo, e o que cada perfil pode ver está na spec, em `docs/specs/recrutador/spec.md`.

# Banco de dados

O banco de dados foi desenvolvido utilizando PostgreSQL, graças a ele pude observar um problema crítico em meu projeto que não considerava Empresa e Vaga como classes diferentes, ccom o desenvolvimento do banco de dados, pude perceber esse erro e corrigi-lo. O arquivo localizado em `database/Linketinder.sql` contém todas as criações, inserções e busca realizadas desde sua criação.
Inicialmente o diagrama entidade relacionamento foi feito no site dbdiagram.io, depois realizei o export em Postgre e continuei no pgadmin4.

Para o Desafio ZG foi implementado a sincronização do Groovy com o banco de dados com a criação das classes dentro do diretório `dao`, foi implementado o CRUD das 4 classes exigidas: Candidato, Empresa, Competencia, Vaga. Além de algumas verificações e buscar a fim de evitar uma possível quebra no banco de dados.

![der do Linketinder](assets/der.png)

# Match e Curtida

Foi implementado duas novas classes Match e Curtida para que a mecânica de um candidato curtir uma vaga e a empresa responsável por aquela vaga curtir o candidato gere um Match para candidato-vaga. Aproveitei o fato de já ter implementado o banco de dados e criei um novo método em VagaDAO para listar todas as vagas daquela empresa e usar dessa informação durante o menu para quando estivermos sendo a "empresa" aparecer todas as vagas que aquela empresa possui.

# Índice de afinidade

Foi adicionado na Visão do Candidato o índice de afinidade que o candidato possui com aquela vaga com base nas competências do candidato/vaga. O cálculo é feito com a quantidade de competências que o candidato tem em comum com a vaga dividido pela quantidade total de competências da vaga.
Foi adicionado também durante a produção do índice um select para simularmos melhor a "experiência" que seria estar na visão naquele candidato. Por ora será assim até a implementação do sistema de login.

# Inserção da lógica de curtida no banco de dados

Foi criado uma tabela de curtida referente ao candidato e uma tabela de curtida referente a empresa/vaga. O match é realizado quando as duas tabelas de curtidas são validadas. Para isso acontecer adicionei uma restrição em vagas que valida se aquela vaga está relacionado com a empresa que iria curtir o candidato, algo que não pode acontecer. Por fim, inserimos algumas curtidas e inserimos a lógica do match e logo depois verificamos isso no `SELECT`. 

# MVP do match

Como já existia a lógica do match devido a inserção da lógica de curtida no bd, nada mais prático do que eu criar uma classe Match que se comunica com o bd também. Devido desde antes eu já ter feito um código para mostrar se o match ocorreu e a listagem de matches, eu aproveitei de uns trecho do código antigo, assim não tendo alteração na main sobre a listagem dos matches.

# Clean code

Agora com a curtidaDAO, a classe Curtida é desnecessário.
Alterei as variáveis que ainda estavam com o tipo def. Entre elas estava a dataNascimento. Agora é do tipo LocalDate e possui um método em Cadastro chamado lerDataNascimento().
estaEmUso era um nome de método que não dizia claramente o que fazia, troquei para estaVinculadoACandidatoOuVaga
Para manter o padrão exibirMatch se tornou exibirDados também.
Coloquei duas variáveis estáticas e constantes para representar o tamanho da senha na hora de cadastrar e o id na main.

Refatorei todas as classes DAO, agora ConexaoBanco tem o método executar que já facilita a abertura e fechamento das conexões, reduzindo muitas linhas repetidas nos DAO. 

Refatorei também as classes Cadastro e Main. Agora Cadastro foi divido em 7 novas classes. A ideia era somente diminuir a classe Cadastro que estava enorme, mas ao fazer essas mudanças notei que alguns métodos estavam muito grandes e fiz a criação de novos, como selecionarCompetencia, selecionaCandidato, etc.. lerDadosVaga, lerDadosEmpresa, etc.. Dessa forma consegui reduzir algumas classes quase pela metade e outras até mais que a metade.

Agora com a classe Cadastro refatorado, foi possível diminuir a main também. Pois agora não possui mais menuCandidato, menuEmpresa, etc.. Também apliquei os testes que haviam deixado de funcionar devido as mudanças do código.

No front-end eu separei todas as funcionalidades que estavam inseridas no main. Agora tem 6 novas classes divididas que fazem a mesma funcionalidade de antes.

Adicionei 6 novas interfaces localizadas no pacote `org.example/repositorio` que são responsáveis em dizer quais operações existem sobre um candidato, vaga, empresa.. Agora uma classe de Cadastro não conhece uma classe que abre conexão com o banco de dados, ela depende da abstração e não de uma classe DAO.
Isso resulta que agora quem instância o DAO é o Main, ele é a única classe que conhece as classes concretas. Em consequência disso agora é possível passar `CandidatoRepositorio` no lugar de `CandidatoDAO` como parâmetro de um Mock. Ou seja, os testes unitários rodam sem banco nenhum.

# Design Pattern

## Factory

ConexaoBanco estava tendo muitas funcionalidades, ele sabia qual banco usar, abria a conexão e executava as consultas, por isso eu separei essas funcionalidades em 5 classes novas aplicando o padrão Factory. O TipoBanco lê da variável de ambiente LINKETINDER_BANCO qual banco usar. 
A interface ProvedorConexao define o contrato de abrir uma conexão, e cada banco tem sua implementação (ProvedorPostgreSQL, ProvedorMySQL). 
E a FactoryConexao recebe o tipo e cria o provedor correto. Assim, trocar de banco não exige mudar o código, só a variável. Agora um banco novo é só mais um provedor.

## Singleton

Antes, o `ConexaoBanco` abria uma conexão nova a cada consulta e a fechava no final. Nas listagens isso se multiplicava, pois cada item faz as próprias consultas internas.
Apliquei o Singleton no `ConexaoBanco` para existir uma única instância dele na aplicação. O construtor é private, então ninguém cria outra com new e a instância fica num campo private static e é obtida por `ConexaoBanco.obterInstancia()`, criada só no primeiro uso. Medindo no Postgre, listar candidatos abria 6 conexões, listar vagas 11, listar matches 13 e agora cada uma usa uma conexão só.
Essa instância abre a conexão uma única vez e a reaproveita em todas as consultas. Antes de usar, `isValid()` confere se ela ainda está ativa e, se o banco tiver reiniciado, uma nova é aberta automaticamente. E ao sair, o Main chama fechar(). Os DAOs continuam recebendo `ConexaoBanco` pelo construtor, no entanto, somente a `Main` chama `obterInstancia()`. Assim o Singleton garante uma instância única sem que cada classe dependa de um método estático.


# MVC

As 7 classes base do projeto foram para o pacote `model`

Os modelos pararam de imprimir `exibirDados()`, agora virou `descrever()` que retorna o texto em vez de imprimir. Pois, agora quem faz a função de imprimir é a view. A leitura do teclado e a impressão saíram das classes de cadastro e foram para as views.

As regras de negócio foram para o service que está entre os controllers e os repositórios.

Quando uma regra recusa a operação, o service lança `RegraDeNegocioException` com uma mensagem, onde o `MenuController` captura e manda a view exibir

O que sobrou das classes de cadastro virou os controllers, que pedem os dados à view, entregam ao service e mandam a view responder. 

O `MenuController` assumiu os menus da `Main` e `CadastroCrud` se tornou `ControllerCrud` implementada pelos quatro controllers de CRUD. 

E agora a `Main` ficou só com a montagem das dependências.



# Integração Frontend com Backend

Como sugerido pela IA na feature anterior eu adotei o uso do CORS filter devido as portas diferentes sendo utilizadas no frontend e backend. Para o login, as interfaces `CandidatoRepositorio` e `EmpresaRepositorio` ganharam o método `buscarPorEmail` e como os DAOs implementam essas interfaces, implementei o método neles também.
O `LoginServlet` recebe o `POST` e usa o método `autenticar` dos services de candidato e empresa que buscam o usuário pelo email e confere a senha.
Adicionei a classe CompetenciaServlet que lista as competências cadastradas e associa as competências escolhidas a um candidato já cadastrado.

No frontend não temos mais o uso do localStorage como banco de dados e agora passou a consumir a API REST do Tomcat. A comunicação foi dividida em `http.ts` que monta a URL e envia o corpo em JSON e `api.ts` que possui uma função para cada endpoint como `cadastrarCandidato`, `fazerLogin` e `listarVagas`.

O login envia `POST` com o tipo do usuário, email e senha. Se os dados estiverem corretos o backend devolve o `tipo`, `id` e `nome` e o frontend guarda essas informações para saber quem está usando a aplicação.

Por segurança, as informações digitadas pelos usuários passam a ser inseridos com `textContent` e não mais com `ìnnerHTML`.

# Melhoria no front-end

Com a integração feita, separei um tempo para melhorar o front-end que necessitava de muitos ajustes.

Agora que está tudo conectado, a página inicial apresenta somente a tela de login. Podendo ser um candidato ou uma empresa. 

Quando o usuário loga como um candidato aparece somente a página de vagas para ele visualizar. Agora as vagas aparecem uma por uma por ordem decrescente de afinidade. Adicionei também dois botões de Curtir e passar para a próxima vaga.

Quando o usuário loga como uma empresa aparece a opção de criar vagas e dela ver as vagas que possui juntamente do gráfico de competências. Ao selecionar a vaga aparece os candidatos em ordem decrescente de afinidade em relação à vaga. E vagas que possuem 0% de afinidade não aparecem pois fogem do escopo da vaga que a empresa procura.

# Backend em microsserviços Micronaut

O backend do Linketinder é formado por quatro microsserviços feitos com o **Micronaut Framework**. Eles substituíram o CLI, a API de servlets no Tomcat e o antigo microsserviço de cadastro, que foram removidos.

Cada microsserviço é uma aplicação à parte, com build Gradle e código próprios, e não importa nada dos outros. Os quatro gravam no mesmo PostgreSQL, e nenhum chama outro: o frontend é o único cliente e fala com cada um pela porta dele.

| Microsserviço | Pasta | Porta | Responsabilidade |
| --- | --- | --- | --- |
| MS Usuários | `microsservicos/ms-usuarios` | `8081` | candidatos, empresas, recrutadores (com a atribuição de vagas) e login |
| MS Competências | `microsservicos/ms-competencias` | `8082` | catálogo de competências e competências do candidato |
| MS Vagas | `microsservicos/ms-vagas` | `8083` | CRUD de vagas, com as competências de cada vaga |
| MS Curtidas | `microsservicos/ms-curtidas` | `8084` | curtidas nos três sentidos e criação do match |

Quando um microsserviço precisa de um dado de outro agregado (por exemplo, o MS Curtidas saber de quem é a vaga), ele consulta direto no banco.

Depois veio um quinto microsserviço Micronaut, o **MS E-mails** (porta `8085`), que não tem rotas e recebe as vagas novas do MS Vagas pelo Kafka. Ele está na seção [Microsserviço de e-mails com Kafka](#microsserviço-de-e-mails-com-kafka), no fim deste arquivo.

## Recursos utilizados

- Micronaut Platform `5.2.2`, com o plugin Gradle `io.micronaut.application` `5.0.2`
- Groovy `5.0.8` sobre JDK 25 e Gradle `9.6` (wrapper em cada microsserviço)
- `micronaut-serde-jackson` para o JSON e `micronaut-jdbc-hikari` para o `DataSource`
- Driver `org.postgresql:postgresql:42.7.7`, com JDBC puro: sem ORM e sem Micronaut Data
- Spock 2.4 com `micronaut-test-spock`

O código de cada microsserviço segue as camadas `http` (controllers e tratamento de erro) → `service` (regras) → `repositorio` (interfaces) ← `dao` (SQL) → `banco` (conexão). O Micronaut injeta as dependências pelo construtor. Como o JDBC bloqueia a thread, os controllers rodam no executor de bloqueio (`@ExecuteOn(TaskExecutors.BLOCKING)`), fora do event loop do Netty.

## Como executar

1. Deixe o PostgreSQL no ar, com o banco `linketinder` criado pelo script `database/Linketinder.sql`.
2. Abra cada pasta `microsservicos/ms-*` em uma **janela própria do IntelliJ** (`File > Open`). Cada uma é um projeto Gradle independente.
3. Em cada janela, aponte `Settings > Build, Execution, Deployment > Build Tools > Gradle > Gradle JVM` para um **JDK 25**. O plugin do Micronaut 5 exige que o próprio Gradle rode no JDK 25. Pelo terminal isso é automático: o arquivo `gradle/gradle-daemon-jvm.properties` faz o Gradle procurar o JDK 25 instalado, mesmo que o `java` padrão da máquina seja outro.
4. Na configuração de execução (classe `Aplicacao` ou task `run`), defina em *Environment variables* `LINKETINDER_BANCO_SENHA=<sua-senha>`.
5. Rode. O microsserviço sobe na porta da tabela acima.

Pelo terminal, a partir da pasta de cada microsserviço:

```bash
# Git Bash / Linux / macOS
LINKETINDER_BANCO_SENHA=<sua-senha> ./gradlew run
```

```powershell
# PowerShell
$env:LINKETINDER_BANCO_SENHA = "<sua-senha>"; .\gradlew.bat run
```

A configuração vem de variáveis de ambiente, com os mesmos nomes nos quatro:

| Variável | Padrão | Para que serve |
| --- | --- | --- |
| `LINKETINDER_BANCO_SENHA` | não tem | Senha do banco. É obrigatória: sem ela o microsserviço não sobe e avisa qual variável falta |
| `LINKETINDER_BANCO_URL` | `jdbc:postgresql://localhost:5432/linketinder` | Endereço do banco |
| `LINKETINDER_BANCO_USUARIO` | `postgres` | Usuário do banco |
| `MICRONAUT_SERVER_PORT` | a porta do microsserviço | Troca a porta sem recompilar |
| `LINKETINDER_FRONTEND_ORIGEM` | `http://localhost:5173` | Única origem que o navegador pode usar para chamar o microsserviço (CORS) |

A senha do banco não tem valor padrão de propósito: ela não fica escrita no código nem em nenhum arquivo do repositório.

O site fica em `frontend-angular/` (como subir em [Frontend em Angular](#frontend-em-angular)). Ele chama cada microsserviço pela URL base dele, nas portas `8081` a `8084`, definidas em `src/environments/environment.ts`. Com um microsserviço parado, só as telas que dependem dele mostram "Não foi possível conectar ao serviço de ...".

## Contrato

Requisições e respostas são JSON em UTF-8. Todo erro vem no formato `{"erro": "mensagem"}`:

| Status | Quando |
| --- | --- |
| `400` | Campo obrigatório ausente, formato inválido, JSON inválido ou corpo vazio, ou regra de negócio recusada. A mensagem cita o campo, sem repetir o valor enviado |
| `401` | Login com e-mail ou senha errados, com mensagem genérica |
| `403` | Chamada do navegador vinda de uma origem que não é a do frontend |
| `404` | Rota desconhecida ou registro inexistente |
| `405` | Método não aceito na rota, com o cabeçalho `Allow` |
| `409` | Cadastro repetido (e-mail, CPF ou CNPJ de candidato e empresa; nome de competência), com mensagem genérica que não diz qual campo coincidiu |
| `500` | Falha de banco, com a mensagem genérica `Erro ao acessar o banco de dados` |

**MS Usuários (`http://localhost:8081`)**

| Método e rota | O que faz | Sucesso |
| --- | --- | --- |
| `POST /candidatos` | cadastra candidato | `201` + `Location`, cadastro sem a senha |
| `GET /candidatos` | lista candidatos | `200` |
| `GET /candidatos/{id}` | busca candidato | `200` |
| `PUT /candidatos/{id}` | atualiza os dados pessoais (não mexe nas competências) | `200` |
| `DELETE /candidatos/{id}` | exclui candidato, com as competências, curtidas e matches dele | `204` |
| `POST /empresas` | cadastra empresa | `201` + `Location` |
| `GET /empresas` e `GET /empresas/{id}` | lista e busca empresas | `200` |
| `PUT /empresas/{id}` | atualiza empresa | `200` |
| `DELETE /empresas/{id}` | exclui empresa; recusada com `400` se ela tiver vagas ou recrutadores | `204` |
| `POST /recrutadores` | cadastra recrutador de uma empresa | `201` + `Location` |
| `GET /recrutadores?idEmpresa={id}` | lista os recrutadores da empresa | `200` |
| `PUT /recrutadores/{id}` | atualiza recrutador (não troca a empresa) | `200` |
| `DELETE /recrutadores/{id}` | exclui recrutador | `204` |
| `GET /recrutadores/{id}/vagas` | vagas atribuídas ao recrutador | `200` |
| `POST /recrutadores/{id}/vagas` | atribui uma vaga (`{"idVaga": n}`) | `201` com a lista atualizada |
| `DELETE /recrutadores/{id}/vagas/{idVaga}` | desatribui a vaga | `204` |
| `POST /login` | autentica candidato, empresa ou recrutador conforme o `tipo` | `200` com `{tipo, id, nome}`, mais `idEmpresa` para o recrutador |

**MS Competências (`http://localhost:8082`)**

| Método e rota | O que faz | Sucesso |
| --- | --- | --- |
| `GET /competencias` | lista o catálogo (`id`, `nome`) | `200` |
| `POST /competencias` | soma competências a um candidato (`{idCandidato, competencias}`) | `201` com o cadastro do candidato, sem a senha |
| `POST /competencias/catalogo` | cadastra uma competência avulsa (`{nome}`) | `201` + `Location` |
| `PUT /competencias/{id}` | renomeia (`{nome}`) | `200` |
| `DELETE /competencias/{id}` | exclui; recusada com `400` se estiver ligada a candidato ou vaga | `204` |

**MS Vagas (`http://localhost:8083`)**

| Método e rota | O que faz | Sucesso |
| --- | --- | --- |
| `POST /vagas` | cadastra vaga (`idEmpresa`, `nome`, `descricao`, `estado`, `cidade`, `competencias`) | `201` + `Location` |
| `GET /vagas` e `GET /vagas?idEmpresa={id}` | lista todas as vagas, ou as de uma empresa | `200` |
| `GET /vagas/{id}` | busca vaga | `200` |
| `PUT /vagas/{id}` | atualiza a vaga e troca as competências dela (não muda a empresa) | `200` |
| `DELETE /vagas/{id}` | exclui vaga, com competências, curtidas, matches e atribuições dela | `204` |

**MS Curtidas (`http://localhost:8084`)**

| Método e rota | O que faz | Sucesso |
| --- | --- | --- |
| `POST /curtidas` | registra a curtida do candidato na vaga, da empresa no candidato ou do recrutador no candidato, conforme o `tipo` | `201` com `{"match": true\|false}` |

Uma curtida repetida não é erro: responde `201` com `match: false`. A empresa só curte usando uma vaga dela, e o recrutador, uma vaga atribuída a ele; fora disso a resposta é `400`.

### Exemplos

Os dados abaixo são fictícios.

**Cadastrar candidato.** Obrigatórios: `nome`, `sobrenome`, `dataNascimento` (`AAAA-MM-DD`), `email`, `cpf`, `pais`, `cep` e `senha` (de 6 a 50 caracteres). Opcionais: `descricao` e `formacao`.

```bash
curl -i -X POST http://localhost:8081/candidatos \
  -H "Content-Type: application/json" \
  -d '{"nome":"Candidata","sobrenome":"Exemplo","dataNascimento":"2000-01-15","email":"candidata@example.com","cpf":"123.456.789-00","pais":"Brasil","cep":"79000-000","senha":"<uma-senha>","formacao":"Curso de exemplo"}'
```

**Somar competências ao candidato.** Usa o `id` devolvido no cadastro. Uma competência que já existe no catálogo é reaproveitada mesmo com outra caixa (`java` usa a `Java` já cadastrada); a que não existe é criada.

```bash
curl -i -X POST http://localhost:8082/competencias \
  -H "Content-Type: application/json" \
  -d '{"idCandidato":9,"competencias":["java","SQL"]}'
```

**Curtir uma vaga como candidato.**

```bash
curl -i -X POST http://localhost:8084/curtidas \
  -H "Content-Type: application/json" \
  -d '{"tipo":"candidato","idCandidato":9,"idVaga":1}'
```

```json
{"match":false}
```

Atenção no Windows: um acento digitado direto na linha de comando do `curl` pode sair em outra codificação. Nesse caso, salve o JSON em um arquivo UTF-8 e envie com `--data-binary @arquivo.json`.

### Observações

- O contrato das rotas que o site já usava foi mantido, com duas mudanças: cadastro repetido de candidato ou empresa passou de `500` para `409`, e a validação de candidato e empresa ficou mais rígida (a do antigo microsserviço de cadastro).
- Nenhuma resposta traz a senha, e as do recrutador nunca trazem CPF nem data de nascimento.
- As rotas não têm autenticação, como antes: quem souber um `id` consegue ler, alterar ou excluir. `GET /candidatos`, `GET /empresas` e `GET /vagas` devolvem mais dados do que o site mostra. Essas pendências estão no `AGENTS.md`.
- O log de cada microsserviço registra só o método, o modelo da rota e o status, nunca o corpo nem dados pessoais.

## Testes

```bash
cd microsservicos/ms-usuarios
./gradlew test
```

Cada microsserviço tem a própria suíte em Spock, que não precisa de banco: as regras são testadas com repositórios simulados, e as rotas sobem o servidor Micronaut em uma porta livre, com os DAOs trocados por mocks. São 331 testes no total: 176 no MS Usuários, 69 no MS Competências, 41 no MS Vagas e 45 no MS Curtidas. A gravação no PostgreSQL foi conferida manualmente.

No frontend, os testes e a checagem de tipos são `npm test -- --watch=false` e `npm run build`, em `frontend-angular/`.

# Backend em microsserviços com Spring

Desafio separado do Micronaut, com o caso de uso adaptado para **Spring Framework** e a Figura 2 do desafio Spring: **dois microsserviços** em Spring Boot, cada um uma aplicação independente, com build Gradle, porta e API REST próprios. Os dois desafios não se relacionam: o código, os bancos de competências e o modo do frontend são separados.

| Microsserviço | Pasta | Porta | Banco | O que faz |
| --- | --- | --- | --- | --- |
| Núcleo | `microsservicos-spring/nucleo` | 8086 | `linketinder` | candidatos, empresas, vagas, recrutadores, login, curtidas e match |
| Competências | `microsservicos-spring/competencias` | 8087 | `linketinder_competencias` | CRUD de competências e competências do candidato e da vaga |

Decisões da arquitetura:

- **Spring Boot 4.1.3 com Groovy 5.0.8 e JDK 25.** O Spring cuida do HTTP (Spring MVC), da injeção de dependência e da configuração.
- **JPA com Hibernate.** As tabelas viram entidades e os repositórios são interfaces do Spring Data JPA, com as consultas em JPQL por `@Query`. Só as gravações que ignoram repetição (`ON CONFLICT DO NOTHING`) e a criação do match continuam em SQL nativo. O schema continua nos scripts `.sql`: o Hibernate só confere na subida se as entidades batem com as tabelas (`ddl-auto: validate`) e não cria nada.
- **Banco isolado de competências.** O catálogo de competências e as ligações com candidatos (com o nível) e vagas ficam em `linketinder_competencias`. Como candidatos e vagas ficam em outro banco, essas ligações guardam só o id, sem FK.
- **Os MS conversam por HTTP.** O Núcleo chama o MS Competências para gravar as competências da vaga, trazê-las nas listagens de vagas e de candidatos e apagá-las quando exclui uma vaga ou um candidato. O MS Competências pergunta ao Núcleo (`HEAD /candidatos/{id}`) se um candidato existe. Se o outro MS estiver fora do ar, a resposta é `503`, e a gravação da vaga é desfeita.
- **Contrato HTTP dos MS Micronaut.** Para o frontend, o Núcleo responde as rotas de Usuários, Vagas e Curtidas, e o MS Competências as de Competências. **Pendência:** o desafio foi escrito sobre outra versão do MS Competências (com nível da competência e `POST /candidatos/{id}/competencias`); o MS Competências Micronaut deste repositório usa `POST /competencias` com `idCandidato` e `POST /competencias/catalogo`, então as rotas de competências ainda precisam ser alinhadas.

## Como executar

1. Deixe o PostgreSQL no ar com o banco `linketinder` e crie, uma única vez, o banco de competências:

   ```bash
   createdb -U postgres linketinder_competencias
   psql -U postgres -d linketinder_competencias -f database/LinketinderCompetencias.sql
   ```

   O script traz as mesmas competências da carga inicial do banco principal, ligadas aos candidatos 1 a 5 e às vagas 1 a 5. O que foi cadastrado depois pelo Micronaut fica no banco `linketinder` e não aparece no modo Spring.
2. Abra cada pasta de `microsservicos-spring/` em uma janela do IntelliJ e rode a classe `Aplicacao` do pacote, com `LINKETINDER_BANCO_SENHA=<sua-senha>` em *Environment variables*. Ou, pelo terminal, a partir de cada pasta:

   ```bash
   # Git Bash / Linux / macOS
   LINKETINDER_BANCO_SENHA=<sua-senha> ./gradlew bootRun
   ```

   ```powershell
   # PowerShell
   $env:LINKETINDER_BANCO_SENHA = "<sua-senha>"; .\gradlew.bat bootRun
   ```

3. Suba o frontend no modo Spring (`cd frontend-angular`, `npm run start:spring`) e abra `http://localhost:5173`.

A configuração vem de variáveis de ambiente:

| Variável | Padrão | Para que serve |
| --- | --- | --- |
| `LINKETINDER_BANCO_SENHA` | não tem | Senha do banco, a mesma para os dois MS. Sem ela o MS não sobe e a mensagem cita a variável |
| `LINKETINDER_BANCO_URL` | `jdbc:postgresql://localhost:5432/linketinder` | Banco do Núcleo |
| `LINKETINDER_COMPETENCIAS_BANCO_URL` | `jdbc:postgresql://localhost:5432/linketinder_competencias` | Banco do MS Competências |
| `LINKETINDER_BANCO_USUARIO` | `postgres` | Usuário dos dois bancos |
| `LINKETINDER_SPRING_NUCLEO_PORTA`, `LINKETINDER_SPRING_COMPETENCIAS_PORTA` | 8086 e 8087 | Porta de cada MS |
| `LINKETINDER_SPRING_NUCLEO_URL`, `LINKETINDER_SPRING_COMPETENCIAS_URL` | `http://localhost:8086` e `http://localhost:8087` | Endereço que um MS usa para chamar o outro |
| `LINKETINDER_FRONTEND_ORIGEM` | `http://localhost:5173` | Única origem liberada pelo CORS |

No frontend, o modo `spring` usa as portas 8086 e 8087, definidas em `src/environments/environment.spring.ts`. O `npm start` continua apontando para os MS Micronaut.

## Rotas

O formato dos erros é o dos MS Micronaut: `{"erro": "<mensagem>"}` com `400`, `401`, `404`, `405` (com `Allow`), `409` e `500`, mais `503` quando o outro MS está fora do ar.

**MS Núcleo (8086)** responde as mesmas rotas, corpos e respostas dos MS Usuários, Vagas e Curtidas do Micronaut (tabelas acima): `/candidatos`, `/empresas`, `/login`, `/recrutadores`, `/vagas`, `/recrutadores/{id}/vagas` e `/curtidas`. A rota a mais é interna:

| Método e rota | O que faz | Resposta |
| --- | --- | --- |
| `HEAD /candidatos/{id}` | confere se o candidato existe, para o MS Competências | `200` ou `404`, sem corpo |

**MS Competências (8087)** responde as rotas do MS Competências do Micronaut (`/competencias` e `/candidatos/{id}/competencias`) e mais estas, usadas pelo Núcleo:

| Método e rota | O que faz | Resposta |
| --- | --- | --- |
| `PUT /vagas/{id}/competencias` | `{"competencias": ["Java", "SQL"]}`: substitui as competências da vaga, criando as inéditas | `200` com `{id, competencias}` |
| `GET /vagas/competencias?ids=1,2` | competências de várias vagas | `[{id, competencias}]`, um item por id pedido |
| `DELETE /vagas/{id}/competencias` | apaga as competências da vaga | `204` |
| `GET /candidatos/competencias?ids=1,2` | competências de vários candidatos | `[{id, competencias: [{nome, nivel}]}]` |
| `DELETE /candidatos/{id}/competencias` | apaga as competências do candidato | `204` |

## Testes

Cada MS tem a própria suíte Spock, que roda sem banco:

```bash
cd microsservicos-spring/nucleo        # ou competencias
./gradlew test
```

Os services são testados com `Mock` dos repositórios e do cliente HTTP do outro MS, e os controllers pelo `MockMvc`, com o mesmo tratador de erros da aplicação. Os clientes HTTP são testados com o `MockRestServiceServer`. O `AplicacaoSpec` sobe a aplicação inteira sem banco (perfil `test`, com o Hibernate impedido de abrir conexão): se um mapeamento JPA ou uma consulta JPQL estiver errada, o contexto não sobe. O SQL nativo e o comportamento contra o PostgreSQL dependem de conferência manual.

# Microsserviço de e-mails com Kafka

Desafio Kafka: os outros microsserviços falam com o frontend por API REST, e este rompe esse padrão. O **MS E-mails** (`microsservicos/ms-emails`, porta `8085`) é uma aplicação Micronaut à parte, sem tela e sem rotas, que recebe o trabalho por **mensageria com Apache Kafka**. Quando uma empresa cadastra uma vaga, cada candidato recebe um e-mail avisando que há uma vaga nova.

```
frontend --POST /vagas--> MS Vagas --grava--> PostgreSQL
                             |
                             +--publica--> Kafka, tópico "vagas-criadas"
                                                 |
                                   MS E-mails <--+  (grupo "ms-emails")
                                       |  lê os e-mails de "candidatos" no PostgreSQL
                                       +--SMTP--> Mailpit (um e-mail por candidato)
```

1. O frontend envia o `POST /vagas` ao MS Vagas, que grava a vaga e as competências dela.
2. Depois de gravar, o MS Vagas publica no tópico `vagas-criadas` uma mensagem JSON, com chave igual ao `id` da vaga:

   ```json
   {"id": 12, "nome": "Vaga Exemplo", "descricao": "Vaga inventada", "competencias": ["Java", "SQL"],
    "estado": "MS", "cidade": "Campo Grande", "dataHoraCriacao": "2026-11-21T14:05:30.123-04:00"}
   ```

   A mensagem não leva nada da empresa, porque antes do match o candidato não pode saber de quem é a vaga (Princípio do Anonimato). Se o Kafka estiver fora do ar, a vaga é gravada do mesmo jeito, o `POST /vagas` responde `201` em até uns 3 segundos e a falha fica só no log.
3. O MS E-mails consome a mensagem, lê do banco os e-mails de todos os candidatos e envia um e-mail para cada um, com um destinatário só. O e-mail tem o assunto `Nova vaga no Linketinder: <nome da vaga>`, um texto padrão e o nome, a descrição, as competências, o local e a data e hora da vaga. Se o MS E-mails estiver fora do ar, a mensagem espera no tópico e é consumida quando ele voltar.

## Recursos utilizados

- `micronaut-kafka` 6.2.0 (`kafka-clients` 4.3.1): `@KafkaClient` no MS Vagas e `@KafkaListener` no MS E-mails
- `micronaut-email-javamail` 3.2.0 com o Jakarta Mail do Eclipse Angus, para o envio por SMTP
- Kafka 4.2.0 em modo KRaft (sem Zookeeper) e Mailpit v1.28.0, que recebe os e-mails e mostra numa caixa de entrada web sem entregá-los a ninguém, os dois pelo `microsservicos/docker-compose.yml`

## Como executar

1. Suba o Kafka e o Mailpit, a partir de `microsservicos/` (exige Docker com o plugin `docker compose` e o `microsservicos/.env` com a senha do banco):

   ```bash
   docker compose up -d kafka mailpit
   ```

   Para subir também o banco e os microsserviços em containers, veja [Execução com Docker](#execução-com-docker).

   O Kafka fica em `localhost:9092`, o SMTP do Mailpit em `localhost:1025` e a caixa de entrada em `http://localhost:8025`. As portas só aceitam conexões da própria máquina.
2. Suba o MS Vagas e o MS E-mails como os outros microsserviços (janela própria do IntelliJ ou `LINKETINDER_BANCO_SENHA=<sua-senha> ./gradlew run` na pasta de cada um). O `microsservicos/iniciar.sh` sobe os cinco microsserviços Micronaut de uma vez.
3. Cadastre uma vaga pelo site (ou pelo `curl` do `POST /vagas`) e abra `http://localhost:8025`: chega um e-mail por candidato.

Para ver a mensagem que o MS Vagas publicou:

```bash
docker compose exec kafka /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 \
  --topic vagas-criadas --from-beginning --property print.key=true
```

| Variável | Padrão | Para que serve |
| --- | --- | --- |
| `LINKETINDER_KAFKA_SERVIDORES` | `localhost:9092` | Endereço do Kafka (MS Vagas e MS E-mails) |
| `LINKETINDER_SMTP_HOST` | `localhost` | Servidor SMTP do MS E-mails |
| `LINKETINDER_SMTP_PORTA` | `1025` | Porta do SMTP |
| `LINKETINDER_EMAIL_REMETENTE` | `nao-responda@linketinder.example.com` | Remetente dos e-mails |
| `LINKETINDER_BANCO_SENHA` e as outras do banco | como nos outros microsserviços | O MS E-mails lê a tabela `candidatos` |

> **Atenção:** a carga inicial do banco tem e-mails `@gmail.com`, que podem ser de pessoas reais. Com o SMTP padrão, os e-mails ficam no Mailpit e nada sai da máquina. Não aponte o SMTP para um provedor de verdade sem trocar esses endereços.

O log do MS E-mails mostra só o `id` da vaga e quantos e-mails foram enviados e quantos falharam (`Vaga 12 notificada: 7 e-mails enviados, 0 falhas`), nunca os endereços.

## Testes

```bash
cd microsservicos/ms-emails     # ou ms-vagas
./gradlew test
```

Os testes rodam sem Kafka, sem SMTP e sem banco: o Kafka fica desligado no `application-test.yml`, e o publicador, o consumidor, o texto do e-mail, a contagem e o envio são testados com mocks das interfaces. A ida e volta pelo Kafka e a entrega no Mailpit são conferidas à mão com o `docker-compose` no ar.

# Execução com Docker

Desafio Docker: os cinco microsserviços Micronaut e as dependências deles rodam em containers, sem nenhuma funcionalidade nova. Antes, cada microsserviço subia numa janela do IntelliJ (ou pelo `iniciar.sh`) e o banco era o PostgreSQL instalado na máquina. Agora um único `docker compose up` constrói as imagens e sobe a aplicação inteira.

```
                 host (127.0.0.1)                     rede do compose
frontend (5173) -------HTTP--> 8081 ---> ms-usuarios     --+
                                8082 ---> ms-competencias --+
                                8083 ---> ms-vagas -------- +--> postgres:5432  (host 5433)
                                8084 ---> ms-curtidas ------+
                                8085 ---> ms-emails --------+
                                            ms-vagas  --publica--> kafka:29092  (host 9092)
                                            ms-emails <--consome-- kafka:29092
                                            ms-emails --SMTP-----> mailpit:1025 (caixa em 8025)
```

| Serviço | Imagem | Porta no host | Porta no container |
| --- | --- | --- | --- |
| `ms-usuarios` | `linketinder/ms-usuarios:1.0` (construída do `Dockerfile` da pasta) | `8081` | `8081` |
| `ms-competencias` | `linketinder/ms-competencias:1.0` | `8082` | `8082` |
| `ms-vagas` | `linketinder/ms-vagas:1.0` | `8083` | `8083` |
| `ms-curtidas` | `linketinder/ms-curtidas:1.0` | `8084` | `8084` |
| `ms-emails` | `linketinder/ms-emails:1.0` | `8085` | `8085` |
| `postgres` | `postgres:17.6` | `5433` | `5432` |
| `kafka` | `apache/kafka:4.2.0` | `9092` | `9092` (host) e `29092` (containers) |
| `mailpit` | `axllent/mailpit:v1.28.0` | `1025` e `8025` | `1025` e `8025` |

Todas as portas só aceitam conexões da própria máquina. O frontend não mudou: os microsserviços continuam nas portas que ele já usa.

## Recursos utilizados

- Um `Dockerfile` em cada `microsservicos/ms-*`, em dois estágios: o Gradle compila com o JDK 25 (`eclipse-temurin:25-jdk`) e a imagem final leva só o JRE 25 (`eclipse-temurin:25-jre`) e a aplicação, rodando com um usuário sem privilégio.
- `microsservicos/docker-compose.yml` com os oito serviços, a ordem de subida por `healthcheck` (os microsserviços esperam o banco, e os de vagas e de e-mails também o Kafka) e um volume para os dados do banco.
- O banco é criado pelo próprio container do PostgreSQL, que roda o `database/Linketinder.sql` na primeira subida.

## Como executar

1. Instale o Docker com o plugin `docker compose` e coloque seu usuário no grupo `docker` (no Ubuntu: `sudo apt install docker-compose-v2` e `sudo usermod -aG docker $USER`, depois saia e entre de novo na sessão).
2. Crie o arquivo `microsservicos/.env`, que não vai para o git, com a senha do banco do container:

   ```
   LINKETINDER_BANCO_SENHA=<sua-senha>
   ```

3. Na pasta `microsservicos/`, construa as imagens e suba tudo:

   ```bash
   docker compose up -d --build
   docker compose ps          # postgres e kafka "healthy" e os cinco microsserviços "running"
   ```

   A primeira construção baixa o Gradle e as dependências e leva alguns minutos.

   O `.env` aceita também `LINKETINDER_FUSO_HORARIO` (padrão `America/Sao_Paulo`), o fuso em que o MS Vagas gera a data e hora mostrada no e-mail de vaga nova, e `LINKETINDER_FRONTEND_ORIGEM` e `LINKETINDER_EMAIL_REMETENTE`, com os mesmos padrões de fora do Docker.
4. Suba o frontend como sempre (`npm start` em `frontend-angular/`) e abra `http://localhost:5173`. Os e-mails de vaga nova aparecem em `http://localhost:8025`.

Outros comandos úteis:

```bash
docker compose logs -f ms-vagas ms-emails             # log de um ou mais serviços
docker compose up -d --build ms-vagas                 # reconstrói e reinicia um microsserviço só
docker compose down                                   # para tudo; os dados do banco ficam no volume
docker compose down -v                                # para tudo e apaga o banco (a próxima subida roda o script de novo)
docker image ls "linketinder/*"                       # as imagens geradas
```

O compose e o `iniciar.sh` usam as mesmas portas: rode um ou outro. O `psql` do host chega ao banco do container por `psql -h localhost -p 5433 -U postgres -d linketinder`.

## Testes

Os testes de cada microsserviço continuam rodando pelo Gradle e pelo Jenkins, sem Docker e sem banco; a construção das imagens não roda os testes. A subida pelo compose é conferida à mão: cadastrar uma vaga pelo site e ver os e-mails chegarem ao Mailpit.

# Frontend em Angular

Desafio Angular: o site refeito em **Angular 21**, na pasta `frontend-angular/`, ao lado do `frontend/`, que continuou funcionando até ser removido, depois do desafio CEP. Ele chama os mesmos microsserviços, com o mesmo contrato, e faz tudo o que o `frontend/` faz, mais dois perfis novos:

- **Perfil do candidato:** os dados do candidato e a lista de todas as vagas, com o índice de afinidade e sem a empresa. A fila de curtir/passar continua numa tela própria.
- **Perfil da empresa:** as vagas da empresa, a lista anônima de todos os candidatos (só `Candidato <id>`, formação, descrição e competências) e o gráfico de candidatos por competência. A fila de candidatos de cada vaga abre a partir da vaga.

Até o match, cada lado continua vendo só o que o Princípio do Anonimato permite: o candidato não vê a empresa, e a empresa e o recrutador não veem nome, e-mail, CPF ou outros dados pessoais do candidato. A spec e o plano estão em `docs/specs/frontend-angular/`.

| Rota | Quem acessa | Tela |
| --- | --- | --- |
| `/` | deslogado | Escolha entre candidato, empresa e recrutador |
| `/login/:tipo` | deslogado | Login do perfil |
| `/cadastro/candidato`, `/cadastro/empresa` | deslogado | Cadastros |
| `/candidato/perfil` | candidato | Perfil do candidato com a lista de vagas |
| `/candidato/competencias` | candidato | Inserção de competências |
| `/candidato/vagas` | candidato | Fila de vagas (curtir/passar) |
| `/empresa/perfil` | empresa | Perfil da empresa: vagas, candidatos e gráfico |
| `/empresa/vagas/nova` | empresa | Cadastro de vaga |
| `/empresa/recrutadores` | empresa | Recrutadores e atribuição de vagas |
| `/recrutador/vagas` | recrutador | Vagas atribuídas ao recrutador |
| `/vagas/:id/candidatos` | empresa, recrutador | Fila de candidatos da vaga (curtir/passar) |

Quem abre uma rota de outro perfil volta para a própria página inicial, e quem não está logado vai para o login do perfil da rota.

Nos cadastros de candidato e de empresa, o Angular busca o endereço pelo CEP (ver [Endereço pelo CEP com o ViaCEP](#endereço-pelo-cep-com-o-viacep)).

## Recursos utilizados

- Angular 21 com componentes standalone, signals, formulários reativos, Router e `HttpClient`.
- Chart.js, instalado pelo npm, para o gráfico do perfil da empresa.
- Vitest, pelo `ng test`, para os testes unitários.
- O estilo do antigo `frontend/style.css`, portado como estilo global.

## Como executar

1. Suba os microsserviços Micronaut (pelo Docker, na seção [Execução com Docker](#execução-com-docker), ou pelo `iniciar.sh`).
2. Instale as dependências uma vez. O projeto precisa do Node 22 e do npm 11; se o npm da máquina for mais antigo, use o npm 11 só para instalar:

   ```bash
   cd frontend-angular
   npx -y npm@11 install      # ou npm install, com um npm 11 no sistema
   ```

3. Suba o site e abra `http://localhost:5173`:

   ```bash
   npm start                  # fala com os microsserviços Micronaut (8081 a 8084)
   npm run start:spring       # fala com os microsserviços Spring (8086 e 8087)
   ```

O `frontend-angular/` usa a porta 5173, a única liberada no CORS dos microsserviços. As URLs dos microsserviços ficam em `src/environments/environment.ts` e `environment.spring.ts`. No modo Spring, as telas de competências ainda não funcionam, pela pendência de rotas de competências (ver [Backend em microsserviços com Spring](#backend-em-microsserviços-com-spring)).

## Testes

```bash
cd frontend-angular
npm test -- --watch=false   # testes unitários, sem navegador e sem backend
npm run build               # checagem de tipos e build de produção
```

Os testes cobrem a camada de API (endereço, método, corpo e mensagens de erro de cada chamada), as conversões que escondem os dados proibidos, a sessão, a proteção das rotas, o índice de afinidade, o gráfico e a validação dos formulários. As telas são conferidas à mão no navegador, com os microsserviços no ar.

# Documentação das APIs com Swagger

As APIs REST dos quatro microsserviços Micronaut estão documentadas em um só arquivo OpenAPI 3, `microsservicos/docs-api/openapi.yaml`, escrito à mão a partir dos controllers, sem dependência nova nos microsserviços. O MS E-mails fica de fora porque não tem rotas.

- **Servidores:** o campo `servers` traz a base de cada microsserviço (`8081` a `8084`), e cada rota declara o servidor do microsserviço dela.
- **Grupos (tags):** Login, Candidatos, Empresas e Recrutadores (MS Usuários), Competências, Vagas e Curtidas.
- **Cada rota** tem o corpo esperado, com campos obrigatórios, tamanhos e formatos, a resposta de sucesso e as respostas de erro no formato `{"erro": "mensagem"}`.

## Como visualizar

A pasta tem um `index.html` que carrega o Swagger UI por CDN. Ele precisa ser servido por HTTP (aberto direto como arquivo, o navegador não deixa ler o YAML):

```bash
cd microsservicos/docs-api
python3 -m http.server 8090
```

Abra `http://localhost:8090`. Outra opção é colar o conteúdo do `openapi.yaml` no [Swagger Editor](https://editor.swagger.io).

**Try it out:** os microsserviços só aceitam chamadas do navegador vindas de uma origem, a do frontend (`http://localhost:5173`). Vinda do Swagger UI na porta 8090, a chamada recebe `403`. Para testar pelo Swagger UI, suba os microsserviços com `LINKETINDER_FRONTEND_ORIGEM=http://localhost:8090` (no ambiente do `iniciar.sh` ou no `microsservicos/.env` do Docker); enquanto isso, o site fica bloqueado. Pelo `curl`, sem cabeçalho `Origin`, não há essa restrição.

# Endereço pelo CEP com o ViaCEP

Desafio CEP: nos cadastros de candidato e de empresa do **Angular** (`frontend-angular/`), o endereço é preenchido sozinho a partir do CEP, pela API REST pública do [ViaCEP](https://viacep.com.br/). Tudo acontece no navegador: nenhum microsserviço, rota ou tabela mudou. A feature não tem spec commitada: as regras estão no `AGENTS.md` (seção "Endereço pelo CEP") e as tarefas no `CHANGELOG.md`.

Como funciona:

1. Abaixo do CEP, os cadastros mostram os campos **Endereço, Número, Bairro, Cidade e Estado**.
2. Com o CEP em formato errado (por exemplo, `69921-00a`), a tela mostra `O campo CEP deve ter 8 dígitos, só os dígitos ou no formato 00000-000.` e nem consulta o ViaCEP.
3. Com o formato certo (`75390-596` ou `75390596`), a tela consulta `https://viacep.com.br/ws/75390596/json/`, mostra `Buscando endereço...` e, com a resposta, preenche Endereço, Bairro, Cidade e Estado. Se o País estiver vazio, ele vira `Brasil`. O **Número** fica com a pessoa, porque o ViaCEP não o devolve.
4. Com um CEP que não existe (por exemplo, `99999-999`), a tela mostra `CEP não encontrado. Confira o número digitado.` e não deixa enviar até o CEP ser corrigido.
5. Se o ViaCEP estiver fora do ar ou demorar mais de 5 segundos, a tela avisa `Não foi possível consultar o CEP agora. Preencha o endereço manualmente.` e deixa enviar.

Os campos de endereço servem para a pessoa conferir e continuam editáveis, mas **não são salvos**: o cadastro envia ao MS Usuários os mesmos campos de antes (o CEP e o país entre eles). O ViaCEP recebe só os 8 dígitos do CEP, sem nenhum outro dado de quem está se cadastrando.

Exemplo (caso de uso da empresa CatchCat): o CEP `75390-596` preenche **Rua 1 A, Conjunto Sol Dourado, Trindade/GO**. O CEP `69921-000`, do caso de uso do candidato no enunciado, não existe no ViaCEP (conferido em 2026-12-15) e por isso é tratado como CEP inexistente.

## Recursos utilizados

- API REST do [ViaCEP](https://viacep.com.br/) (`GET /ws/{cep}/json/`), chamada pelo `HttpClient` do Angular, sem dependência nova.
- RxJS (`switchMap` e `timeout`), para valer só o último CEP digitado e desistir depois de 5 segundos.

## Como executar

Como no [Frontend em Angular](#frontend-em-angular): `npm start` (ou `npm run start:spring`) em `frontend-angular/` e abrir `http://localhost:5173/cadastro/candidato` ou `/cadastro/empresa`. A busca precisa de internet; os microsserviços só são necessários para concluir o cadastro.

## Testes

```bash
cd frontend-angular
npm test -- --watch=false
```

Os testes cobrem a consulta ao ViaCEP (URL, CEP encontrado, inexistente, falha de rede e tempo limite) e a regra do formulário (preenchimento, país, bloqueio do envio e descarte da consulta anterior), sem rede e sem backend. As telas são conferidas à mão no navegador.

# Validação dos formulários com Regex

Desafio Regex: todos os formulários do **Angular** (`frontend-angular/`) validam os dados com **expressões regulares em TypeScript** e avisam, abaixo do campo, quando um dado está inconsistente. Enquanto houver um campo inválido, o formulário não é enviado. A validação acontece só no navegador: nenhum microsserviço, rota ou tabela mudou. A spec e o plano estão em `docs/specs/validacao-com-regex/`.

O que cada formulário valida:

| Formulário | Campos validados por regex |
| --- | --- |
| Cadastro do candidato | nome, sobrenome, e-mail, CPF, país, CEP, **telefone** e **LinkedIn** |
| Cadastro da empresa | nome, e-mail, CNPJ, país e CEP |
| Cadastro de vaga | estado (uma das 27 siglas), cidade e competências |
| Competências do candidato | competências digitadas |
| Recrutadores | nome, e-mail e CPF |
| Login | e-mail |

Exemplos:

- **Nome de pessoa:** aceita `Ana-Clara` e `D'Ávila`; recusa `Ana2` e `Ana  Clara` (dois espaços), com `O campo Nome deve ter só letras, separadas por um espaço, hífen ou apóstrofo.`
- **Telefone:** aceita `(11) 91234-5678`, `11912345678` e `(11) 3456-7890`; recusa `1234-5678` (sem DDD).
- **LinkedIn:** aceita `https://www.linkedin.com/in/seu-perfil` (também sem `https://` ou `www.`); recusa página de empresa (`/company/`) e endereço com parâmetros.
- **Tags:** as tags pré-padronizadas são as competências. Cada item aceita letras, números, espaços e `+ # . / -`, como `C++`, `C#`, `UI/UX` e `.NET`; `<script>` ou `***` são recusados.

Telefone e LinkedIn são opcionais e **não são salvos**: como o endereço do CEP, servem só na tela, e o cadastro envia ao MS Usuários os mesmos campos de antes. As mensagens de erro citam o campo e o formato esperado, sem repetir o que foi digitado.

## Recursos utilizados

- `RegExp` do TypeScript, com a flag `u` e a classe `\p{L}` para aceitar letras acentuadas.
- Validadores do Reactive Forms do Angular (`ValidatorFn`), um por formato, em `src/app/formularios/validadores.ts`.

## Como executar

Como no [Frontend em Angular](#frontend-em-angular): `npm start` em `frontend-angular/` e abrir os cadastros (`/cadastro/candidato`, `/cadastro/empresa`). As mensagens aparecem sem os microsserviços no ar; eles só são necessários para concluir o cadastro.

## Testes

```bash
cd frontend-angular
npm test -- --watch=false
```

Os testes cobrem cada regex com exemplos aceitos e recusados, as mensagens de erro e o grupo de telefone e LinkedIn, sem navegador e sem backend. As telas são conferidas à mão no navegador.
