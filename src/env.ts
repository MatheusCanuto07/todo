import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
  DATABASE_URL: { description: 'A string de conexão do banco Turso.' },
  DATABASE_AUTH_TOKEN: { description: 'O token de autenticação do banco Turso.' }
});
