<script setup lang="ts">
	import { annotate } from 'rough-notation'

	import type { SetupValue } from '@/modules/reader'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import {
		getSetupOptions,
		getSetupSettings,
		readingStyle,
		setupLabels,
		setupOptionLabels,
		setupSteps,
		useReadingSettings,
		widthStep,
	} from '@/modules/reader'

	definePageMeta({ scrollToTop: false })

	const {
		applySettings,
		settings,
		settingsStorageFailed,
		settingsStorageMessage,
	} = useReadingSettings()
	const initial = { ...settings.value }
	const route = useRoute()
	const returnTo = computed(() => {
		const destination = route.query.returnTo
		return typeof destination === 'string' &&
			/^\/read(?:\/[a-z\d-]+|\?(?:example|file|preview)=1)?$/u.test(destination)
			? destination
			: '/'
	})
	const wideScreen = matchMedia('(width > 42rem)')
	const wide = ref(wideScreen.matches)
	const allSteps = [...setupSteps, widthStep]
	const steps = computed(() => (wide.value ? allSteps : setupSteps))
	const index = ref(0)
	const decisions = shallowRef<(null | SetupValue)[]>([])
	const title = useTemplateRef<HTMLElement>('title')
	const titleText = useTemplateRef<HTMLElement>('titleText')
	const stepHeading = useTemplateRef<HTMLElement>('stepHeading')
	const isApplying = ref(false)
	const saveAttempted = ref(false)
	const step = computed(() => steps.value[index.value])
	const passage = computed(() => {
		if (step.value?.setting === 'lineWidth') {
			return 'К вечеру туман рассеялся, и над рекой зажглись звёзды.'
		}
		if (!step.value || step.value.setting === 'leading') {
			return 'Река тиха.\nСветает.'
		}
		return 'Свет в окнах.'
	})
	const preview = computed(() =>
		getSetupSettings(
			initial,
			allSteps,
			step.value ? decisions.value.slice(0, index.value) : decisions.value,
		),
	)
	const choices = computed(() => {
		const current = step.value
		if (!current) return []
		return getSetupOptions(preview.value, current).map(
			(value, optionIndex) => ({
				label: setupOptionLabels[current.setting][optionIndex],
				settings: getSetupSettings(preview.value, [current], [value]),
				value,
			}),
		)
	})
	const sampleScale = computed(() =>
		Math.min(
			1,
			1.6 /
				Math.max(
					preview.value.size,
					...choices.value.map(({ settings }) => settings.size),
				),
		),
	)

	useHead({ title: 'Подбор настроек чтения — Reeds' })
	function updateWidth(event: MediaQueryListEvent) {
		const wasOnWidthStep = step.value?.setting === 'lineWidth'
		const wasComplete = !step.value
		wide.value = event.matches
		if (wasComplete) index.value = steps.value.length
		else if (wasOnWidthStep && !wide.value) {
			decisions.value = decisions.value.slice(0, setupSteps.length)
			void showStep(steps.value.length)
		}
	}

	onMounted(() => {
		wideScreen.addEventListener('change', updateWidth)
		window.scrollTo({ behavior: 'instant', top: 0 })
		title.value?.focus({ preventScroll: true })
		if (!titleText.value) return
		const underline = annotate(titleText.value, {
			animate: !matchMedia('(prefers-reduced-motion: reduce)').matches,
			animationDuration: 850,
			color: 'var(--accent)',
			iterations: 1,
			multiline: true,
			padding: [0, 0, 7, 0],
			strokeWidth: 2,
			type: 'underline',
		})
		underline.show()
		onBeforeUnmount(() => underline.remove())
	})
	onBeforeUnmount(() => wideScreen.removeEventListener('change', updateWidth))

	async function apply() {
		if (isApplying.value) return
		isApplying.value = true
		saveAttempted.value = true
		try {
			await applySettings(preview.value)
			if (!settingsStorageFailed.value) await navigateTo(returnTo.value)
		} finally {
			isApplying.value = false
		}
	}

	function choose(value: null | SetupValue) {
		decisions.value = [...decisions.value.slice(0, index.value), value]
		return showStep(index.value + 1)
	}

	async function showStep(next: number) {
		index.value = next
		await nextTick()
		stepHeading.value?.focus({ preventScroll: true })
		stepHeading.value?.scrollIntoView({ behavior: 'instant', block: 'nearest' })
	}
</script>

