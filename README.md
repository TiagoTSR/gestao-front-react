# 💼 Gestão Financeira (Frontend React)

[![Next.js 16](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6.svg)](https://www.typescriptlang.org/)
[![PrimeReact](https://img.shields.io/badge/PrimeReact-10-blue.svg)](https://primereact.org/)

Interface web para gestão financeira desenvolvida com **React 19**, **Next.js 16** e **PrimeReact**. A aplicação utiliza a API REST do projeto para autenticação e gestão de lançamentos e pessoas.

---

## 🌐 Ecossistema do Projeto

- **Backend:** [Gestão Financeira API](https://github.com/TiagoTSR/gestao-financeira-api), desenvolvido com Java e Spring Boot.
- **Frontend React:** esta aplicação.
- **Frontend Angular:** [gestao-financeira-frontAngular](https://github.com/TiagoTSR/gestao-financeira-frontAngular), outra interface integrada à API.

O endereço da API anteriormente hospedada no Railway expirou. Configure uma API disponível para utilizar a aplicação.

---

## 📌 Sumário

- [Tecnologias Utilizadas](#️-tecnologias-utilizadas)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Módulos e Recursos](#-módulos-e-recursos)
- [Autenticação e Segurança](#️-autenticação-e-segurança)
- [Variáveis de Ambiente](#️-variáveis-de-ambiente)
- [Como Executar Localmente](#-como-executar-localmente)
- [Compilação de Produção](#-compilação-de-produção)
- [Testes e Verificação](#-testes-e-verificação)
- [Padrão de Commits](#️-padrão-de-commits)
- [Autor](#-autor)

---

## 🛠️ Tecnologias Utilizadas

| Tecnologia | Uso |
|---|---|
| Next.js 16 e React 19 | Aplicação e rotas com App Router |
| TypeScript | Tipagem dos componentes, modelos e serviços |
| PrimeReact, PrimeFlex e PrimeIcons | Componentes e estilos da interface |
| Axios | Comunicação HTTP e interceptores |
| Vitest e Testing Library | Testes de serviços e componentes |

---

## 📂 Estrutura do Projeto

```text
app/              # Layout e páginas do App Router
├── login/        # Autenticação
├── lancamentos/  # Pesquisa, criação e edição de lançamentos
└── pessoas/      # Pesquisa, criação e edição de pessoas
components/       # Componentes de interface, proteção de rotas e providers
context/          # Estado de autenticação
models/           # Tipos e modelos de dados
services/         # Cliente HTTP e serviços da API
public/           # Arquivos estáticos
```

---

## 🚀 Módulos e Recursos

- **Autenticação:** login, sessão persistida no navegador e proteção das páginas.
- **Lançamentos:** pesquisa, cadastro e edição de receitas e despesas.
- **Pessoas:** pesquisa, cadastro e edição.
- **Página inicial:** cartões de receitas, despesas e saldo. Os valores exibidos atualmente são exemplos fixos, não indicadores obtidos da API.

As rotas principais são `/`, `/login`, `/lancamentos` e `/pessoas`; as rotas de criação e edição ficam dentro de cada módulo.

---

## 🛡️ Autenticação e Segurança

O `AuthContext` gerencia a sessão e mantém tokens e dados do usuário no `localStorage`. O `AuthGuard` protege as páginas. O cliente Axios adiciona o token Bearer às requisições aplicáveis e usa credenciais nas chamadas à API. Para operações que alteram dados, obtém um token em `/auth/csrf` e o envia no cabeçalho `X-XSRF-TOKEN`; em respostas 401 elegíveis, tenta renovar o token e repetir a requisição.

Para acesso entre origens, configure na API o CORS para permitir a origem exata da interface e credenciais. Em produção, ajuste os atributos dos cookies conforme o protocolo e os domínios usados.

---

## ⚙️ Variáveis de Ambiente

| Variável | Finalidade | Valor padrão |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL base da API acessada pelo navegador | `http://localhost:8080` |

Para utilizar a API do Docker Compose local, crie `.env.local` na raiz deste frontend:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8081
```

Reinicie o servidor de desenvolvimento após alterar o arquivo. Variáveis `NEXT_PUBLIC_` são públicas no código enviado ao navegador: não inclua senhas ou segredos. Em produção, defina a URL pública antes do build; alterá-la depois exige gerar uma nova versão da aplicação.

---

## 💻 Como Executar Localmente

### Pré-requisitos

- Node.js `>=20.9.0` e npm.
- API e suas dependências em execução. No Docker Compose da API, a porta publicada é `8081`; consulte o README da API para configurar o `.env` e iniciar os serviços.

### Instalação e execução

No diretório do frontend React, configure `.env.local` conforme necessário e execute:

```bash
npm ci
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000). Sem `NEXT_PUBLIC_API_URL`, o frontend utiliza `http://localhost:8080`.

---

## 📦 Compilação de Produção

Configure `NEXT_PUBLIC_API_URL` com o endereço da API para o ambiente desejado e execute:

```bash
npm run build
npm start
```

O primeiro comando gera a aplicação em `.next/`; o segundo inicia o servidor de produção. Para simular produção localmente com a API do Compose, use `NEXT_PUBLIC_API_URL=http://localhost:8081` em `.env.local` antes do build e acesse [http://localhost:3000](http://localhost:3000). Autorize a origem da interface no CORS da API.

---

## 🧪 Testes e Verificação

```bash
# Executar a suíte uma vez
npm test

# Acompanhar alterações
npm run test:watch

# Executar o ESLint
npm run lint
```

Os arquivos `*.test.ts` e `*.test.tsx` ficam próximos aos serviços e componentes testados.

---

## 🏷️ Padrão de Commits

O projeto segue Conventional Commits: `feat:` para funcionalidades, `fix:` para correções, `refactor:` para refatorações, `test:` para testes, `docs:` para documentação e `ci:` para integração contínua.

---

## 👨‍💻 Autor

Desenvolvido por **Tiago Silva Rufiniano** — [@TiagoTSR](https://github.com/TiagoTSR).
