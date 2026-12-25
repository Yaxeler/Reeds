<script setup lang="ts">
	import { annotate } from 'rough-notation'

	import homePhoto from '@/common/images/reading-table.jpg'
	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseTextarea from '@/common/ui/BaseTextarea.vue'
	import {
		CatalogCarousel,
		readingSettingLimits,
		useReadingSession,
	} from '@/modules/reader'

	const {
		document: savedDocument,
		draft,
		openDraft,
		openExample,
		openingDraft,
		restorePersonalDocument,
		settings,
		settingsStorageMessage,
	} = useReadingSession()
	await restorePersonalDocument()
	const router = useRouter()
	const sizePercent = computed(() =>
		Number((settings.value.size * 100).toFixed(2)),
	)
	const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
	const heroEmphasis = useTemplateRef('heroEmphasis')
	const heroAnnotation = shallowRef<ReturnType<typeof annotate>>()
	const introRevealed = ref(false)
	const sectionScroll = { frame: 0, restoreManualHistory: false }
	const revealFrame = shallowRef(0)

	function cancelSectionScroll() {
		cancelAnimationFrame(sectionScroll.frame)
		sectionScroll.frame = 0
	}

	function scrollToSection(event: MouseEvent) {
		const link = event.currentTarget
		if (
			!(link instanceof HTMLAnchorElement) ||
			event.defaultPrevented ||
			event.button !== 0 ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey ||
			motionPreference.matches
		) {
			return
		}

		const target = document.querySelector<HTMLElement>(link.hash)
		const scroller = document.scrollingElement
		if (!target || !scroller) return

		event.preventDefault()
		cancelSectionScroll()

		const start = window.scrollY
		const margin =
			Number(
				getComputedStyle(target).scrollMarginBlockStart.replace(/px$/u, ''),
			) || 0
		const top = start + target.getBoundingClientRect().top - margin
		const end = Math.max(
			0,
			Math.min(top, scroller.scrollHeight - scroller.clientHeight),
		)
		const distance = end - start

		if (window.location.hash !== link.hash) {
			if (window.history.scrollRestoration === 'manual') {
				sectionScroll.restoreManualHistory = true
				window.history.scrollRestoration = 'auto'
			}
			const path = router.options.history.location.split('#', 1)[0]
			router.options.history.push(`${path}${link.hash}`)
		}

		target.focus({ preventScroll: true })
		if (Math.abs(distance) < 1) return

		const duration = Math.max(480, Math.min(780, Math.abs(distance) * 0.6))
		const startedAt = performance.now()
		const animate = (time: number) => {
			const progress = Math.min(1, Math.max(0, time - startedAt) / duration)
			const eased = (1 - Math.cos(progress * Math.PI)) / 2
			window.scrollTo({ behavior: 'instant', top: start + distance * eased })

			sectionScroll.frame = progress < 1 ? requestAnimationFrame(animate) : 0
		}

		sectionScroll.frame = requestAnimationFrame(animate)
	}

	onMounted(() => {
		window.addEventListener('popstate', cancelSectionScroll)
		revealFrame.value = requestAnimationFrame(() => {
			introRevealed.value = true
		})
	})
	onBeforeUnmount(() => {
		window.removeEventListener('popstate', cancelSectionScroll)
		cancelAnimationFrame(revealFrame.value)
		cancelSectionScroll()
		if (sectionScroll.restoreManualHistory) {
			window.history.scrollRestoration = 'manual'
		}
	})

	onMounted(() => {
		const element = heroEmphasis.value
		if (!element) return

		heroAnnotation.value = annotate(element, {
			animate: !motionPreference.matches,
			animationDuration: 850,
			color: 'var(--accent)',
			iterations: 1,
			padding: [0, 0, 7, 0],
			strokeWidth: 2,
			type: 'underline',
		})
		heroAnnotation.value.show()
	})
	onBeforeUnmount(() => heroAnnotation.value?.remove())

	useHead({
		meta: [
			{
				content:
					'Бесплатная читалка с настройками текста и каталогом русской классики. Откройте произведение или вставьте свой текст.',
				name: 'description',
			},
		],
		title: 'Reeds — адаптивное чтение',
	})
</script>

