<script setup lang="ts">
	import BaseButton from '@/common/ui/BaseButton.vue'

	defineProps<{ description: string; label: string }>()

	const labelId = useId()
	const descriptionId = useId()
</script>

<template>
	<BaseButton
		class="reading-action-button"
		variant="ghost"
		type="button"
		:aria-labelledby="labelId"
		:aria-describedby="descriptionId"
	>
		<span :id="labelId">{{ label }}</span>

		<span
			:id="descriptionId"
			class="reading-action-button__description"
		>
			{{ description }}
		</span>
	</BaseButton>
</template>

<style scoped>
	.reading-action-button {
		flex-direction: column;
		align-items: start;
		gap: 0;
		min-block-size: 44px;
		inline-size: 100%;
		padding: var(--space-1) var(--reader-tool-inset, var(--space-2));
		color: var(--text);
		text-align: start;
	}

	.reading-action-button__description {
		color: var(--text-muted);
		font-size: var(--text-xs);
		font-weight: var(--font-weight-regular);
		line-height: var(--line-height-heading);
	}
</style>
