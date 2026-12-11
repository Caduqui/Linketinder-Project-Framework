# Plano de implementação: frontend-angular

Implementa `docs/specs/frontend-angular/spec.md`. Situação: aprovado pelo autor em 2026-12-09. Os códigos `RN-xx`, `CA-xx` e `P-xx` são as regras, os critérios de aceite e as premissas confirmadas da spec.

Ponto de partida: branch `feature/angular`, criada a partir de `main` em `7083d8b` (merge do desafio Docker). Ela já contém os MS Micronaut e o `frontend/` atual, de que a feature depende.

## Decisões de implementação

| Tema | Decisão |
| --- | --- |
| Versões | Angular CLI e framework **21.2.x**, TypeScript ~5.9 (o que o CLI 21 fixa), Vitest 4 com jsdom (padrão do `ng test` no Angular 21) e `chart.js` ^4.5. Conferido no Node 22.22.1 da máquina |
| Instalação | O npm 9.2.0 da distro falha ao resolver as *peer dependencies* do Angular 21 (`Cannot read properties of null (reading 'edgesOut')`). A instalação usa `npx -y npm@11 install`. Os `npm start`, `npm test` e `npm run build` funcionam com o npm do sistema. O `package-lock.json` gerado pelo npm 11 vai para o repositório |
| Criação | `ng new frontend-angular --routing --style=css --ssr=false --zoneless --skip-git --skip-install` em `Linketinder-Project-main/`, seguido da instalação com o npm 11 |
| Mudança de estado | Aplicação *zoneless* (padrão do Angular 21): o estado dos componentes fica em `signal`/`computed`. Chamadas HTTP são `Observable` assinados no componente (`subscribe`), com `takeUntilDestroyed` onde a tela pode ser deixada antes da resposta |
| Camada HTTP | `api/cliente-api.ts` é o **único** que usa `HttpClient`. Ele monta a URL pelo MS (`environment`), faz a requisição e traduz falhas em `ErroApi` (RN-05) com `catchError`. Há um service por MS (`UsuariosApi`, `RecrutadoresApi`, `CompetenciasApi`, `VagasApi`, `CurtidasApi`), com um método por endpoint, que usam o `ClienteApi` |
| Anonimato no código | `api/conversoes.ts` converte `Candidato` em `CandidatoAnonimo` e `Vaga` em `VagaParaCandidato`. `UsuariosApi.listarCandidatosAnonimos()` e `VagasApi.listarVagasParaCandidato()` já devolvem os tipos reduzidos (RN-22). As telas da empresa e do recrutador nunca importam `Candidato` |
| Formulários | *Reactive Forms* com `FormGroup` tipado. Os validadores próprios ficam em `formularios/validadores.ts` e as mensagens por campo em `formularios/mensagens-de-erro.ts`. As mensagens citam o campo e nunca o valor. O valor enviado é lido por uma função que apara tudo menos a senha |
| Mensagens | `MensagemService` (signal) com `mostrar(texto, tipo)`, `limpar()` e `mostrarDepoisDeNavegar(texto)` (P-06): a mensagem aparece na tela de destino e some na navegação seguinte. Um componente `<app-mensagem>` no `App` a exibe com `role="alert"` |
| Ambientes | `src/environments/environment.ts` (Micronaut) e `environment.spring.ts` (P-02), trocados por `fileReplacements` nas configurações `spring` de `build` e `serve`. Scripts `start` e `start:spring` no `package.json` |
| Porta | `angular.json` → `serve.options.port: 5173` (RN-04) |
| Estilo | O `frontend/style.css` vira `src/styles.css`. As regras usadas por uma tela só vão para o CSS do componente dela. Os nomes de classe atuais são mantidos onde fizer sentido, para reaproveitar o CSS |
| Testes | Specs `*.spec.ts` ao lado do arquivo testado, com nomes em português (`it('traduz falha de conexão na mensagem do serviço', ...)`). HTTP com `provideHttpClientTesting` e `HttpTestingController`; guards com `TestBed.runInInjectionContext`; funções puras sem `TestBed`. Componentes sem teste (spec, RN-23); o `app.spec.ts` gerado pelo CLI é apagado |
| Convenções | Nomes de arquivos, classes, funções e testes em português. Arquivos no padrão do CLI 21 (`home.ts`, `home.html`, `home.css`, sem o sufixo `.component`). Classes com o comentário `@author Guilherme Lima Conte`, como no `frontend/`. Sem `[innerHTML]` (RN-09) |
| Banco e backend | Sem mudança |
| Ordem | A base sem tela vem primeiro (projeto, API, sessão, regras, validadores), cada parte com teste escrito antes. Depois vêm as telas, uma por tarefa ou em pares pequenos |
| Commits | Um por tarefa, feito **pelo autor** depois de validar a tarefa (decidido em 2026-12-09). O agente não commita; ao fim de cada tarefa, deixa as mudanças no working tree e sugere a mensagem no estilo do histórico: `feat (frontend-angular): <o que mudou>`, ou `docs (frontend-angular): ...` na última tarefa |

## Estrutura ao final

```
frontend-angular/
  angular.json            port 5173, configurações development, production e spring
  package.json            scripts start, start:spring, build, test
  package-lock.json
  tsconfig.json, tsconfig.app.json, tsconfig.spec.json
  .gitignore              o do CLI + .env
  public/favicon.ico
  public/icones/          curtir.png e passar.png (Flaticon), copiados do frontend/assets
  src/
    testes/dados-ficticios.ts   dados fictícios dos testes (fora do build da aplicação)
    index.html, main.ts, styles.css
    environments/
      environment.ts          URLs Micronaut 8081–8084 e nomes dos serviços
      environment.spring.ts   Núcleo 8086 e Competências 8087
    app/
      app.ts, app.html, app.css, app.config.ts, app.routes.ts
      modelos/
        candidato.ts, empresa.ts, recrutador.ts, vaga.ts, competencia.ts, sessao.ts, curtida.ts
      api/
        erro-api.ts, cliente-api.ts (+ .spec.ts)
        usuarios-api.ts, recrutadores-api.ts, competencias-api.ts, vagas-api.ts, curtidas-api.ts (+ .spec.ts cada)
        conversoes.ts (+ .spec.ts)
      sessao/
        sessao.service.ts (+ .spec.ts)
        guards.ts (+ .spec.ts)        somenteDeslogado, perfilExigido(...)
        paginas-iniciais.ts           página inicial por perfil
      regras/
        afinidade.ts (+ .spec.ts)                calcular, ordenar com sorteio, ordenar por id
        competencias-escolhidas.ts (+ .spec.ts)  junção marcadas + digitadas (RN-13), separar por vírgula
        contagem-de-competencias.ts (+ .spec.ts) dados do gráfico (RN-17, P-04)
      formularios/
        validadores.ts (+ .spec.ts)
        mensagens-de-erro.ts (+ .spec.ts)
        valores-do-formulario.ts (+ .spec.ts)    apara campos, menos a senha
        campos.ts                                campoDeTexto(...validadores)
      compartilhado/
        cabecalho/        menu por perfil, "Logado como", Sair
        mensagem/         mensagem.service.ts (+ .spec.ts) e o componente
        erro-de-campo/    mostra o erro de um FormControl tocado
        card/             título + linhas rótulo/valor ("Não informado" quando vazio)
        fila-de-cards/    um card por vez, afinidade, Curtir e Passar
        grafico-competencias/  canvas com Chart.js
      telas/
        home/, login/, cadastro-candidato/, cadastro-empresa/, competencias/,
        perfil-candidato/, fila-de-vagas/, cadastro-vaga/, perfil-empresa/,
        vagas-recrutador/, candidatos-da-vaga/, recrutadores/
docs/specs/frontend-angular/spec.md, plano.md
AGENTS.md, README.md, CHANGELOG.md
```

