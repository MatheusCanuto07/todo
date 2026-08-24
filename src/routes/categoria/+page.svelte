<script lang="ts">
  import { enhance } from '$app/forms';
  import { invalidateAll } from '$app/navigation';
  import { showToast } from '$lib/components/toast/toastStore';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();

  function handleDelete() {
    return async ({ result }: { result: { type: string } }) => {
      if (result.type === 'success') {
        await invalidateAll();
        showToast('Categoria excluída. As tarefas relacionadas ficaram sem categoria.', 'success');
      } else {
        showToast('Não foi possível excluir a categoria.', 'error');
      }
    };
  }
</script>

<svelte:head>
  <title>Categorias</title>
  <meta name="description" content="Gerencie as categorias das suas tarefas." />
</svelte:head>

<main class="bg-base-200 min-h-screen px-4 py-10 sm:px-8">
  <section class="mx-auto max-w-5xl">
    <header class="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-4xl font-bold">Categorias</h1>
        <p class="text-base-content/70 mt-2">Organize as suas tarefas por categoria.</p>
      </div>
      <div class="flex gap-2">
        <a class="btn btn-ghost" href="/">Voltar</a>
        <a class="btn btn-primary" href="/categoria/nova">Nova categoria</a>
      </div>
    </header>

    {#if data.categories.length === 0}
      <div class="card bg-base-100 shadow-xl">
        <div class="card-body items-center py-16 text-center">
          <h2 class="text-2xl font-bold">Nenhuma categoria criada</h2>
          <p class="text-base-content/70">Crie categorias para deixar as tarefas mais organizadas.</p>
          <a class="btn btn-primary mt-3" href="/categoria/nova">Criar categoria</a>
        </div>
      </div>
    {:else}
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {#each data.categories as category (category.id)}
          <article class="card bg-base-100 shadow-lg">
            <div class="card-body gap-5">
              <h2 class="card-title text-xl">{category.name}</h2>
              <div class="card-actions justify-end">
                <a class="btn btn-info btn-sm" href={`/categoria/${category.id}`}>Editar</a>
                <form method="POST" action="?/delete" onsubmit={(event) => { if (!confirm(`Excluir a categoria “${category.name}”? As tarefas relacionadas ficarão sem categoria.`)) event.preventDefault(); }} use:enhance={handleDelete}>
                  <input name="id" type="hidden" value={category.id} />
                  <button class="btn btn-error btn-sm" type="submit">Excluir</button>
                </form>
              </div>
            </div>
          </article>
        {/each}
      </div>
    {/if}
  </section>
</main>
