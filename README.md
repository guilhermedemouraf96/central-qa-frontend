# QA Central frontend

Frontend Angular da plataforma Central QA.

## Executar localmente

Requer Node.js 22.22.3+ e npm.

```bash
npm install
npm start
```

O frontend abre em `http://localhost:4200`. O proxy de desenvolvimento encaminha `/auth/**` e `/jobs/**` para `http://localhost:8080`; inicie o backend nessa porta antes de usar cadastro, login ou seleção de cargos.

## Integração atual

- Cadastro: `POST /auth/users/create`
- Verificação do e-mail (retorna `available` e `exists`): `POST /auth/users/check-email`
- Login: `POST /auth/users/login`
- Alteração de senha (autenticada): `PUT /auth/users/change-password` com `oldPassword` e `newPassword`
- Cargos: `GET /jobs/list` (público para permitir seleção durante o cadastro)
- Ao entrar ou criar a conta, a navegação segue para `/projetos`. O login com a senha temporária `NovaSenha@123` abre a troca obrigatória de senha; após salvar, a sessão é encerrada e o usuário volta ao login.
- O link “Esqueceu a senha?” orienta o usuário a contatar o administrador do projeto para solicitar uma redefinição.
- A tela de projetos mostra o estado vazio. A API deste backend ainda não oferece endpoints para projetos; o botão de criação informa essa limitação.
- O cadastro exibe os cargos cadastrados no backend e envia o ID selecionado em `jobId`.

O login armazena o token pelo prazo de validade retornado pelo backend. A opção “Lembre-se de mim” define se ele permanece em armazenamento local ou apenas durante a sessão do navegador.

## Testes de regressão da interface

Os testes E2E usam Playwright com Page Object Model em `e2e/pages`, `e2e/flows`, `e2e/fixtures`, `e2e/api`, `e2e/tests` e `e2e/rules`. As chamadas de autenticação e cargos são simuladas para manter os cenários repetíveis e independentes de serviços externos.

```bash
npm ci
npx playwright install chromium
npm run typecheck:e2e
npm run test:e2e
```

Para abrir a janela do Chromium durante os testes:

```bash
npm run test:e2e:headed
```

Para abrir o relatório HTML após a execução:

```bash
npm run test:e2e:report
```

O relatório é gerado em `playwright-report/`. Na CI, baixe o artefato `playwright-report` na execução do workflow **Frontend E2E**. Traces também são guardados para testes que falharem.

### Cenários frontend

| Fluxo | CT | Cenário automatizado |
| --- | --- | --- |
| Cadastro | 01 | Botão Continuar desativado sem campos preenchidos |
| Cadastro | 02 | E-mail inválido impede a continuação |
| Cadastro | 03 | Senha abaixo dos requisitos mínimos impede a continuação |
| Cadastro | 04 | Senhas diferentes impedem a continuação |
| Cadastro | 05 | Link “Fazer login” redireciona para `/login` |
| Cadastro | 06 | E-mail existente apresenta mensagem e impede a continuação |
| Cadastro | 07 | Cadastro válido navega para projetos e mostra estado vazio |
| Login | 01 | E-mail inválido impede o login |
| Login | 02 | E-mail não cadastrado apresenta mensagem |
| Login | 03 | Senha inválida para e-mail existente apresenta mensagem |
| Login | 04 | E-mail em branco impede o login |
| Login | 05 | Login válido navega para projetos e mostra estado vazio |
| Login | 06 | Link de recuperação informa para contatar o administrador |
| Login | 07 | Senha temporária abre a troca e, após salvar, retorna ao login |
| Login | 08 | Erro de senha antiga aparece no campo correspondente |
| Login | 09 | Erro de senha igual à antiga aparece no campo da nova senha |
| Login | 10 | Erro de padrão da nova senha aparece no campo correspondente |

### Mapeamento dos testes existentes no backend