## Como rodar os testes

```bash
cd frontend-angular
npx -y npm@11 install          # uma vez (o npm 9.2.0 da distro não instala o Angular 21)
npm test -- --watch=false      # ng test: Vitest + jsdom, sem navegador e sem backend
npm run build                  # checagem de tipos e build de produção
npm start                      # ng serve em http://localhost:5173 (MS Micronaut)
npm run start:spring           # o mesmo, falando com os MS Spring
```

Os comandos foram conferidos num projeto descartável do CLI 21.2.32 no Node 22.22.1: `ng test` com 2 testes passando, `ng build` sem erro e `ng serve --port 5173` respondendo 200 em uma rota interna.

Os testes cobrem `ClienteApi` e os services de API (URL, método, corpo e tradução de erros), conversões, sessão, guards, afinidade, competências escolhidas, contagem do gráfico, validadores, mensagens de erro e `MensagemService`. Dependem de conferência manual no navegador, com os MS no ar: todos os componentes, o desenho do Chart.js, a navegação real entre rotas e o modo `spring`. Cadastros feitos na conferência usam dados fictícios (e-mails `@example.com`) e são apagados ao final (por `DELETE` na API ou no banco).

## Tarefas

### 1. Projeto Angular criado e configurado

- **O que:**
  - criar `frontend-angular/` com o CLI 21 e instalar com o npm 11;
  - porta 5173 e configuração `spring` com `fileReplacements` em `build` e `serve`;
  - environments com as URLs e os nomes dos serviços (RN-03, P-02);
  - scripts `start:spring` e `test`;
  - `.env` no `.gitignore`;
  - `App` reduzido a `<router-outlet />`, sem a página de exemplo do CLI;
  - apagar o `app.spec.ts` e o `README.md` gerados (RN-01, RN-04).
- **Arquivos:** criados: `frontend-angular/` inteiro (saída do CLI), `src/environments/environment.ts`, `src/environments/environment.spring.ts`; alterados: `angular.json`, `package.json`, `.gitignore`, `src/app/app.html`, `src/app/app.ts`.
- **Testes:** nenhum novo; a tarefa entrega a infraestrutura.
- **Validação:**
  - `npm run build` e `npm run build -- --configuration spring` sem erro;
  - `npm test -- --watch=false` roda (sem specs, sai com "No test files found" ou equivalente; registrar a saída);
  - `npm start` abre em `http://localhost:5173` com a página vazia (CA-01, parte);
  - `git status` mostra só `frontend-angular/` e os documentos.
- **Anonimato:** não exibe dados de candidato, empresa ou vaga.
- **CHANGELOG:** Adicionado — Projeto Angular 21 em `frontend-angular/`, na porta 5173, com as configurações Micronaut (padrão) e `spring` (spec `frontend-angular`, tarefa 1).
- **Situação:** concluída (conferida e commitada pelo autor). `ng build` e `ng build --configuration production,spring` sem erro; `ng test` sai com `No tests found matching the following patterns` (esperado, sem specs); `npm start` responde 200 em `http://localhost:5173/qualquer/rota` com o `index.html`. A troca de environment do modo `spring` só aparece no bundle a partir da tarefa 2, quando o `ClienteApi` passa a usá-lo (hoje o arquivo não é importado e sai do bundle).

### 2. Modelos, cliente HTTP e tradução de erros

- **O que:**
  - modelos do domínio e dos corpos da API, incluindo `CandidatoAnonimo` e `VagaParaCandidato`;
  - `ErroApi` com `status` e mensagem;
  - `ClienteApi` com `get`, `post` e `delete` por MS. Ele monta a URL pelo environment e traduz as falhas com `catchError` (RN-02, RN-03, RN-05):
    - status 0 → `Não foi possível conectar ao <serviço>. Verifique se ele está no ar.`;
    - corpo com `erro` → o texto do campo;
    - outro erro → `Erro inesperado do servidor (HTTP n)`;
  - `provideHttpClient()` no `app.config.ts`.
- **Arquivos:** criados: `src/app/modelos/*.ts`, `src/app/api/erro-api.ts`, `src/app/api/cliente-api.ts`, `src/app/api/cliente-api.spec.ts`; alterado: `src/app/app.config.ts`.
- **Testes (escritos antes):**
  - given `get('vagas', '/vagas')`, then a requisição vai para `http://localhost:8083/vagas` com `GET`;
  - given `post` com corpo, then o corpo vai como JSON;
  - given erro de rede (status 0) no MS de vagas, then `ErroApi` com status 0 e a mensagem do "serviço de vagas";
  - given `400` com `{"erro": "O campo 'nome' é obrigatório"}`, then `ErroApi(400, "O campo 'nome' é obrigatório")`;
  - given `500` sem corpo ou com corpo sem `erro`, then `Erro inesperado do servidor (HTTP 500)`;
  - given `204` sem corpo em `delete`, then completa sem erro.
- **Validação:** `npm test -- --watch=false` e `npm run build` (CA-12, parte).
- **Anonimato:** a mensagem de erro repete só o texto do MS, que nunca traz valor digitado (regra do backend); o cliente não registra nada no console.
- **CHANGELOG:** Adicionado — Cliente HTTP do Angular, que chama cada MS pela própria URL e traduz as falhas para as mensagens do frontend atual (spec `frontend-angular`, tarefa 2).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 6 testes, 0 falhas; `ng build` sem erro. A troca de environment do modo `spring` foi conferida rodando a mesma suíte com `--build-target=frontend-angular:build:development,spring`: a requisição de vagas foi para `http://localhost:8086/vagas` (e os 6 testes, que esperam as portas Micronaut, falharam como previsto).

### 3. Services de API e conversões anônimas

- **O que:** um service por MS, com um método por endpoint usado pelo frontend atual, cada um devolvendo `Observable` (RN-02). Mais `conversoes.ts` e os dois métodos que já devolvem os tipos reduzidos (RN-22).
  - **`UsuariosApi`:** `cadastrarCandidato`, `buscarCandidato`, `listarCandidatosAnonimos`, `cadastrarEmpresa`, `entrar` (login);
  - **`RecrutadoresApi`:** cadastrar, listar da empresa, excluir, listar vagas, atribuir vaga, remover vaga;
  - **`CompetenciasApi`:** listar, inserir (descarta o corpo da resposta);
  - **`VagasApi`:** cadastrar, `listarVagasParaCandidato`, listar da empresa;
  - **`CurtidasApi`:** curtir vaga, curtir candidato como empresa, curtir candidato como recrutador.
