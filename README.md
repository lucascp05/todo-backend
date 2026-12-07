# Todo Backend

API REST de tarefas feita com **NestJS**, **TypeORM** e **PostgreSQL**. É o back-end do quadro Kanban [todo-frontend](https://github.com/lucascp05/todo-frontend).

![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat-square&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-FE0803?style=flat-square&logo=typeorm&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=flat-square&logo=jest&logoColor=white)

## Funcionalidades

- CRUD completo de tarefas
- Status da tarefa (`todo`, `doing`, `done`) usado pelas colunas do Kanban
- Validação de entrada com **class-validator** e `ValidationPipe` global, com mensagens em português
- `UpdateTaskDto` derivado de `CreateTaskDto` com `PartialType`, para atualizações parciais
- Testes unitários do controller e do service com Jest

## Arquitetura

O projeto segue a organização em módulos do NestJS:

```
src/
├── app.module.ts            # conexão com o PostgreSQL via TypeORM
├── main.ts                  # bootstrap e ValidationPipe global
└── tasks/
    ├── dto/                 # CreateTaskDto e UpdateTaskDto
    ├── entities/task.entity.ts
    ├── tasks.controller.ts  # rotas HTTP
    ├── tasks.service.ts     # regras e acesso ao repositório
    └── *.spec.ts            # testes
```

### Entidade `Task`

| Campo | Tipo | Observação |
| --- | --- | --- |
| `id` | UUID | Gerado automaticamente |
| `title` | texto | Obrigatório |
| `description` | texto | Opcional |
| `status` | texto | Padrão `todo` |
| `createdAt` | data | Preenchido na criação |

## Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| `POST` | `/tasks` | Cria uma tarefa |
| `GET` | `/tasks` | Lista as tarefas |
| `GET` | `/tasks/:id` | Busca uma tarefa |
| `PATCH` | `/tasks/:id` | Atualiza título, descrição ou status |
| `DELETE` | `/tasks/:id` | Remove uma tarefa |

Exemplo de criação:

```http
POST /tasks
Content-Type: application/json

{
  "title": "Estudar NestJS",
  "description": "Módulos, DTOs e validação"
}
```

Se `title` vier vazio, a API responde **400** com a mensagem `O título é obrigatório`.

## Como executar

Requer Node.js 20 ou superior e um PostgreSQL acessível em `localhost:5432` com o banco `todo_db`. As credenciais ficam em `src/app.module.ts`.

Para subir o banco com Docker:

```bash
docker run -d --name todo-db -p 5432:5432 \
  -e POSTGRES_PASSWORD=123456 -e POSTGRES_DB=todo_db postgres:17-alpine
```

Depois:

```bash
git clone https://github.com/lucascp05/todo-backend.git
cd todo-backend
npm install
npm run start:dev
```

A API sobe em `http://localhost:3000`. Com `synchronize: true`, o TypeORM cria a tabela na primeira execução.

| Comando | O que faz |
| --- | --- |
| `npm run start:dev` | Servidor com recarregamento automático |
| `npm run build` | Compila para `dist/` |
| `npm test` | Testes unitários |
| `npm run test:e2e` | Testes end-to-end |
| `npm run lint` | ESLint com Prettier |

## Histórico

A primeira versão usava Prisma; o acesso a dados foi migrado para **TypeORM** junto com a validação por class-validator.

## Próximos passos

- Ler as credenciais do banco de variáveis de ambiente (`@nestjs/config`)
- Substituir `synchronize` por migrações versionadas
- Adicionar autenticação de usuários

---

Desenvolvido por [Lucas Assis da Costa Pereira](https://github.com/lucascp05).
