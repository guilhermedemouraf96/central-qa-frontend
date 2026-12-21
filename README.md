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
- Cargos: `GET /jobs/list` (público para permitir seleção durante o cadastro)
- Ao entrar ou criar a conta, a navegação segue para `/projetos`.
- A tela de projetos mostra o estado vazio. A API deste backend ainda não oferece endpoints para projetos; o botão de criação informa essa limitação.
- O cadastro exibe os cargos cadastrados no backend e envia o ID selecionado em `jobId`.

O login armazena o token pelo prazo de validade retornado pelo backend. A opção “Lembre-se de mim” define se ele permanece em armazenamento local ou apenas durante a sessão do navegador.
