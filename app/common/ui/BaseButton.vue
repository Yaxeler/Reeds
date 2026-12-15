<script setup lang="ts">
	import { Primitive } from 'reka-ui'

	withDefaults(
		defineProps<{
			asChild?: boolean
			variant?: 'ghost' | 'outline' | 'primary'
		}>(),
		{ variant: 'primary' },
	)
</script>

<template>
	<Primitive
		as="button"
		:as-child="asChild"
		:class="['base-button', `base-button--${variant}`]"
	>
		<slot></slot>
	</Primitive>
</template>

<style scoped>
	.base-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		min-block-size: max(44px, 2.5rem);
		max-inline-size: 100%;
		padding: var(--space-2) var(--space-4);
		border: 1px solid transparent;
		border-radius: var(--radius-control);
		color: var(--accent);
		font-weight: var(--font-weight-bold);
		text-align: center;
		text-decoration: none;
	}

	.base-button--primary {
		background: var(--accent);
		color: var(--on-accent);
	}

	.base-button--primary:disabled {
		background: var(--disabled-bg);
		color: var(--text-muted);
		cursor: default;
	}

	.base-button--primary:where(:not(:disabled)):hover {
		background: var(--accent-hover);
	}

	.base-button--outline {
		border-color: var(--control-border);
		background: var(--surface);
	}

	.base-button--outline:hover,
	.base-button--ghost:hover {
		background: var(--surface-hover);
	}

	.base-button--outline:hover {
		border-color: var(--accent);
	}

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.base-button {
			transition:
				background-color 180ms ease-out,
				border-color 180ms ease-out,
				transform 180ms ease-out;
		}

		.base-button:where(:not(:disabled)):hover {
			transform: translateY(-1px);
		}
	}

	.base-button:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
