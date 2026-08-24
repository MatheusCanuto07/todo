<script lang="ts">
  import TaskForm from '$lib/components/form/TaskForm.svelte';
  import type { PageProps } from './$types';

  let { data }: PageProps = $props();
</script>

<main class="bg-base-200 min-h-screen px-4 py-10 sm:px-8">
  <TaskForm task={data.task} categories={data.categories} />
</main>
