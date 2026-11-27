<script setup lang="ts">
	import { Label } from 'reka-ui'

	defineProps<{
		id: string
		label: string
		placeholder?: string
		required?: boolean
		rows?: number
	}>()
	const model = defineModel<string>({ required: true })
</script>

<template>
	<div class="base-textarea">
		<Label
			:for="id"
			class="base-textarea__label"
		>
			{{ label }}
		</Label>

		<textarea
			:id="id"
			v-model="model"
			class="base-textarea__input"
			:placeholder="placeholder"
			:required="required"
			:rows="rows"
		></textarea>
	</div>
</template>

<style scoped>
	.base-textarea {
		display: grid;
		gap: var(--space-2);
	}

	.base-textarea__label {
		font-weight: var(--font-weight-bold);
	}

	.base-textarea__input {
		inline-size: 100%;
		min-inline-size: 0;
		padding: var(--space-3);
		border: 1px solid var(--control-border);
		border-radius: var(--radius-control);
		background: var(--surface);
		color: var(--text);
		resize: vertical;
	}

	.base-textarea__input::placeholder {
		color: var(--text-muted);
	}

	.base-textarea__input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
</style>