<template>
	<section
		class="setup"
		aria-labelledby="setup-title"
		:style="{ '--setup-sample-scale': sampleScale }"
	>
		<header class="setup__intro">
			<h1
				id="setup-title"
				ref="title"
				class="setup__title"
				tabindex="-1"
			>
				<span ref="titleText">Подбор настроек чтения</span>
			</h1>

			<BaseButton
				as-child
				variant="outline"
			>
				<NuxtLink :to="returnTo">Выйти из мастера</NuxtLink>
			</BaseButton>
		</header>

		<template v-if="step">
			<div class="setup__step">
				<h2
					ref="stepHeading"
					class="setup__heading"
					tabindex="-1"
				>
					<span class="setup__progress">
						Шаг {{ index + 1 }} из {{ steps.length }}
					</span>
					{{ setupLabels[step.setting] }}
				</h2>

				<p class="setup__instruction">
					Выберите, в каком варианте текст читается легче.
				</p>
			</div>

			<div
				:key="index"
				class="setup__options"
				:class="{ 'setup__options--width': step.setting === 'lineWidth' }"
			>
				<button
					v-for="choice in choices"
					:key="choice.value"
					class="setup__option"
					type="button"
					:aria-label="choice.label"
					@click="choose(choice.value)"
				>
					<span class="setup__option-title">{{ choice.label }}</span>

					<span
						class="setup__sample"
						:style="readingStyle(choice.settings)"
					>
						{{ passage }}
					</span>
				</button>
			</div>

			<div class="setup__actions">
				<BaseButton
					v-if="index > 0"
					variant="outline"
					type="button"
					@click="showStep(index - 1)"
				>
					Назад
				</BaseButton>

				<BaseButton
					variant="ghost"
					type="button"
					@click="choose(null)"
				>
					Пропустить шаг
				</BaseButton>
			</div>
		</template>

		<template v-else>
			<h2
				ref="stepHeading"
				class="setup__heading"
				tabindex="-1"
			>
				Ваши настройки
			</h2>

			<div class="setup__preview">
				<p
					class="setup__sample"
					:style="readingStyle(preview)"
				>
					{{ passage }}
				</p>
			</div>

			<p
				v-if="saveAttempted && settingsStorageMessage"
				role="status"
			>
				{{ settingsStorageMessage }}
			</p>

			<div class="setup__actions">
				<BaseButton
					:disabled="isApplying"
					type="button"
					@click="apply"
				>
					Применить настройки
				</BaseButton>

				<BaseButton
					:disabled="isApplying"
					variant="outline"
					type="button"
					@click="showStep(index - 1)"
				>
					Назад
				</BaseButton>

				<BaseButton
					v-if="saveAttempted && settingsStorageFailed"
					as-child
					variant="ghost"
				>
					<NuxtLink :to="returnTo">Продолжить чтение</NuxtLink>
				</BaseButton>
			</div>
		</template>
	</section>
</template>

<style scoped>
	.setup {
		display: grid;
		gap: var(--space-4);
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: var(--space-6) var(--space-4);
	}

	.setup__intro {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-2);
	}

	.setup__title {
		position: relative;
		font-family: var(--font-family-display);
		font-size: clamp(2rem, 5vw, 3.25rem);
		font-weight: var(--font-weight-regular);
		line-height: var(--line-height-heading);
	}

	.setup__step {
		display: grid;
		gap: var(--space-1);
	}

	.setup__heading {
		scroll-margin-block-start: var(--space-4);
		font-size: var(--text-lg);
		line-height: var(--line-height-heading);
	}

	.setup__title:focus,
	.setup__heading:focus {
		outline: none;
	}

	.setup__progress {
		display: block;
		margin-block-end: var(--space-2);
		color: var(--text-muted);
		font-size: var(--text-sm);
		font-weight: var(--font-weight-regular);
	}

	.setup__options {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-4);
	}

	.setup__options--width {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.setup__option,
	.setup__preview {
		min-inline-size: 0;
		padding: var(--space-3) var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface);
	}

	.setup__option {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--space-1);
		border-radius: var(--radius-panel);
		border-color: var(--control-border);
		box-shadow: 0 2px 6px color-mix(in srgb, var(--text) 7%, transparent);
		text-align: start;
	}

	.setup__option:hover {
		border-color: var(--accent);
		box-shadow: 0 3px 9px color-mix(in srgb, var(--text) 10%, transparent);
	}

	.setup__option:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	.setup__option-title {
		color: var(--accent);
		font-size: var(--text-sm);
		font-weight: var(--font-weight-bold);
	}

	.setup__sample {
		font-size: calc(var(--reader-size) * var(--setup-sample-scale));
		letter-spacing: var(--reader-letter-spacing);
		line-height: var(--reader-leading);
		overflow-wrap: anywhere;
		white-space: pre-line;
	}

	.setup__options--width .setup__sample {
		inline-size: 100%;
		max-inline-size: var(--reader-width);
		font-size: min(
			calc(var(--reader-size) * var(--setup-sample-scale)),
			1.2rem
		);
		letter-spacing: min(var(--reader-letter-spacing), 0.05em);
		line-height: min(var(--reader-leading), 1.6);
	}

	.setup__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	@keyframes setup-reveal {
		from {
			transform: translateY(6px);
			opacity: 0;
		}

		to {
			transform: translateY(0);
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.setup__option {
			transition:
				border-color 180ms ease-out,
				box-shadow 180ms ease-out,
				transform 180ms ease-out;
		}

		.setup__intro,
		.setup__option,
		.setup__preview {
			animation: setup-reveal 680ms cubic-bezier(0.25, 0.6, 0.35, 1) backwards;
		}

		.setup__option:nth-child(2) {
			animation-delay: 50ms;
		}

		.setup__option:nth-child(3) {
			animation-delay: 100ms;
		}
	}

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.setup__option:hover {
			transform: scale(var(--hover-scale));
		}
	}

	@media (width <= 42rem) {
		.setup__intro {
			row-gap: var(--space-4);
		}

		.setup__options {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (width > 42rem) and (height <= 50rem) {
		.setup {
			gap: var(--space-2);
			padding-block: var(--space-2);
		}

		.setup__title {
			font-size: clamp(1.75rem, 4vw, 2.4rem);
		}

		.setup__progress {
			display: inline;
			margin-block-end: 0;
			margin-inline-end: var(--space-2);
		}

		.setup__option,
		.setup__preview {
			padding-block: var(--space-2);
		}
	}
</style>