- **Arquivos:** criados: `src/app/api/{usuarios,recrutadores,competencias,vagas,curtidas}-api.ts` e specs, `src/app/api/conversoes.ts` e spec.
- **Testes (escritos antes):**
  - para cada método: given a chamada, then URL, método e corpo iguais aos do `api.ts` atual (por exemplo, `curtirCandidato(1, 2, 3)` → `POST :8084/curtidas` com `{tipo: "empresa", idEmpresa: 1, idCandidato: 2, idVaga: 3}`);
  - given um `Candidato` completo, when convertido, then o resultado tem só `id`, `formacao`, `descricao` e `competencias` (`Object.keys` exatos);
  - given uma `Vaga` com `empresa`, when convertida, then não tem a chave `empresa`;
  - given `listarCandidatosAnonimos()` com resposta completa, then o valor emitido não tem nome, e-mail, CPF etc.;
  - given `inserirCompetencias` com `201` e o perfil no corpo, then o valor emitido não traz os dados do candidato.
- **Validação:** `npm test -- --watch=false` e `npm run build` (CA-15, parte).
- **Anonimato:** prova por teste que os tipos reduzidos não carregam campos proibidos.
- **CHANGELOG:** Adicionado — Services de API do Angular para os MS Usuários, Competências, Vagas e Curtidas, com candidatos anônimos e vagas sem a empresa já na saída do service (spec `frontend-angular`, tarefa 3).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 26 testes em 7 arquivos, 0 falhas; `ng build` sem erro. Decisões além do plano: `listarEmpresas` do `api.ts` atual não foi portada (nenhuma tela a usa); os dados fictícios dos testes ficam em `src/testes/dados-ficticios.ts`, excluído do `tsconfig.app.json` e incluído no `tsconfig.spec.json`.

### 4. Sessão e guards de rota

- **O que:**
  - **`SessaoService`:**
    - `sessionStorage`, chave `usuariologado`, só com `tipo`, `id`, `nome` e `idEmpresa`;
    - `usuario` como `signal`, mais `iniciar`, `encerrar` e `usuarioDoTipo`;
    - JSON inválido é descartado;
  - **guards funcionais** `somenteDeslogado` e `perfilExigido(...perfis)`, com os redirecionamentos da RN-07;
  - **`PAGINA_INICIAL_POR_PERFIL`.**

  Atende RN-06 e RN-07.
- **Arquivos:** criados: `src/app/sessao/sessao.service.ts`, `guards.ts`, `paginas-iniciais.ts` e specs.
- **Testes (escritos antes):**
  - given `iniciar(usuario)`, then o `sessionStorage` guarda exatamente aqueles campos, e `usuario()` os devolve;
  - given um objeto com campo extra (por exemplo, `senha`) passado a `iniciar`, then ele não é gravado;
  - given JSON inválido no `sessionStorage`, then `usuario()` é `null` e a chave é removida;
  - given um candidato logado, when abre rota `perfilExigido('empresa')`, then `UrlTree` para `/candidato/perfil`;
  - given ninguém logado, when abre rota `perfilExigido('empresa', 'recrutador')`, then `/login/empresa`;
  - given alguém logado, when abre rota `somenteDeslogado`, then a página inicial do perfil;
  - given o perfil certo, then `true`.
- **Validação:** `npm test -- --watch=false` (CA-11).
- **Anonimato:** prova por teste que a sessão nunca guarda a senha nem outro campo.
- **CHANGELOG:** Adicionado — Sessão no `sessionStorage` e guards de rota por perfil no Angular, com os mesmos redirecionamentos do frontend atual (spec `frontend-angular`, tarefa 4).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 40 testes em 9 arquivos, 0 falhas; `ng build` sem erro. Decisão além do plano: uma sessão salva com JSON válido mas `tipo` desconhecido também é descartada, e a leitura do storage passa pelo mesmo filtro de campos da gravação.

### 5. Regras de apoio: afinidade, competências escolhidas e contagem do gráfico

- **O que:** funções puras em `regras/`:
  - `calcularAfinidade` (RN-21);
  - `ordenarPorAfinidade` com sorteio no empate (filas, RN-15 e RN-19);
  - `ordenarPorAfinidadeEId` (lista do perfil, P-03);
  - `separarPorVirgula` e `juntarCompetenciasEscolhidas`, com o nome do catálogo e sem repetidas ignorando caixa (RN-13);
  - `contarCandidatosPorCompetencia`, que junta grafias, usa a primeira grafia como rótulo e ordena por quantidade e depois alfabeticamente (RN-17, P-04).
- **Arquivos:** criados: `src/app/regras/afinidade.ts`, `competencias-escolhidas.ts`, `contagem-de-competencias.ts` e specs.
- **Testes (escritos antes):**
  - afinidade: `["java"]` × `["Java", "SQL"]` = 50; vaga sem competências = 0; espaços das pontas ignorados; arredondamento (1 de 3 = 33);
  - ordenação com sorteio: resultado em ordem decrescente de afinidade, com os mesmos itens;
  - ordenação por id: empate desfeito pelo `id` crescente;
  - competências: marcadas `["Java"]` + digitadas `" java , Docker,, "` com catálogo `[Java, Docker]` → `["Java", "Docker"]`; tudo vazio → `[]`;
  - contagem: o exemplo do CA-07 → `Java 2, Groovy 1, Python 1`; sem candidatos → lista vazia.
- **Validação:** `npm test -- --watch=false` (CA-07, CA-08 parte).
- **Anonimato:** a contagem devolve só nomes de competência e números.
- **CHANGELOG:** Adicionado — Regras do frontend Angular para o índice de afinidade, a junção das competências escolhidas e a contagem de candidatos por competência (spec `frontend-angular`, tarefa 5).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 60 testes em 12 arquivos, 0 falhas; `ng build` sem erro. Decisões além do plano: `ordenarPorAfinidade` aceita a função de sorteio como parâmetro opcional (padrão `Math.random`), para o teste do empate ser determinístico; `juntarCompetenciasEscolhidas` recebe o catálogo como lista de nomes; a contagem do gráfico conta cada candidato uma vez por competência, mesmo que ele a tenha com duas grafias, e ignora nomes vazios.

### 6. Validadores e mensagens dos formulários

- **O que:**
  - **validadores próprios:** `obrigatorioAparado`, `tamanhoMaximoAparado`, `formatoEmail`, `formatoCpf`, `formatoCnpj`, `formatoCep`, `dataExistenteNaoFutura`, `tamanhoDaSenha` (sem aparar), `exatamenteDuasLetras` e `competenciasAte50`, com os mesmos padrões do `ValidadorDeCadastro` e do `ValidadorDeRecrutador`;
  - **`mensagemDeErro(campo, erros)`**, que cita o campo e nunca o valor;
  - **`lerValoresAparados(form, camposSemAparar)`**.

  Atende RN-11, RN-12, RN-16 e RN-20.
- **Arquivos:** criados: `src/app/formularios/validadores.ts`, `mensagens-de-erro.ts`, `valores-do-formulario.ts` e specs.
- **Testes (escritos antes):**
  - CPF: `12345678901` e `123.456.789-01` válidos; `123`, `1234567890a` e `123.456.78901` inválidos. O mesmo esquema vale para CNPJ, CEP e e-mail;
  - data: hoje válida, amanhã inválida, `2025-02-30` inválida;
  - senha: `" 12345"` (6 com o espaço) válida, `"12345"` inválida, 51 caracteres inválida;
  - obrigatório: `"   "` inválido;
  - mensagem: given o erro de CPF com valor `999`, then o texto cita `CPF` e não contém `999` (CA-03);
  - valores: espaços das pontas saem de tudo, menos da senha.
