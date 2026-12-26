<script setup lang="ts">
	defineProps<{ message: string }>()
	const emit = defineEmits<{ dismiss: [] }>()
</script>

<template>
	<Teleport to="body">
		<div
			class="base-toast"
			:class="{ 'base-toast--visible': message }"
		>
			<p
				role="status"
				aria-live="polite"
			>
				{{ message }}
			</p>

			<button
				v-if="message"
				type="button"
				class="base-toast__close"
				aria-label="Закрыть уведомление"
				@click="emit('dismiss')"
			>
				×
			</button>
		</div>
	</Teleport>
</template>

<style scoped>
	.base-toast {
		display: flex;
		position: fixed;
		z-index: 100;
		inset-block-end: var(--space-4);
		inset-inline-end: var(--space-4);
		align-items: center;
		gap: var(--space-2);
		max-inline-size: min(24rem, calc(100vw - 2 * var(--space-4)));
		pointer-events: none;
	}

	.base-toast--visible {
		padding: var(--space-3);
		border: 1px solid var(--control-border);
		border-radius: var(--radius-panel);
		background: var(--surface);
		box-shadow: 0 4px 16px color-mix(in srgb, var(--text) 20%, transparent);
		pointer-events: auto;
	}

	.base-toast__close {
		flex-shrink: 0;
		min-block-size: 44px;
		min-inline-size: 44px;
		border-radius: var(--radius-panel);
		color: var(--text);
		font-size: var(--text-lg);
	}

	.base-toast__close:hover {
		background: var(--surface-hover);
	}

	.base-toast__close:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
</style>
