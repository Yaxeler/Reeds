<script setup lang="ts">
	import homePhoto from '@/common/images/reading-table.jpg'
	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseTextarea from '@/common/ui/BaseTextarea.vue'
	import { CatalogCarousel, useReadingSession } from '@/modules/reader'

	const { draft, openDraft, openExample, settings } = useReadingSession()
	const router = useRouter()
	const sizePercent = computed(() => Math.round(settings.value.size * 100))
	const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
	const sectionScroll = { frame: 0, restoreManualHistory: false }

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

	onMounted(() => window.addEventListener('popstate', cancelSectionScroll))
	onBeforeUnmount(() => {
		window.removeEventListener('popstate', cancelSectionScroll)
		cancelSectionScroll()
		if (sectionScroll.restoreManualHistory) {
			window.history.scrollRestoration = 'manual'
		}
	})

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
					<em>в своём темпе.</em>
				</h1>

				<p class="home__description">
					Откройте текст из каталога или вставьте свой. Настройте размер букв,
					интервалы и ширину строки так, как вам удобно.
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
					Вставьте отрывок книги, статьи или учебника. Текст остаётся в вашем
					браузере.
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
						:disabled="!draft.trim()"
						type="submit"
					>
						Начать чтение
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
					max="2"
					min="1"
					step="0.125"
					type="range"
				/>

				<p
					class="home__sample"
					:style="{
						fontSize: `${settings.size}rem`,
						lineHeight: settings.leading,
						letterSpacing: `${settings.letterSpacing / 100}em`,
					}"
				>
					Утром река была совершенно тихой.
				</p>

				<BaseButton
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

	.home__title {
		font-family: var(--font-family-display);
		font-size: clamp(2.5rem, 6.25vw, 4.65rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.06em;
		line-height: 0.99;
	}

	.home__title em {
		display: block;
		color: var(--accent);
		font-weight: inherit;
	}

	.home__description {
		max-inline-size: 37ch;
		margin-block-start: var(--space-4);
		color: var(--text-muted);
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

		.home__hero-photo {
			aspect-ratio: 1.63;
		}
	}
</style>
