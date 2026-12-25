<script setup lang="ts">
	import { NumberFieldInput, NumberFieldRoot } from 'reka-ui'

	const props = withDefaults(
		defineProps<{
			id: string
			label: string
			max: number
			min: number
			scale?: number
			step: number
			unit?: string
		}>(),
		{ scale: 1, unit: '' },
	)
	const value = defineModel<number>({ required: true })
	const displayValue = computed(() =>
		Number((value.value * props.scale).toFixed(3)),
	)
	const unitLabel = computed(() => (props.unit === '%' ? ' (в процентах)' : ''))

	function updateValue(entered: number | undefined) {
		if (entered !== undefined) value.value = entered / props.scale
	}
</script>

<template>
	<div class="reading-number">
		<label
			class="reading-number__label"
			:for="id"
		>
			{{ label }}
		</label>

		<input
			:id="id"
			v-model.number="value"
			class="reading-number__range"
			:aria-valuetext="`${displayValue.toLocaleString('ru')}${unit}`"
			:max="max"
			:min="min"
			:step="step"
			type="range"
		/>

		<NumberFieldRoot
			as="span"
			class="reading-number__entry"
			locale="ru-RU"
			:model-value="displayValue"
			:max="max * scale"
			:min="min * scale"
			:step="step * scale"
			:step-snapping="false"
			:format-options="{ maximumFractionDigits: 3, useGrouping: false }"
			disable-wheel-change
			@update:model-value="updateValue"
		>
			<NumberFieldInput
				class="reading-number__field"
				:aria-label="`${label}${unitLabel}, ручной ввод`"
				:style="{ '--reading-number-characters': String(displayValue).length }"
			/>

			<span
				v-if="unit"
				aria-hidden="true"
			>
				{{ unit }}
			</span>
		</NumberFieldRoot>
	</div>
</template>

<style scoped>
	.reading-number {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-1) var(--space-2);
		font-size: var(--text-sm);
	}

	.reading-number__label {
		grid-column: 1 / -1;
	}

	.reading-number__entry {
		display: flex;
		align-items: center;
		gap: var(--space-1);
		color: var(--accent);
	}

	.reading-number__field {
		min-block-size: 2rem;
		inline-size: calc(
			var(--reading-number-characters) * 1ch + 2 * var(--space-2) + 2px
		);
		min-inline-size: 2rem;
		max-inline-size: 6rem;
		padding-inline: var(--space-2);
		border: 1px solid var(--control-border);
		border-radius: var(--radius-control);
		background: var(--surface);
		color: var(--text);
		font-variant-numeric: tabular-nums;
		text-align: center;
	}

	@supports (field-sizing: content) {
		.reading-number__field {
			inline-size: auto;
			field-sizing: content;
		}
	}

	.reading-number__field:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.reading-number__range {
		min-block-size: 2.5rem;
		inline-size: 100%;
		min-inline-size: 0;
		margin: 0;
		accent-color: var(--accent);
	}
</style>
