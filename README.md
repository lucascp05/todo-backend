# TaskManager Pro — Backend

API REST com NestJS, TypeScript, TypeORM e PostgreSQL para o [frontend React](https://github.com/lucascp05/todo-frontend).

## Desenvolvimento

```bash
npm ci
npm run start:dev
```

Configure as variáveis no ambiente do processo: o projeto não carrega arquivos `.env` automaticamente. Consulte `.env.example` para valores ilustrativos. Nunca publique credenciais.

| Variável | Finalidade |
| --- | --- |
| `DATABASE_URL` | Conexão PostgreSQL; prioridade sobre as variáveis individuais |
| `DB_HOST`, `DB_PORT` | Host e porta locais; padrões `localhost` e `5432` |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Configuração individual do banco local |
| `FRONTEND_ORIGINS` | Origens CORS separadas por vírgula; padrão `http://localhost:5173` |
| `PORT` | Porta HTTP; padrão `3000` |
| `NODE_ENV` | Use `production` no ambiente publicado |
| `DB_SYNCHRONIZE` | Em produção, `true` habilita sincronização do esquema |

Em desenvolvimento, a sincronização do esquema está habilitada. Em produção, mantenha `DB_SYNCHRONIZE=false` após a criação inicial e use migrations para futuras alterações.

## Endpoints

| Método | Rota | Operação |
| --- | --- | --- |
| POST | `/tasks` | Criar com `title` e `description` opcional |
| GET | `/tasks` | Listar tarefas |
| GET | `/tasks/:id` | Consultar tarefa |
| PATCH | `/tasks/:id` | Atualizar título, descrição ou status |
| DELETE | `/tasks/:id` | Excluir tarefa |

Os IDs devem ser UUIDs. O título é normalizado, obrigatório e limitado a 255 caracteres. Status aceitos: `todo`, `doing`, `done`. Campos desconhecidos, atualizações vazias e valores inválidos retornam `400`; tarefas inexistentes retornam `404`.

## Verificação

```bash
npm run build
npm test -- --runInBand
npm run test:e2e -- --runInBand
npx eslint "{src,test}/**/*.ts"
```

Os testes HTTP usam um repositório simulado e não gravam em banco real.

## Publicação

Na Vercel, use a raiz deste repositório e configure `DATABASE_URL`, `FRONTEND_ORIGINS`, `NODE_ENV=production` e `DB_SYNCHRONIZE=false`. Para um banco novo, inicialize o esquema antes de manter a sincronização desabilitada.

A API não possui autenticação: as tarefas são compartilhadas entre todos os visitantes.
