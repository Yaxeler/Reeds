<script setup lang="ts">
	import BaseButton from '@/common/ui/BaseButton.vue'

	defineProps<{
		atEnd: boolean
		atStart: boolean
		bounded: boolean
		isPlaying: boolean
		showAutoplay: boolean
		viewportId: string
	}>()

	const emit = defineEmits<{
		browse: [direction: -1 | 1]
		toggleAutoplay: []
	}>()
</script>

<template>
	<BaseButton
		v-if="showAutoplay"
		data-catalog-rotation
		variant="icon"
		:aria-label="
			isPlaying ? 'Приостановить автопрокрутку' : 'Включить автопрокрутку'
		"
		:aria-controls="viewportId"
		type="button"
		@click="emit('toggleAutoplay')"
	>
		<Transition
			name="catalog-carousel-icon"
			mode="out-in"
		>
			<Icon
				:key="isPlaying ? 'pause' : 'play'"
				:name="isPlaying ? 'lucide:pause' : 'lucide:play'"
				mode="svg"
				aria-hidden="true"
			/>
		</Transition>
	</BaseButton>

	<BaseButton
		variant="icon"
		aria-label="Предыдущие произведения"
		:aria-controls="viewportId"
		:aria-disabled="bounded ? atStart : undefined"
		type="button"
		@click="emit('browse', -1)"
	>
		<Icon
			name="lucide:arrow-left"
			mode="svg"
			aria-hidden="true"
		/>
	</BaseButton>

	<BaseButton
		variant="icon"
		aria-label="Следующие произведения"
		:aria-controls="viewportId"
		:aria-disabled="bounded ? atEnd : undefined"
		type="button"
		@click="emit('browse', 1)"
	>
		<Icon
			name="lucide:arrow-right"
			mode="svg"
			aria-hidden="true"
		/>
	</BaseButton>
</template>

<style scoped>
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.catalog-carousel-icon-enter-active,
		.catalog-carousel-icon-leave-active {
			transition:
				opacity 120ms ease-out,
				transform 120ms ease-out;
		}

		.catalog-carousel-icon-enter-from,
		.catalog-carousel-icon-leave-to {
			transform: scale(0.75);
			opacity: 0;
		}
	}
</style>