Os testes unitários e de API estão no repositório [central-qa-backend](https://github.com/guilhermedemouraf96/central-qa-backend).

**Unitários (39):**

| Classe | Cenários |
| --- | --- |
| `TratadorDeErroTest` (10) | Mapeamento de erro interno sem caminho; preservação de mensagem e caminho em bad request; erros de validação por campo; acesso negado/401; forbidden/403; not found/404; conflito/409; entidade não processável/422; muitas requisições/429; campos do record de erro |
| `UsersControllerTest` (5) | Delegação de login, cadastro, listagem, busca por ID e atualização |
| `UsersServiceTest` (12) | Cadastro com senha codificada; e-mail duplicado; e-mail administrativo reservado; listagem com dados e sem usuários; busca por ID válida, inexistente e de outro usuário; atualização mantendo o próprio e-mail; atualização com e-mail disponível; rejeição de e-mail alheio; rejeição de ID inexistente |
| `UsersMapperTest` (6) | Resposta da lista; request para entidade ativa não administrativa; request nulo; usuário nulo; resposta de cadastro; mapeamento de timestamps e dados |
| `JobsControllerTest` (2) | Delegação de criação e exclusão com papel administrativo |
| `JobsServiceTest` (4) | Rejeição de não administrador em criação/exclusão; criação administrativa; exclusão administrativa e retorno do cargo removido |

**API e integração (22):**

| Classe | Cenários |
| --- | --- |
| `UsersApiIT` (15) | Cadastro HTTP e persistência; listagem; atualização e senha codificada; e-mail duplicado; verificação de disponibilidade do e-mail; atualização com e-mail de outro usuário; leitura sem autenticação; bloqueio de listagem para usuário comum; leitura/atualização de registro alheio; proteção do e-mail administrativo; login com credenciais inválidas; ID inexistente; validação de campos; versão OpenAPI; exportação JSON/YAML |
| `CreateJobsApiIT` (4) | Criação/exclusão restritas a administradores; criação sem autenticação; validação de nome; validação de descrição |
| `ListJobsApiIT` (1) | Listagem HTTP de cargos |
| `BackendApplicationIT` (2) | Inicialização do contexto e versão OpenAPI igual à versão Maven |

### Pirâmide de testes

A distribuição representa a **proporção de casos de teste por camada**, não cobertura de linhas ou funcionalidades:

```text
                / E2E interface \
               /      10%       \
              /------------------\
             /   API / integração  \
            /         20%           \
           /-------------------------\
          /       unitários           \
         /           70%               \
        /________________________________\
```

| Camada | Casos mapeados | Proporção atual | Alvo recomendado |
| --- | ---: | ---: | ---: |
| Unitários backend | 39 | 53,4% | 70% |
| API/integração backend | 22 | 30,1% | 20% |
| E2E frontend | 12 | 16,4% | 10% |
| **Total** | **73** | **100%** | **100%** |

A suíte mapeada tem relativamente mais testes E2E e de API do que o alvo; os testes de UI são mantidos nos fluxos críticos solicitados. O backend configura no JaCoCo um mínimo de 70% de cobertura de linhas agregada (`coverage.minimum` em `pom.xml`); esse limite é diferente da proporção da pirâmide.

### CI

O workflow `.github/workflows/frontend-e2e.yml` executa build, checagem de tipos e E2E em todo push do frontend e em pull requests para `main`; ele não é acionado por alterações no backend. Após um push bem-sucedido no frontend, `.github/workflows/notify-integration-e2e.yml` dispara a suíte integrada em `central-qa-playwright`.

Após um push bem-sucedido no backend, o workflow `.github/workflows/notify-integration-e2e.yml` daquele repositório também dispara `central-qa-playwright`, sem iniciar um novo build do frontend neste repositório. Os dois workflows de notificação precisam do secret `CENTRAL_QA_INTEGRATION_DISPATCH_TOKEN` no respectivo repositório, com permissão **Contents: read and write** em `guilhermedemouraf96/central-qa-playwright`.
