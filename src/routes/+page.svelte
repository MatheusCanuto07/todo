<script lang="ts">
  import { enhance } from '$app/forms';
  import { invalidateAll } from '$app/navigation';
  import { showToast } from '$lib/components/toast/toastStore';
  import type { PageProps } from './$types';

  const colorClasses: Record<string, string> = {
    primary: 'bg-primary text-primary-content',
    secondary: 'bg-secondary text-secondary-content',
    accent: 'bg-accent text-accent-content',
    success: 'bg-success text-success-content',
    warning: 'bg-warning text-warning-content',
    error: 'bg-error text-error-content'
  };

  let { data }: PageProps = $props();

  function formatDateTime(value: string | null) {
    return value ? new Date(value).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Sem data e hora';
  }

  function handleAction(message: string) {
    return () => async ({ result }: { result: { type: string } }) => {
      if (result.type === 'success') {
        await invalidateAll();
        showToast(message, 'success');
      } else {
        showToast('Não foi possível concluir a ação.', 'error');
      }
    };
  }
</script>

<svelte:head>
  <title>Minhas tarefas</title>
  <meta name="description" content="Organize suas tarefas." />
</svelte:head>

<main class="bg-base-200 min-h-screen px-4 py-10 sm:px-8">
  <section class="mx-auto max-w-5xl">
    <header class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-4xl font-bold">Minhas tarefas</h1>
        <p class="text-base-content/70 mt-2">Organize o seu dia de forma simples.</p>
      </div>
      <a class="btn btn-primary btn-lg" href="/nova">Nova tarefa</a>
    </header>

    <form class="card bg-base-100 mb-8 shadow-sm" method="GET">
      <div class="card-body gap-4 sm:flex-row sm:items-end">
        <label class="form-control flex-1">
          <span class="label-text label">A partir de</span>
          <input class="input input-bordered w-full" name="from" type="datetime-local" value={data.filters.from} />
        </label>
        <label class="form-control flex-1">
          <span class="label-text label">Até</span>
          <input class="input input-bordered w-full" name="to" type="datetime-local" value={data.filters.to} />
        </label>
        <div class="flex gap-2">
          <button class="btn btn-neutral" type="submit">Filtrar</button>
          <a class="btn btn-ghost" href="/">Limpar</a>
        </div>
      </div>
    </form>

    {#if data.tasks.length === 0}
      <div class="card bg-base-100 shadow-xl">
        <div class="card-body items-center py-16 text-center">
          <h2 class="text-2xl font-bold">Nenhuma tarefa encontrada</h2>
          <p class="text-base-content/70">Crie uma tarefa ou ajuste o filtro de data e hora.</p>
          <a class="btn btn-primary mt-3" href="/nova">Criar tarefa</a>
        </div>
      </div>
    {:else}
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.tasks as task (task.id)}
          <article class="card shadow-lg {colorClasses[task.color] ?? colorClasses.primary} {task.active ? '' : 'opacity-55'}">
            <div class="card-body gap-4">
              <div class="flex items-start justify-between gap-3">
                <h2 class="card-title text-xl {task.active ? '' : 'line-through'}">{task.name}</h2>
                <span class="badge badge-neutral shrink-0">{task.active ? 'Ativa' : 'Inativa'}</span>
              </div>

              <p class="text-sm opacity-90">Data e hora: {formatDateTime(task.dueAt)}</p>

              <div class="card-actions mt-2 justify-end">
                <a class="btn btn-sm btn-ghost" href={`/${task.id}`}>Editar</a>
                <form method="POST" action="?/toggleActive" use:enhance={handleAction(task.active ? 'Tarefa desativada.' : 'Tarefa reativada.')}>
                  <input name="id" type="hidden" value={task.id} />
                  <button class="btn btn-sm btn-ghost" type="submit">{task.active ? 'Desativar' : 'Reativar'}</button>
                </form>
                <form method="POST" action="?/delete" onsubmit={(event) => { if (!confirm(`Excluir “${task.name}”?`)) event.preventDefault(); }} use:enhance={handleAction('Tarefa excluída.')}>
                  <input name="id" type="hidden" value={task.id} />
                  <button class="btn btn-sm btn-ghost" type="submit">Excluir</button>
                </form>
              </div>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>
</main>