<template>
	<div
		class="home"
		:class="{ 'home--revealed': introRevealed }"
		@touchstart.passive="cancelSectionScroll"
		@wheel.passive="cancelSectionScroll"
	>
		<section
			class="home__hero"
			aria-labelledby="home-title"
		>
			<div class="home__intro">
				<h1
					id="home-title"
					class="home__title"
				>
					Читайте
					<em><span ref="heroEmphasis">в своём темпе.</span></em>
				</h1>

				<p class="home__description">
					Reeds создан для людей с дислексией, слабым зрением или трудностями с
					концентрацией при чтении.
				</p>

				<p class="home__description">
					Выберите книгу из каталога или вставьте свой текст. Настройте размер
					букв, интервалы и ширину строки.
				</p>

				<div class="home__actions">
					<BaseButton as-child>
						<a
							href="#your-text"
							@click="scrollToSection"
						>
							Вставить текст
							<Icon
								name="lucide:arrow-down"
								mode="svg"
								aria-hidden="true"
							/>
						</a>
					</BaseButton>

					<BaseButton
						as-child
						variant="ghost"
					>
						<a
							href="#featured"
							@click="scrollToSection"
						>
							Выбрать из каталога
						</a>
					</BaseButton>
				</div>
			</div>

			<img
				class="home__hero-photo"
				:src="homePhoto"
				alt=""
				fetchpriority="high"
			/>
		</section>

		<section
			class="home__steps"
			aria-labelledby="how-it-works"
		>
			<div class="home__steps-heading">
				<h2
					id="how-it-works"
					class="home__heading"
				>
					Как это работает
				</h2>

				<p class="home__steps-lead">
					Настройте текст под себя — и читайте так, как удобно именно вам.
				</p>
			</div>

			<ol class="home__steps-list">
				<li class="home__step">
					<span
						class="home__step-number"
						aria-hidden="true"
					>
						1
					</span>

					<div class="home__step-copy">
						<h3 class="home__step-title">Выберите текст</h3>

						<p class="home__step-description">
							Откройте произведение из каталога или вставьте свой текст.
						</p>
					</div>
				</li>

				<li class="home__step">
					<span
						class="home__step-number"
						aria-hidden="true"
					>
						2
					</span>

					<div class="home__step-copy">
						<h3 class="home__step-title">Настройте отображение</h3>

						<p class="home__step-description">
							Подберите удобный размер букв, интервалы и ширину строки.
						</p>
					</div>
				</li>

				<li class="home__step">
					<span
						class="home__step-number"
						aria-hidden="true"
					>
						3
					</span>

					<div class="home__step-copy">
						<h3 class="home__step-title">Читайте в своём темпе</h3>

						<p class="home__step-description">
							Меняйте настройки прямо во время чтения, когда вам удобно.
						</p>
					</div>
				</li>
			</ol>
		</section>

		<CatalogCarousel />

		<section
			class="home__workbench"
			aria-labelledby="your-text"
		>
			<div class="home__draft">
				<h2
					id="your-text"
					class="home__heading"
					tabindex="-1"
				>
					Начните со своего текста
				</h2>

				<p class="home__description">
					Вставьте отрывок книги, статьи или учебника. В этом браузере
					сохранится последний текст, который вы открыли из этой формы.
				</p>

				<form
					class="home__form"
					@submit.prevent="openDraft"
				>
					<BaseTextarea
						id="reading-draft"
						v-model="draft"
						label="Текст для чтения"
						placeholder="Вставьте сюда свой текст"
						required
						:rows="5"
					/>

					<BaseButton
						:disabled="!draft.trim() || openingDraft"
						type="submit"
					>
						{{
							draft.trim() === savedDocument?.text
								? 'Открыть сохранённый текст'
								: 'Начать чтение'
						}}
						<Icon
							name="lucide:arrow-right"
							mode="svg"
							aria-hidden="true"
						/>
					</BaseButton>
				</form>
			</div>

			<div class="home__preview">
				<h3 class="home__preview-title">Попробуйте на примере</h3>

				<label
					class="home__size-label"
					for="preview-size"
				>
					Размер текста
					<span aria-hidden="true">{{ sizePercent }}%</span>
				</label>

				<input
					id="preview-size"
					v-model.number="settings.size"
					class="home__range"
					:aria-valuetext="`${sizePercent}%`"
					v-bind="readingSettingLimits.size"
					type="range"
				/>

				<p
					v-if="settingsStorageMessage"
					role="status"
				>
					{{ settingsStorageMessage }}
				</p>

				<p
					class="home__sample"
					:style="{ fontSize: `${settings.size}rem` }"
				>
					Утром река была совершенно тихой. На воде лежал лёгкий туман, и
					дальний берег едва угадывался за камышами.
				</p>

				<BaseButton
					:disabled="openingDraft"
					variant="outline"
					type="button"
					@click="openExample"
				>
					Открыть пример
				</BaseButton>
			</div>
		</section>
	</div>
</template>

