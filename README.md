# 🫂 Projeto - Sistema da ONG Obras Sociais Padre Romeu da Fonte

![status](https://img.shields.io/badge/status-em%20desenvolvimento-yellow)
![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)

Sistema web desenvolvido para apoiar a gestão e a divulgação das **Obras Sociais Padre Romeu da Fonte**, organização que dá continuidade ao legado do Monsenhor Romeu Gusmão da Fonte (1929–2026), pároco da Paróquia de Nossa Senhora do Rosário e Santa Luzia, no bairro da Torre, Zona Oeste do Recife (PE).

## 💙 Sobre a ONG

Monsenhor Romeu esteve à frente da Paróquia da Torre por mais de seis décadas, a partir de 1958, e a sua história se confunde com a do bairro. Entre as ações associadas a ele estão o aterro de um antigo lixão para a construção da Vila Santa Luzia e a criação de um centro comunitário que oferece atendimentos à população, como ambulatório médico, assistência psicológica e assistência jurídica.

Este projeto nasce para dar às Obras Sociais uma ferramenta digital que facilite o dia a dia da instituição, organize as informações de quem é atendido e fortaleça a conexão com a comunidade e com quem colabora com a causa.

Atualmente são 8 frentes de Assistência Social, de Educação de Crianças até os Idosos.

### 🫂 Projetos

- Projeto Meu Renascer (Crianças)
- Pastoral do Pão e Sorriso (Assistência Alimentar)
- Segurança Alimentar (Cestas Básicas)
- Pastoral da Pessoa Idosa
- Pastoral da Pessoa com Deficiência
- Evangelização 2000 (Mulheres e mães solos)
- COMIPA - Casa do Pão (Um dia na semana, Assistência Alimentar)
- Ambulatório Santa Luzia (Saúde e Bem-Estar)

A maioria desses projetos, sendo atendidos no Bairro da Torre e na Vila Santa Luzia.

## ✨ Funcionalidades

> Este é um projeto em desenvolvimento. A lista abaixo reflete o escopo planejado e pode mudar.

- 🔐 Autenticação e controle de acesso para a equipe
- 🧾 Cadastro de pessoas atendidas, voluntários e doadores, com validação de CPF/CNPJ
- 🗂️ Registro e acompanhamento dos atendimentos
- 🤖 Recursos de IA generativa para apoiar tarefas da equipe (resumos, sugestões e automações)
- 📱 Interface responsiva e acessível

## 🛠️ Tecnologias

| Área | Tecnologias |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router) e [React 19](https://react.dev/) |
| Linguagem | [TypeScript](https://www.typescriptlang.org/) |
| Estilização | [Tailwind CSS 4](https://tailwindcss.com/) |
| Ícones | [Lucide React](https://lucide.dev/) e [React Icons](https://react-icons.github.io/react-icons/) |
| Banco relacional | [PostgreSQL](https://www.postgresql.org/) com [Prisma ORM 7](https://www.prisma.io/) e `@prisma/adapter-pg` |
| Banco de documentos | [MongoDB](https://www.mongodb.com/) com [Mongoose 9](https://mongoosejs.com/) |
| Autenticação | [jose](https://github.com/panva/jose) (JWT) |
| Validação | [Zod 4](https://zod.dev/) e `cpf-cnpj-validator` |
| Inteligência artificial | [Vercel AI SDK](https://ai-sdk.dev/) com provedores Google (`@ai-sdk/google`) e OpenAI (`@ai-sdk/openai`) |
| Qualidade de código | [ESLint 9](https://eslint.org/) com `eslint-config-next` |

## 🚀 Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) 20 ou superior
- Um gerenciador de pacotes (npm, pnpm ou yarn)
- Uma instância de PostgreSQL
- Uma instância de MongoDB
- Chaves de API dos provedores de IA utilizados (Google e/ou OpenAI)

## 🔒 Privacidade e dados pessoais

O sistema lida com dados de pessoas em situação de vulnerabilidade e de colaboradores. Por isso, o projeto deve seguir a [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm): coletar apenas o necessário, restringir o acesso à equipe autorizada e proteger as credenciais e os dados armazenados.

## 🕊️ Em memória

Em homenagem ao Monsenhor Romeu Gusmão da Fonte, cuja vida foi dedicada ao serviço da comunidade da Torre.