- **Validação:** `npm test -- --watch=false` (CA-03).
- **Anonimato:** prova por teste que nenhuma mensagem repete o valor.
- **CHANGELOG:** Adicionado — Validadores dos formulários do Angular, que espelham as regras de cadastro dos MS e nunca repetem o valor digitado (spec `frontend-angular`, tarefa 6).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 95 testes em 15 arquivos, 0 falhas; `ng build` sem erro. Decisões além do plano: os validadores de formato e de tamanho deixam o campo vazio para o obrigatório (um erro por vez); a obrigatoriedade da senha fica com o `Validators.required` do Angular, sem aparar, e a mensagem trata `required` como obrigatório; `competenciasAte50` também recusa texto só com vírgulas (`semCompetencia`); `dataExistenteNaoFutura` recebe o "hoje" como parâmetro opcional para o teste e compara no fuso do navegador; `lerValoresAparados` tem a senha como campo sem aparar por padrão e lê também os campos desabilitados. A senha só com espaços passa no `ValidadorDeCadastro` e é recusada pelo `ValidadorDeRecrutador`: o formulário de recrutadores (tarefa 15) usa `obrigatorioAparado` na senha para seguir o MS.

### 7. Estrutura da SPA: estilo, cabeçalho, mensagens, rotas, home e login

- **O que:**
  - portar o `style.css` para `src/styles.css`;
  - `MensagemService` e o componente de mensagem (P-06);
  - componente de cabeçalho com o menu por perfil, `Logado como <nome> (<tipo>)` e Sair (RN-08);
  - componente `erro-de-campo`;
  - `app.routes.ts` com todas as rotas da spec e os guards. As telas ainda não feitas ficam fora da lista até a tarefa delas, e o curinga leva para `/`;
  - home com os três perfis;
  - login por `:tipo`, com o link de cadastro só para candidato e empresa (RN-10);
  - nada de `[innerHTML]` (RN-09).
- **Arquivos:** criados: `src/app/compartilhado/{cabecalho,mensagem,erro-de-campo}/*`, `src/app/telas/{home,login}/*`, `src/app/compartilhado/mensagem/mensagem.service.spec.ts`; alterados: `src/styles.css`, `src/app/app.{ts,html,css}`, `src/app/app.routes.ts`.
- **Testes (escritos antes):** `MensagemService`:
  - given `mostrarDepoisDeNavegar`, then a mensagem aparece depois da próxima navegação e some na seguinte;
  - given `mostrar`, then aparece na hora.
- **Validação:** `npm test -- --watch=false` e `npm run build`. No navegador, com o MS Usuários no ar:
  - home → login de cada perfil;
  - `/login/xyz` → `/`;
  - login com credenciais erradas mostra `E-mail ou senha inválidos`;
  - login certo de empresa leva a `/empresa/perfil` (rota ainda inexistente → `/`; a tela vem na tarefa 13), e o cabeçalho mostra o menu da empresa e "Logado como";
  - Sair volta para a home;
  - logado, abrir `/login/candidato` leva à página inicial.
- **Anonimato:** o cabeçalho mostra só nome e tipo do próprio usuário. Conferir no DevTools que o `sessionStorage` não tem senha depois do login.
- **CHANGELOG:** Adicionado — Estrutura da SPA Angular, com o visual do frontend atual, o cabeçalho por perfil, as mensagens, a home e o login dos três perfis (spec `frontend-angular`, tarefa 7).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 102 testes em 16 arquivos, 0 falhas; `ng build` sem erro. Conferido no navegador com o MS Usuários no ar (empresa fictícia `@example.com`, apagada ao final): `/login/xyz` → `/`; envio vazio mostra o erro de cada campo; senha errada mostra `E-mail ou senha inválidos`; login certo leva a `/empresa/perfil` com o menu da empresa e "Logado como", e o `sessionStorage` guarda só `tipo`, `id` e `nome`; logado, `/login/candidato`, `/candidato/perfil` e uma rota inexistente levam a `/empresa/perfil`; Sair volta para a home e limpa a sessão; deslogado, `/empresa/perfil` leva a `/login/empresa`; o login de recrutador não tem link de cadastro. Decisões além do plano: (1) todas as rotas da spec já estão em `app.routes.ts` com os guards, apontando para o componente provisório `telas/em-construcao/` até a tarefa de cada tela; sem isso, a página inicial inexistente caía no curinga, a home redirecionava de volta para ela e a navegação entrava em laço. O `EmConstrucao` sai na tarefa 15; (2) guard `tipoDeLoginValido` (com teste) para `/login/:tipo` inválido; (3) `withComponentInputBinding()` no router, para o login receber o `tipo` como `input`; (4) os campos do login têm rótulo visível, além do placeholder do frontend atual; (5) o `style.css` foi portado em partes: as regras gerais estão em `src/styles.css`, as do cabeçalho e da home no CSS deles, e as das outras telas entram com a tarefa delas. O `@import` da fonte Inter do Google Fonts foi mantido, como no frontend atual.

### 8. Cadastro de candidato e de empresa

- **O que:** dois componentes com *Reactive Forms*, com os validadores da tarefa 6 e o erro por campo depois de tocado (RN-11, RN-12, P-01).
  - O envio marca todos os campos como tocados e só chama o MS com o formulário válido. O botão fica desabilitado durante a requisição.
  - No sucesso: sessão aberta, `Cadastro realizado` (P-06) e navegação para `/candidato/competencias` (rota da tarefa 9; até lá vai para `/`) ou `/empresa/vagas/nova` (tarefa 12).
  - No erro: mensagem, e os dados ficam no formulário.
- **Arquivos:** criados: `src/app/telas/cadastro-candidato/*`, `src/app/telas/cadastro-empresa/*`; alterado: `src/app/app.routes.ts`.
- **Testes:** sem teste de componente (RN-23); as regras usadas já estão cobertas pelas tarefas 3, 4 e 6.
- **Validação:** `npm run build`. No navegador:
  - CA-03: os valores inválidos mostram os erros, e a aba Rede não registra requisição;
  - cadastro de candidato e de empresa fictícios dá `201` (aba Rede) e a sessão é aberta;
  - CA-04: repetir o e-mail mostra `Já existe um cadastro com esses dados`, com os dados mantidos;
  - com o MS Usuários parado, aparece a mensagem de conexão.
- **Anonimato:** os erros não repetem o valor; a senha não aparece no `sessionStorage` nem no console. Apagar os cadastros de teste ao final.
- **CHANGELOG:** Adicionado — Telas de cadastro de candidato e de empresa no Angular, com validação por `FormControl` e envio aos MS (spec `frontend-angular`, tarefa 8).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 102 testes, 0 falhas; `ng build` sem erro. Conferido no navegador com o MS Usuários no ar (cadastros fictícios `@example.com`, apagados ao final): CA-03 (CPF `123`, CEP `1234`, e-mail sem `@`, senha de 5 e data de amanhã mostram o erro de cada campo, os vazios mostram o obrigatório, e a aba Rede não registra requisição); cadastro de candidato dá `201`, mostra `Cadastro realizado` em `/candidato/competencias` e abre a sessão com o nome aparado; cadastro de empresa dá `201` e vai para `/empresa/vagas/nova`; CA-04 (repetir a empresa mostra `Já existe um cadastro com esses dados`, mantém os dados e reabilita o botão); com o MS Usuários parado, aparece a mensagem de conexão; nada no console. Decisões além do plano: `formularios/campos.ts` com `campoDeTexto(...)`, usado pelos dois cadastros; a descrição é um `textarea`; CPF, CNPJ e CEP mostram o formato como placeholder; os campos dos formulários ocupam a largura do container (regra em `src/styles.css`). As rotas das tarefas 9 e 12 ainda usam o `EmConstrucao`.