<style scoped>
	.home__hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.03fr);
		align-items: center;
		gap: clamp(var(--space-5), 5.2vw, 4rem);
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: clamp(var(--space-4), 3vw, var(--space-6)) var(--space-4)
			clamp(var(--space-6), 5vw, 3.5rem);
	}

	@keyframes home-intro-reveal {
		from {
			transform: translateY(12px);
			opacity: 0;
		}

		to {
			transform: translateY(0);
			opacity: 1;
		}
	}

	@keyframes home-photo-reveal {
		from {
			transform: translateX(12px);
			opacity: 0;
		}

		to {
			transform: translateX(0);
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.home--revealed .home__intro {
			animation: home-intro-reveal 750ms cubic-bezier(0.2, 0.65, 0.3, 1) both;
		}

		.home--revealed .home__hero-photo {
			animation: home-photo-reveal 750ms 120ms cubic-bezier(0.2, 0.65, 0.3, 1)
				both;
		}
	}

	.home__title {
		font-family: var(--font-family-display);
		font-size: clamp(2.5rem, 6.25vw, 4.65rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.06em;
		line-height: 0.99;
	}

	.home__title em {
		display: block;
		position: relative;
		color: var(--accent);
		font-weight: inherit;
	}

	.home__description {
		max-inline-size: 37ch;
		margin-block-start: var(--space-4);
		color: var(--text-muted);
	}

	.home__title + .home__description {
		margin-block-start: var(--space-5);
	}

	.home__description + .home__description {
		margin-block-start: var(--space-3);
	}

	.home__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-start: var(--space-5);
	}

	.home__hero-photo {
		display: block;
		aspect-ratio: 1.36;
		inline-size: 100%;
		border-radius: var(--radius-panel);
		background: var(--surface-hover);
		object-fit: cover;
		object-position: center;
	}

	.home__workbench {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		align-items: start;
		gap: clamp(var(--space-5), 5vw, 3.5rem);
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: clamp(var(--space-6), 6vw, 4.5rem) var(--space-4);
	}

	.home__steps {
		display: grid;
		grid-template-columns: minmax(12rem, 0.72fr) minmax(0, 1.5fr);
		align-items: start;
		gap: clamp(var(--space-5), 6vw, 4.5rem);
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: clamp(var(--space-5), 5vw, 3.5rem) var(--space-4)
			clamp(var(--space-6), 6vw, 4.5rem);
	}

	.home__steps-lead {
		max-inline-size: 30ch;
		margin-block-start: var(--space-4);
		color: var(--text-muted);
	}

	.home__steps-list {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.home__step {
		display: grid;
		grid-template-columns: 3.5rem minmax(0, 1fr);
		align-items: center;
		gap: var(--space-4);
		padding-block: var(--space-4);
		border-block-start: 1px solid var(--border);
	}

	.home__step:last-child {
		border-block-end: 1px solid var(--border);
	}

	.home__step-number,
	.home__step-title {
		font-family: var(--font-family-display);
		font-size: var(--text-lg);
		font-weight: var(--font-weight-regular);
		line-height: var(--line-height-heading);
	}

	.home__step-number {
		color: var(--accent);
		font-variant-numeric: lining-nums;
	}

	.home__step-copy {
		display: grid;
		grid-template-columns: minmax(10rem, 0.85fr) minmax(0, 1fr);
		align-items: center;
		gap: var(--space-4);
	}

	.home__step-description {
		color: var(--text-muted);
		font-size: var(--text-sm);
	}

	.home__heading {
		scroll-margin-block-start: var(--space-4);
		font-family: var(--font-family-display);
		font-size: clamp(2rem, 4vw, 3rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.04em;
		line-height: var(--line-height-heading);
	}

	.home__form {
		display: grid;
		justify-items: start;
		gap: var(--space-3);
		margin-block-start: var(--space-5);
	}

	.home__form > :first-child {
		inline-size: 100%;
	}

	.home__preview {
		display: grid;
		justify-items: start;
		gap: var(--space-2);
		padding: clamp(var(--space-4), 3vw, var(--space-6));
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface-hover);
	}

	.home__preview-title {
		margin-block-end: var(--space-2);
		font-size: var(--text-lg);
		line-height: var(--line-height-heading);
	}

	.home__size-label {
		display: flex;
		justify-content: space-between;
		gap: var(--space-2);
		inline-size: 100%;
		color: var(--text-muted);
		font-size: var(--text-sm);
	}

	.home__range {
		min-block-size: 44px;
		inline-size: 100%;
		margin: 0;
		accent-color: var(--accent);
	}

	.home__sample {
		display: grid;
		align-content: center;
		min-block-size: 6rem;
		inline-size: 100%;
		margin-block-end: var(--space-3);
		padding: var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-control);
		background: var(--surface);
		overflow-wrap: anywhere;
	}

	@media (width <= 42rem) {
		.home__hero,
		.home__workbench {
			grid-template-columns: minmax(0, 1fr);
		}

		.home__actions {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			inline-size: 100%;
			max-inline-size: 24rem;
			margin-inline: auto;
		}

		.home__actions :deep(.base-button) {
			inline-size: 100%;
		}

		.home__form > :deep(.base-button),
		.home__preview :deep(.base-button) {
			inline-size: 100%;
		}

		.home__steps {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-5);
		}

		.home__step-copy {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-1);
		}

		.home__hero-photo {
			aspect-ratio: 1.63;
		}
	}
</style>
