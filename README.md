# Todo Matheus

Aplicação de tarefas em SvelteKit, Tailwind, DaisyUI, Drizzle e Turso.

## Configuração

1. Preencha `DATABASE_URL` e `DATABASE_AUTH_TOKEN` no arquivo `.env`.
2. Instale as dependências com `npm install`.
3. Crie/sincronize a tabela com `npm run db:push`.
4. Inicie a aplicação com `npm run dev`.

O cadastro permite informar data e hora da tarefa. Na tela inicial, os filtros **A partir de** e **Até** consultam o banco pelo intervalo informado.