### 9. Inserção de competências

- **O que:**
  - a tela carrega o catálogo (`GET /competencias`) em caixas de marcar e tem o campo de competências digitadas;
  - no envio, usa `juntarCompetenciasEscolhidas`. Se a lista vier vazia, mostra a mensagem sem chamar o MS;
  - senão chama `POST /competencias`. No sucesso, `Competências inseridas` e navegação para `/candidato/perfil` (tarefa 10).

  Atende RN-13.
- **Arquivos:** criados: `src/app/telas/competencias/*`; alterado: `src/app/app.routes.ts`.
- **Testes:** cobertos pelas tarefas 3 e 5.
- **Validação:** `npm run build`. No navegador:
  - CA-02, até as competências: o candidato recém-cadastrado chega a esta tela, marca duas, digita uma nova e uma repetida com outra caixa, e o corpo do `POST` na aba Rede tem três nomes, com a grafia do catálogo;
  - enviar sem nada mostra a mensagem;
  - com o MS Competências parado, aparece a mensagem de conexão.
- **Anonimato:** o componente ignora o corpo da resposta, que traz o perfil completo (pendência conhecida). Conferir que nada dele aparece na tela.
- **CHANGELOG:** Adicionado — Tela de inserção de competências no Angular, com o catálogo do MS Competências e competências novas digitadas (spec `frontend-angular`, tarefa 9).
- **Situação:** concluída (conferida e commitada pelo autor). `ng build` sem erro. Conferido no navegador com os MS Usuários e Competências no ar (candidato fictício `@example.com`; o candidato, as competências dele e a competência nova do catálogo foram apagados ao final): o catálogo aparece em caixas de marcar; enviar sem nada mostra `Selecione ou digite ao menos uma competência.` sem requisição; marcar Java e SQL e digitar ` Kotlin TesteAngular , java, sql ` envia `{"idCandidato":7,"competencias":["Java","SQL","Kotlin TesteAngular"]}`, recebe `201`, mostra `Competências inseridas` e vai para `/candidato/perfil`; com o MS Competências parado, aparece a mensagem de conexão, e enviar uma digitada mostra a mesma mensagem e reabilita o botão; nada do perfil da resposta aparece na tela. Decisões além do plano: as caixas são um `FormRecord<FormControl<boolean>>` pelo id da competência, no mesmo `FormGroup` do campo digitado; a tela avisa "Carregando competências…", catálogo vazio e catálogo indisponível (com o MS fora do ar, o candidato ainda pode digitar); a regra global de largura dos campos não vale mais para caixas de marcar e botões de opção.

### 10. Perfil do candidato com a lista de todas as vagas

- **O que:**
  - componente `card` reutilizável;
  - tela do perfil com os dados do próprio candidato (`GET /candidatos/{id}`): nome e sobrenome, formação, descrição e competências, ou o aviso com o link para competências;
  - lista de todas as vagas (`listarVagasParaCandidato`), ordenada por `ordenarPorAfinidadeEId`, com nome, descrição, `cidade - estado`, competências e afinidade;
  - aviso quando não há vagas.

  Atende RN-14 e P-03.
- **Arquivos:** criados: `src/app/compartilhado/card/*`, `src/app/telas/perfil-candidato/*`; alterado: `src/app/app.routes.ts`.
- **Testes:** cobertos pelas tarefas 3 e 5.
- **Validação:** `npm run build`. No navegador:
  - CA-02 completo, do cadastro ao perfil;
  - CA-08: a ordem bate com as afinidades, e o nome da empresa não aparece na tela;
  - candidato sem competências vê o aviso e todas as vagas a 0%.
- **Anonimato:** a lista recebe `VagaParaCandidato`, sem `empresa`. Conferir a tela e o estado do componente (Angular DevTools, se disponível) contra a seção 3 da spec.
- **CHANGELOG:** Adicionado — Perfil do candidato no Angular, com os dados dele e a lista de todas as vagas por afinidade, sem a empresa (spec `frontend-angular`, tarefa 10).
- **Situação:** concluída (conferida e commitada pelo autor). `ng build` sem erro. Conferido no navegador com os MS Usuários, Competências e Vagas no ar (candidatos fictícios `@example.com`, apagados ao final com as competências e a competência nova do catálogo): CA-02 completo (`Cadastro realizado` → competências Java e SQL marcadas e `Kotlin TesteAngular, java` digitadas → `Competências inseridas` → perfil com os dados e as três competências); CA-08 (as seis vagas em 67, 67, 67, 33, 0 e 0%, com o empate de 67% na ordem dos ids 1, 3 e 4; nenhum dos nomes de empresa das vagas aparece na tela, e cada vaga no estado do componente tem só `id`, `nome`, `descricao`, `estado`, `cidade` e `competencias`); candidato sem competências vê `Nenhuma competência cadastrada.` com o link e todas as vagas a 0%, e a formação e a descrição vazias como `Não informado`; com o MS Vagas parado, aparece a mensagem de conexão, os dados do candidato continuam na tela e a lista avisa que as vagas não puderam ser carregadas. Decisões além do plano: o `card` é um `li[app-card]` (mantém a semântica de lista) com título, afinidade opcional, linhas e `ng-content`; os dados do próprio candidato ficam numa lista de definição, com o link "Curtir vagas" para a fila; candidato e vagas são buscados em paralelo e cada bloco tem o seu aviso de carregando ou indisponível, para um MS fora do ar não esconder o que o outro trouxe.

### 11. Fila de cards e fila de vagas do candidato

- **O que:**
  - componente genérico `fila-de-cards`: entradas são os itens e a função que monta o card; saídas são curtir e o fim da fila. Tem `X% de afinidade`, Curtir e Passar, botões desabilitados durante a curtida, mensagem no fim e `Não informado` em campo vazio;
  - tela `/candidato/vagas` com todas as vagas por `ordenarPorAfinidade` (sorteio no empate). A curtida chama `POST /curtidas`, e o match mostra a mensagem da RN-15.

  Atende RN-15.
- **Arquivos:** criados: `src/app/compartilhado/fila-de-cards/*`, `src/app/telas/fila-de-vagas/*`; alterado: `src/app/app.routes.ts`.
- **Testes:** cobertos pelas tarefas 3 e 5.
- **Validação:** `npm run build`. No navegador:
  - curtir e passar avançam, e o fim mostra a mensagem;
  - erro na curtida (MS Curtidas parado) mantém o card e mostra a mensagem;
  - o CA-09 é concluído na tarefa 14, que tem a curtida da empresa.
