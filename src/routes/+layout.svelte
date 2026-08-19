<script lang="ts">
  import '../app.css';
  import Toast from '$lib/components/toast/Toast.svelte';
  let { children } = $props();
</script>

<svelte:head>
  <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
</svelte:head>

{@render children()}
<Toast />
