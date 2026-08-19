<script lang="ts">
  import { fly } from 'svelte/transition';
  import { toasts } from './toastStore';
</script>

<div class="fixed top-5 right-5 z-50 flex flex-col gap-2">
  {#each $toasts as toast (toast.id)}
    <div
      class="alert shadow-lg {toast.type === 'success' ? 'alert-success' : toast.type === 'error' ? 'alert-error' : 'alert-info'}"
      in:fly={{ y: -20, duration: 200 }}
      out:fly={{ y: -20, duration: 200 }}
    >
      <span>{toast.message}</span>
    </div>
  {/each}
</div>
