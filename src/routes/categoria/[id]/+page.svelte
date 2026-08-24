<script lang="ts">
  import { onMount } from 'svelte';
  import { applyAction, enhance } from '$app/forms';
  import { goto } from '$app/navigation';
  import { showToast } from '$lib/components/toast/toastStore';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
  let errors = $state<Record<string, string>>({});
  let isSaving = $state(false);
  let nameInput: HTMLInputElement;

  onMount(() => nameInput.focus());
</script>

<svelte:head>
  <title>Editar categoria</title>
</svelte:head>

<main class="bg-base-200 min-h-screen px-4 py-10 sm:px-8">
  <form
    method="POST"
    action="?/update"
    class="card bg-base-100 mx-auto w-full max-w-xl shadow-xl"
    use:enhance={() => {
      isSaving = true;
      return async ({ result }) => {
        if (result.type === 'success') {
          showToast('Categoria atualizada com sucesso.', 'success');
          await goto('/categoria');
          return;
        }

        await applyAction(result);
        errors = result.type === 'failure' ? (result.data?.errors ?? {}) as Record<string, string> : {};
        showToast('Confira os campos destacados.', 'error');
        isSaving = false;
      };
    }}
  >
    <div class="card-body gap-5">
      <div>
        <h1 class="text-3xl font-bold">Editar categoria</h1>
        <p class="text-base-content/70 mt-2">Atualize o nome da categoria.</p>
      </div>

      <label class="form-control w-full">
        <span class="label-text label">Nome da categoria</span>
        <input bind:this={nameInput} class:input-error={Boolean(errors.name)} class="input input-bordered w-full" id="name" name="name" maxlength="80" required value={data.category.name} />
        {#if errors.name}<span class="label text-error">{errors.name}</span>{/if}
      </label>

      <div class="card-actions justify-end pt-3">
        <a class="btn btn-ghost" href="/categoria">Cancelar</a>
        <button class="btn btn-primary" disabled={isSaving} type="submit">
          {#if isSaving}<span class="loading loading-spinner"></span>{/if}
          {isSaving ? 'Salvando...' : 'Salvar categoria'}
        </button>
      </div>
    </div>
  </form>
</main>