- **Anonimato:** o card e a mensagem de match não têm a empresa.
- **CHANGELOG:** Adicionado — Fila de vagas do candidato no Angular, com curtir, passar e aviso de match (spec `frontend-angular`, tarefa 11).
- **Situação:** concluída (conferida e commitada pelo autor). `ng build` sem erro. Conferido no navegador com os MS Usuários, Competências, Vagas e Curtidas no ar (candidato fictício `@example.com` com Java e SQL, e uma curtida de empresa na vaga 1 feita pela API; o candidato, as competências, as curtidas e o match foram apagados ao final): a fila mostra as vagas de 67% primeiro (com o empate sorteado), depois 33% e 0%; Passar (clique real) e Curtir avançam; curtir a vaga já curtida pela empresa mostra `Deu match com a vaga "Desenvolvedor Full-Stack"! A empresa também se interessou por você.`, sem a empresa; curtir sem match não mostra mensagem; o fim mostra `Você já viu todas as vagas disponíveis. Volte mais tarde!`; com o MS Curtidas parado, o card fica, aparece a mensagem de conexão e os botões ficam desabilitados durante a requisição e voltam depois; nada no console. Decisões além do plano: a curtida entra na fila como `input` (função que devolve `Observable<boolean>` do match), e não como `output`, para a fila saber quando a curtida terminou e se deu certo; não há saída de fim de fila, porque nenhuma tela precisa dela; a posição é um `linkedSignal` que volta ao início quando a lista muda; os ícones de curtir e passar foram copiados do `frontend/assets` para `public/icones/`, com a atribuição do Flaticon no template; a tela mostra as competências do candidato acima da fila e avisa quando as vagas não puderam ser carregadas.

### 12. Cadastro de vaga

- **O que:**
  - formulário com nome, descrição, estado (2 letras, enviado em maiúsculas), cidade e competências (separadas por vírgula, ao menos uma, cada uma com até 50);
  - o texto `A vaga será publicada em nome de <empresa>`;
  - `POST /vagas` com o `idEmpresa` da sessão. No sucesso, `Vaga cadastrada` e navegação para `/empresa/perfil` (tarefa 13).

  Atende RN-16 e P-07.
- **Arquivos:** criados: `src/app/telas/cadastro-vaga/*`; alterado: `src/app/app.routes.ts`.
- **Testes:** cobertos pelas tarefas 3, 5 e 6.
- **Validação:** `npm run build`. No navegador:
  - CA-05, parte: a vaga com `sp` e `Java, Angular` sai com `SP` e duas competências no corpo do `POST`;
  - a vaga aparece no Mailpit (`http://localhost:8025`) se o compose estiver no ar. É efeito do backend, só para conferir que nada mudou.
- **Anonimato:** a tela mostra só o nome da própria empresa (sessão).
- **CHANGELOG:** Adicionado — Tela de cadastro de vaga no Angular (spec `frontend-angular`, tarefa 12).
- **Situação:** concluída (conferida e commitada pelo autor). `ng build` sem erro. Conferido no navegador com os MS Usuários, Vagas e E-mails, o Kafka e o Mailpit no ar (empresa fictícia `@example.com`; a empresa, a vaga e os e-mails do Mailpit, que estava vazio antes, foram apagados ao final): a tela mostra `A vaga será publicada em nome de Empresa Teste Angular.`; nome vazio, descrição só com espaços, estado `S1` e competências só com vírgulas mostram o erro de cada campo, e uma competência de 51 caracteres mostra o limite, sem requisição; com ` Vaga Teste Angular `, `sp` e ` Java, Angular ,, java `, o corpo do `POST` sai com `"estado":"SP"` e `"competencias":["Java","Angular"]`, a resposta é `201`, aparece `Vaga cadastrada` e a tela vai para `/empresa/perfil`; os e-mails `Nova vaga no Linketinder: Vaga Teste Angular` chegaram ao Mailpit (backend sem mudança). Decisões além do plano: as competências passam por `juntarCompetenciasEscolhidas` sem catálogo, que também tira as repetidas ignorando a caixa, como o `ValidadorDeVaga` faz; a descrição é um `textarea`; o campo de estado tem `maxlength="2"`.

### 13. Perfil da empresa: vagas, lista anônima de candidatos e gráfico

- **O que:**
  - componente `grafico-competencias`: recebe a contagem, cria o `Chart` (barras, Y a partir de zero, passo 1), destrói o gráfico ao sair da tela e mostra o aviso quando a contagem está vazia;
  - instalar `chart.js` no `package.json` com o npm 11;
  - tela do perfil da empresa com três blocos: vagas da empresa (com "Ver candidatos"), todos os candidatos (`listarCandidatosAnonimos`, só `Candidato <id>`, formação, descrição e competências) e o gráfico;
  - cada bloco carrega e mostra o próprio erro, sem derrubar o outro.

  Atende RN-17 e P-04.
- **Arquivos:** criados: `src/app/compartilhado/grafico-competencias/*`, `src/app/telas/perfil-empresa/*`; alterados: `package.json`, `package-lock.json`, `src/app/app.routes.ts`.
- **Testes:** contagem e conversão cobertas pelas tarefas 3 e 5. O desenho do gráfico é conferido no navegador.
- **Validação:** `npm run build`. No navegador:
  - CA-05 completo;
  - CA-06: a lista e as barras batem com os candidatos do banco (conferir a contagem com uma consulta `SELECT` nas tabelas `competencias` e `candidato_competencia`);
  - CA-13: com o MS Usuários parado, o bloco de vagas aparece, e a lista e o gráfico mostram o erro.
- **Anonimato:** CA-15, parte: em nenhum lugar da tela aparecem nome, e-mail, CPF, data de nascimento, país ou CEP. O componente importa só `CandidatoAnonimo`, o que se confere com `grep` no código.
- **CHANGELOG:** Adicionado — Perfil da empresa no Angular, com as vagas, a lista anônima de todos os candidatos e o gráfico de barras de candidatos por competência (Chart.js) (spec `frontend-angular`, tarefa 13).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 102 testes, 0 falhas; `ng build` sem erro e sem aviso de orçamento (bundle inicial de 341 kB; o perfil da empresa com o Chart.js é um pedaço de 178 kB carregado sob demanda). `chart.js` instalado com `npx -y npm@11 install chart.js@^4.5`: o npm gravou `^4.6.3`, e o lock ganhou só `chart.js` e `@kurkle/color`. Conferido no navegador com os MS Usuários e Vagas no ar (empresa fictícia `@example.com`; a empresa e a vaga foram apagadas ao final): CA-05 completo (cadastro → `Cadastro realizado` → vaga com `sp` e `Java, Angular` → `Vaga cadastrada` → perfil com `Campinas - SP`); CA-06 (a lista tem `Candidato 1` a `Candidato 5` com formação, descrição e competências, e as barras são Java 3, SQL 3, Python 2, Spring Framework 2, Angular 1, Figma 1 e UI/UX 1, iguais à consulta `SELECT` em `candidato_competencia` e `competencias`; eixo Y a partir de 0 com passo 1); CA-15, parte (nenhum nome, sobrenome, e-mail, CPF, país, CEP ou data de nascimento dos candidatos do banco aparece na tela; no estado do componente, cada candidato tem só `id`, `formacao`, `descricao` e `competencias`; o único import de `modelos/candidato` no perfil é `CandidatoAnonimo`); sair da tela e voltar recria o gráfico sem erro no console; CA-13 (com o MS Usuários parado, as vagas aparecem e a lista e o gráfico avisam que não puderam ser carregados). Decisões além do plano: a rota `/empresa/perfil` usa `loadComponent`, porque o Chart.js passava o orçamento de 500 kB do bundle inicial; o gráfico registra só os módulos do Chart.js que usa (barras, escalas, legenda e tooltip), atualiza o gráfico existente quando a contagem muda e dá ao `canvas` um `aria-label` com a contagem em texto; o gráfico mantém a cor `#4caf50` e a legenda do frontend atual.

