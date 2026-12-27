<script setup lang="ts">
	import AppHeader from '@/core/ui/AppHeader.vue'
</script>

<template>
	<a
		class="layout-skip"
		href="#main-content"
	>
		Перейти к содержимому
	</a>

	<AppHeader />

	<main
		id="main-content"
		tabindex="-1"
	>
		<slot></slot>
	</main>
</template>

<style scoped>
	.layout-skip {
		position: fixed;
		z-index: 1;
		inset-block-start: var(--space-2);
		inset-inline-start: var(--space-2);
		padding: var(--space-2) var(--space-3);
		border: 1px solid var(--control-border);
		border-radius: var(--radius-panel);
		background: var(--surface);
	}

	.layout-skip:not(:focus) {
		clip-path: inset(100%);
	}
</style>
