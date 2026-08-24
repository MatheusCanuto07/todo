<script lang="ts">
  import { onMount } from 'svelte';
  import { applyAction, enhance } from '$app/forms';
  import { goto } from '$app/navigation';
  import { showToast } from '$lib/components/toast/toastStore';
  import { TASK_COLORS, TASK_COLOR_LABELS } from '$lib/task-colors';
  import type { Category, Task } from '$lib/server/schema';

  type FormErrors = Partial<Record<'name' | 'color' | 'active' | 'dueAt' | 'categoryId', string>>;

  let { task = null, categories = [], errors = $bindable({}) }: { task?: Task | null; categories?: Category[]; errors?: FormErrors } = $props();
  let isSaving = $state(false);
  let nameInput: HTMLInputElement;
  const isNew = $derived(task === null);

  onMount(() => nameInput.focus());
</script>

<form
  method="POST"
  action={isNew ? '?/create' : '?/update'}
  class="card bg-base-100 mx-auto w-full max-w-2xl shadow-xl"
  use:enhance={() => {
    isSaving = true;
    return async ({ result }) => {
      if (result.type === 'success') {
        showToast(isNew ? 'Tarefa criada com sucesso.' : 'Tarefa atualizada com sucesso.', 'success');
        await goto('/');
        return;
      }

      await applyAction(result);
      if (result.type === 'failure') {
        errors = (result.data?.errors ?? {}) as FormErrors;
        showToast('Confira os campos destacados.', 'error');
      } else {
        showToast('Não foi possível salvar a tarefa.', 'error');
      }
      isSaving = false;
    };
  }}
>
  <div class="card-body gap-5">
    <div>
      <h1 class="text-3xl font-bold">{isNew ? 'Nova tarefa' : 'Editar tarefa'}</h1>
      <p class="text-base-content/70 mt-2">Organize o que precisa ser feito.</p>
    </div>

    <label class="form-control w-full">
      <span class="label-text label">Nome da tarefa</span>
      <input
        class:input-error={Boolean(errors.name)}
        class="input input-bordered w-full"
        id="name"
        name="name"
        bind:this={nameInput}
        maxlength="120"
        placeholder="Ex.: Enviar relatório"
        required
        value={task?.name ?? ''}
      />
      {#if errors.name}<span class="label text-error">{errors.name}</span>{/if}
    </label>

    <div class="grid gap-5 sm:grid-cols-2">
      <label class="form-control w-full">
        <span class="label-text label">Data e hora</span>
        <input
          class:input-error={Boolean(errors.dueAt)}
          class="input input-bordered w-full"
          id="dueAt"
          name="dueAt"
          type="datetime-local"
          value={task?.dueAt ?? ''}
        />
        {#if errors.dueAt}<span class="label text-error">{errors.dueAt}</span>{/if}
      </label>

      <label class="form-control w-full">
        <span class="label-text label">Situação</span>
        <select class:select-error={Boolean(errors.active)} class="select select-bordered w-full" id="active" name="active" value={task?.active === false ? 'false' : 'true'}>
          <option value="true">Ativa</option>
          <option value="false">Inativa</option>
        </select>
        {#if errors.active}<span class="label text-error">{errors.active}</span>{/if}
      </label>

      <label class="form-control w-full">
        <span class="label-text label">Categoria</span>
        <select class:select-error={Boolean(errors.categoryId)} class="select select-bordered w-full" id="categoryId" name="categoryId" value={task?.categoryId ?? ''}>
          <option value="">Sem categoria</option>
          {#each categories as category}
            <option value={category.id}>{category.name}</option>
          {/each}
        </select>
        {#if errors.categoryId}<span class="label text-error">{errors.categoryId}</span>{/if}
      </label>
    </div>

    <label class="form-control w-full">
      <span class="label-text label">Estilo de cor</span>
      <select class:select-error={Boolean(errors.color)} class="select select-bordered w-full" id="color" name="color" value={task?.color ?? 'primary'}>
        {#each TASK_COLORS as color}
          <option value={color}>{TASK_COLOR_LABELS[color]}</option>
        {/each}
      </select>
      <span class="label-text-alt text-base-content/70 mt-1">A aparência acompanha o tema selecionado.</span>
      {#if errors.color}<span class="label text-error">{errors.color}</span>{/if}
    </label>

    <div class="card-actions justify-end pt-3">
      <a class="btn btn-ghost" href="/">Cancelar</a>
      <button class="btn btn-primary" disabled={isSaving} type="submit">
        {#if isSaving}<span class="loading loading-spinner"></span>{/if}
        {isSaving ? 'Salvando...' : 'Salvar tarefa'}
      </button>
    </div>
  </div>
</form>