### 14. Vagas do recrutador e fila de candidatos da vaga

- **O que:**
  - tela `/recrutador/vagas` com as vagas atribuídas e "Ver candidatos" (RN-18);
  - tela `/vagas/:id/candidatos`:
    - valida o `id`;
    - confere se a vaga é da empresa ou está atribuída ao recrutador, com as mensagens da RN-19;
    - mostra o resumo da vaga;
    - monta a fila com `listarCandidatosAnonimos`, só com afinidade acima de 0, por `ordenarPorAfinidade`;
    - curte como empresa ou como recrutador e mostra a mensagem de match.

  Atende RN-18 e RN-19.
- **Arquivos:** criados: `src/app/telas/vagas-recrutador/*`, `src/app/telas/candidatos-da-vaga/*`; alterado: `src/app/app.routes.ts`.
- **Testes:** cobertos pelas tarefas 3, 4 e 5.
- **Validação:** `npm run build`. No navegador:
  - CA-09: a empresa curte o candidato X na vaga V, e o candidato X, ao curtir V, vê o match sem o nome da empresa;
  - a vaga de outra empresa mostra a mensagem;
  - `/vagas/abc/candidatos` mostra `Vaga inválida.`;
  - candidato com 0% não aparece.
- **Anonimato:** o card e a mensagem de match da empresa e do recrutador mostram só `Candidato <id>` e os campos permitidos.
- **CHANGELOG:** Adicionado — Vagas do recrutador e fila de candidatos da vaga no Angular, com curtida pela empresa ou pelo recrutador (spec `frontend-angular`, tarefa 14).
- **Situação:** concluída (conferida e commitada pelo autor). `ng build` sem erro. Conferido no navegador com os MS Usuários, Competências, Vagas e Curtidas no ar (empresa, duas vagas, candidato e recrutador fictícios `@example.com`, criados pela API e apagados ao final com as curtidas, os matches, a atribuição e a competência nova do catálogo): `/vagas/abc/candidatos` mostra `Vaga inválida.` com o link para a página inicial; a vaga de outra empresa mostra `Esta vaga não existe ou não pertence à sua empresa.` para a empresa e `Esta vaga não existe ou não está atribuída a você.` para o recrutador; a fila da vaga tem só os dois candidatos com 50% (os quatro com 0% ficam de fora), cada card só com `Candidato <id>`, afinidade, formação, descrição e competências; a curtida da empresa sai com `tipo: empresa` e a do recrutador com `tipo: recrutador`; um segundo clique em Curtir durante a requisição não gera outra requisição; CA-09 (a empresa curte o candidato na fila, e o candidato, ao curtir a vaga, vê `Deu match com a vaga "Vaga Teste Angular"! ...`, sem a empresa); na fila da vaga, a curtida que fecha um match novo mostra `Deu match com o candidato 11 para a vaga "Vaga Teste Angular 2"!`; o recrutador vê só a vaga atribuída, com o menu `Minhas vagas` e `Sair`; o fim da fila mostra `Não há mais candidatos com afinidade para esta vaga.`; nada no console. O MS Curtidas só responde `match: true` quando cria o match; curtir de novo um par que já tem match responde `false`, e a tela não mostra mensagem (comportamento do backend, sem mudança). Decisões além do plano: a tela da fila guarda um estado único (carregando, inválida, negada, indisponível ou pronta), e todos os casos sem fila têm o link para a página inicial do perfil; o `id` da rota só vale com dígitos (`/vagas/1e2/candidatos` também é inválida). Só a rota `/empresa/recrutadores` ainda usa o `EmConstrucao`.

### 15. Recrutadores da empresa

- **O que:** a tela `/empresa/recrutadores` (RN-20) tem:
  - o formulário de cadastro, com o `select` de áreas e os validadores da tarefa 6;
  - a contagem por área, com zeros;
  - a lista de recrutadores com as vagas atribuídas (Remover), o `select` de vagas disponíveis (Atribuir) e Excluir com confirmação (`confirm` do navegador, como hoje);
  - a recarga e a mensagem de sucesso depois de cada alteração.
- **Arquivos:** criados: `src/app/telas/recrutadores/*`; alterado: `src/app/app.routes.ts`.
- **Testes:** cobertos pelas tarefas 3 e 6.
- **Validação:** `npm run build`. No navegador:
  - CA-10: cadastrar um recrutador fictício, atribuir uma vaga, entrar como ele, ver só aquela vaga, curtir na fila; o menu dele tem só "Minhas vagas" e Sair;
  - remover e excluir funcionam e atualizam a contagem;
  - apagar o recrutador de teste ao final.
- **Anonimato:** os cartões mostram só nome, área, descrição, e-mail e vagas, nunca CPF, data de nascimento ou senha (o `Recrutador` da API nem tem esses campos).
- **CHANGELOG:** Adicionado — Tela de recrutadores da empresa no Angular, com cadastro, contagem por área, atribuição e remoção de vagas e exclusão (spec `frontend-angular`, tarefa 15).
- **Situação:** concluída (conferida e commitada pelo autor). `ng test`: 102 testes, 0 falhas; `ng build` sem erro. Conferido no navegador com os MS Usuários, Competências, Vagas e Curtidas no ar (empresa e duas vagas fictícias criadas pela API; o recrutador foi cadastrado e excluído pela tela; tudo apagado ao final): enviar vazio mostra o erro de cada campo obrigatório, CPF `123` mostra o formato e senha só com espaços é recusada, sem requisição; o cadastro de ` Recrutador Teste ` em `Segurança da Informação` envia o nome aparado e a senha como digitada, mostra `Recrutador cadastrado.`, limpa o formulário e atualiza a contagem (`Segurança da Informação: 1`, as outras áreas em 0); o cartão mostra só nome, área, descrição (`Não informado`), e-mail e vagas; atribuir a vaga 1 envia `{"idVaga":13}`, mostra `Vaga atribuída ao recrutador.` e tira a vaga do `select`; CA-10 (login real do recrutador → `/recrutador/vagas` só com a vaga atribuída, menu `Minhas vagas` e `Sair`, fila da vaga e curtida com `tipo: recrutador`); Remover mostra `Vaga removida do recrutador.` e devolve a vaga ao `select`; Excluir pede `Deseja excluir o recrutador Recrutador Teste?` e, confirmado, mostra `Recrutador excluído.` e zera a contagem; nada no console. Na conferência, o `window.confirm` da aba foi trocado por uma função que responde sim, para a automação não abrir o diálogo do navegador. Decisões além do plano: a senha do recrutador usa `obrigatorioAparado` (o `ValidadorDeRecrutador` recusa senha só com espaços) e é enviada sem aparar; o `select` de vaga de cada recrutador é um `FormRecord<FormControl<number | null>>` pelo id do recrutador, refeito a cada recarga; um sinal `ocupado` desabilita todos os botões da tela enquanto uma alteração e a recarga estão em andamento, no lugar do botão por botão do frontend atual. O componente provisório `telas/em-construcao/` foi apagado: todas as rotas têm a tela de verdade.

### 16. Regressão e documentação

- **O que:**
  - atualizar o `AGENTS.md`: status, visão geral (tabela das partes), stack, estrutura, como executar, como testar (`ng test`, o npm 11 para instalar), convenções do Angular, restrições (sem `[innerHTML]`, `HttpClient` só em `api/`) e a nota de que o Angular e o `frontend/` disputam a porta 5173;
  - atualizar o `README.md` com uma seção de uso do frontend Angular;
  - marcar a spec como implementada e preencher a situação de todas as tarefas;
  - repassar o checklist.
- **Arquivos:** `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/specs/frontend-angular/spec.md`, `docs/specs/frontend-angular/plano.md`.
- **Validação:** checklist da etapa 6 preenchido:
  - `npm test -- --watch=false` (total de testes e falhas) e `npm run build` passam;
  - CA-01 a CA-16 repassados um a um, com a forma de verificação;
  - CA-14 no modo `spring`, com os MS Spring no ar, registrando que as telas de competências falham pela pendência conhecida;
  - CA-16: `git diff --stat 7083d8b` sem nada em `frontend/`, `microsservicos/`, `microsservicos-spring/` ou `database/`, e `npm run dev` em `frontend/` funcionando;
  - Princípio do Anonimato conferido linha a linha contra a seção 3 da spec, incluindo um `grep` por `innerHTML` e por `Candidato` (completo) nas telas da empresa e do recrutador;
  - `CHANGELOG.md` com uma entrada por tarefa;
  - os cadastros de teste apagados.
- **CHANGELOG:** Modificado — `AGENTS.md`, `README.md` e a spec passam a descrever o frontend Angular em `frontend-angular/` (spec `frontend-angular`, tarefa 16).
- **Situação:** implementada, aguardando conferência do autor. Checklist da etapa 6:
  - **Testes:** `npm test -- --watch=false` com 16 arquivos e 102 testes, 0 falhas; `npm run build` sem erro (bundle inicial de 366 kB, dentro do orçamento de 500 kB); `ng build --configuration production,spring` sem erro. No `frontend/`, `npx tsc --noEmit` sem erro.
  - **Critérios de aceite:** CA-01 (build e `ng serve` na 5173, tarefa 1 e todas as conferências); CA-02, CA-03, CA-04 e CA-05 (cadastros pela tela, com os testes de validadores e de erros da API, tarefas 6, 8, 9 e 12); CA-06 e CA-07 (perfil da empresa e testes da contagem, tarefas 5 e 13); CA-08 (perfil do candidato e testes da ordenação, tarefas 5 e 10); CA-09 (match pelo navegador, tarefas 11 e 14); CA-10 (recrutador cadastrado pela tela, login real e curtida na fila, tarefa 15); CA-11 e CA-12 (testes dos guards e do `ClienteApi`, tarefas 3 e 4); CA-13 (MS parado mostra a mensagem do serviço e as outras telas seguem, tarefas 9 e 10); CA-15 (testes da conversão e `grep` abaixo); CA-16 (abaixo). **CA-14 conferido só em parte:** com o `npm run start:spring` e os MS Spring fora do ar, o login foi para `POST http://localhost:8086/login`, a tela de competências para `http://localhost:8087/competencias` e a fila de vagas para `http://localhost:8086/candidatos/1` e `http://localhost:8086/vagas`, cada uma mostrando `Não foi possível conectar ao serviço núcleo.` ou `... ao serviço de competências.`. Os MS Spring não foram subidos: precisam do banco `linketinder_competencias`, que não existe no Postgres do compose, e da senha do banco, que fica no `.env`. Login, cadastros, vagas e curtidas com os MS Spring no ar ficam para a conferência do autor; as telas de competências devem falhar pela pendência de rotas já registrada no `AGENTS.md`.
  - **CA-16:** `git diff --stat 7083d8b -- frontend microsservicos microsservicos-spring database` vazio; fora de `frontend-angular/`, só mudaram `AGENTS.md`, `README.md`, `CHANGELOG.md` e os arquivos de `docs/specs/frontend-angular/`. `npm run dev` em `frontend/` subiu na 5173 e respondeu 200 em `/`, `/paginas/recrutadores.html` e `/ts/main.ts`.
  - **Anonimato, linha a linha da seção 3:** perfil e fila do candidato recebem `VagaParaCandidato` (sem `empresa`), e nenhum template do candidato cita empresa ou recrutador, além do texto fixo da mensagem de match (conferido no navegador nas tarefas 10, 11 e 14); perfil da empresa e fila de candidatos recebem `CandidatoAnonimo` (id, formação, descrição e competências) e os templates não leem nome, e-mail, CPF, data de nascimento, país ou CEP (`grep`); o gráfico só recebe nomes de competência e contagens; mensagens de match com o id do candidato e o nome da vaga; recrutadores sem CPF, data de nascimento ou senha no template (`grep`); cabeçalho com o nome e o tipo do próprio usuário; `sessionStorage` reduzido a `tipo`, `id`, `nome` e `idEmpresa` (`somenteCamposDaSessao`, com teste); mensagens de erro de campo sem o valor digitado (`mensagens-de-erro.ts` não lê `value`); nenhum `console.*` além do `console.error` de falha de inicialização do `main.ts`, gerado pelo CLI; nenhum `innerHTML`, `outerHTML`, `insertAdjacentHTML` ou `bypassSecurityTrust` (`grep`); `HttpClient` só no `ClienteApi` (e o `provideHttpClient` do `app.config.ts`). As pendências conhecidas que a feature toca continuam como estavam; o `AGENTS.md` passou a dizer que a de "frontend recebe mais do que mostra" vale também para o Angular.
  - **Documentação:** `CHANGELOG.md` com uma entrada para cada tarefa de 1 a 16; `AGENTS.md` com status, visão geral, stack, estrutura, sessão, como executar, como testar, convenções, restrições e a pendência atualizados; `README.md` com a seção "Frontend em Angular"; spec marcada como implementada; tarefas 1 a 15 marcadas como concluídas.
  - **Dados de teste:** nenhum cadastro nesta tarefa (o login no modo `spring` usou um e-mail `@example.com` que não chegou a nenhum MS). Os cadastros das tarefas anteriores foram apagados ao fim de cada uma. Encerrei o `ng serve` e o Vite e fechei a aba; nenhum container ficou de pé.

## Pendências

- **npm do sistema:** o npm 9.2.0 da distro não instala o Angular 21. O plano usa `npx -y npm@11 install`. Se preferir, atualize o npm (ou o Node, que traz um npm novo) antes da tarefa 1; nesse caso o comando passa a ser só `npm install`.
- **Categoria `Documentado` no `CHANGELOG.md`:** o arquivo já usa uma categoria que a skill não prevê. As entradas desta feature usam só `Adicionado` e `Modificado`; o que fazer com a categoria existente fica com você.
