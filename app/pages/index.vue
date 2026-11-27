<script setup lang="ts">
	import { annotate } from 'rough-notation'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseTextarea from '@/common/ui/BaseTextarea.vue'
	import {
		CatalogCard,
		selectCatalogWorks,
		useReadingSession,
	} from '@/modules/reader'

	const { draft, openDraft, openExample } = useReadingSession()
	const featuredWorks = useState('catalog-selection', selectCatalogWorks)
	const catalogViewport = useTemplateRef('catalogViewport')
	const catalogList = useTemplateRef('catalogList')
	const isCatalogAutoplayStopped = ref(false)
	const readingAccent = useTemplateRef('readingAccent')
	const annotation = shallowRef<ReturnType<typeof annotate>>()
	const hoverMotion = matchMedia(
		'(hover: hover) and (prefers-reduced-motion: no-preference)',
	)

	function showReadingAccent(shouldAnimate: boolean) {
		const target = readingAccent.value
		const accent = annotation.value
		if (!target || !accent) return

		accent.animate = shouldAnimate
		accent.show()
		if (target.nextElementSibling?.classList.contains('rough-annotation')) {
			target.nextElementSibling.setAttribute('aria-hidden', 'true')
		}
	}

	function showReadingAccentOnHover() {
		if (hoverMotion.matches) showReadingAccent(true)
	}

	async function stopCatalogAutoplay() {
		const viewport = catalogViewport.value
		const list = catalogList.value
		if (!viewport || !list || isCatalogAutoplayStopped.value) return
		if (getComputedStyle(list).animationName === 'none') return

		const offset =
			viewport.getBoundingClientRect().left - list.getBoundingClientRect().left
		isCatalogAutoplayStopped.value = true
		await nextTick()
		viewport.scrollLeft = offset
	}

	async function stopCatalogAutoplayOnFocus(event: FocusEvent) {
		const target = event.target
		if (!(target instanceof HTMLElement) || !target.matches(':focus-visible')) {
			return
		}

		await stopCatalogAutoplay()
		target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
	}

	function stopCatalogAutoplayOnWheel(event: WheelEvent) {
		if (event.deltaX || event.shiftKey) void stopCatalogAutoplay()
	}

	function syncReadingAccent() {
		if (hoverMotion.matches) {
			annotation.value?.hide()
		} else {
			showReadingAccent(false)
		}
	}

	useHead({ title: 'Reeds — адаптивное чтение' })

	onMounted(() => {
		const target = readingAccent.value
		if (!target) return

		annotation.value = annotate(target, {
			animate: false,
			animationDuration: 460,
			iterations: 1,
			padding: 2,
			type: 'underline',
		})
		syncReadingAccent()
		hoverMotion.addEventListener('change', syncReadingAccent)
	})

	onBeforeUnmount(() => {
		hoverMotion.removeEventListener('change', syncReadingAccent)
		annotation.value?.remove()
	})
</script>

<template>
	<div>
		<section class="home">
			<div class="home__intro">
				<h1
					class="home__title"
					@pointerenter="showReadingAccentOnHover"
					@pointerleave="syncReadingAccent"
				>
					Читайте в своём
					<span class="home__accent">
						<span ref="readingAccent">темпе</span>
					</span>
				</h1>

				<p class="home__description">
					Вставьте текст и настройте его размер, интервалы и ширину строки так,
					как вам удобно.
				</p>
			</div>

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
					:rows="7"
				/>

				<div class="home__actions">
					<BaseButton
						:disabled="!draft.trim()"
						type="submit"
					>
						Начать чтение
					</BaseButton>

					<BaseButton
						type="button"
						variant="ghost"
						@click="openExample"
					>
						Открыть пример
					</BaseButton>
				</div>
			</form>
		</section>

		<section
			class="catalog"
			aria-labelledby="catalog-title"
		>
			<div class="catalog__header">
				<h2
					id="catalog-title"
					class="catalog__title"
				>
					Подборка для чтения
				</h2>

				<BaseButton
					as-child
					variant="outline"
				>
					<NuxtLink to="/catalog">Весь каталог</NuxtLink>
				</BaseButton>
			</div>

			<div
				ref="catalogViewport"
				class="catalog__viewport"
				:class="{ 'catalog__viewport--autoplay': !isCatalogAutoplayStopped }"
				@focusin="stopCatalogAutoplayOnFocus"
				@wheel.passive="stopCatalogAutoplayOnWheel"
			>
				<ul
					ref="catalogList"
					class="catalog__list"
				>
					<li
						v-for="work in featuredWorks"
						:key="work.id"
						class="catalog__item"
					>
						<CatalogCard :work="work" />
					</li>
				</ul>
			</div>
		</section>
	</div>
</template>

<style scoped>
	.home {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		align-items: start;
		gap: var(--space-6);
		max-inline-size: 60rem;
		margin-inline: auto;
		padding: calc(var(--space-6) * 2) var(--space-4) var(--space-6);
	}

	.home__title {
		max-inline-size: 11ch;
		font-size: 2.5rem;
		letter-spacing: -0.035em;
		line-height: var(--line-height-heading);
	}

	.home__accent {
		color: var(--accent);
	}

	.home__accent > span {
		display: inline-block;
	}

	.home__description {
		max-inline-size: 34ch;
		margin-block-start: var(--space-5);
	}

	.home__form {
		display: grid;
		gap: var(--space-3);
		min-inline-size: 0;
		padding: var(--space-5);
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface-hover);
	}

	.home__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.catalog {
		max-inline-size: 60rem;
		margin-inline: auto;
		padding: var(--space-5) var(--space-4) calc(var(--space-6) * 2);
	}

	.catalog__header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		margin-block-end: var(--space-3);
	}

	.catalog__title {
		font-size: var(--text-xl);
		line-height: var(--line-height-heading);
	}

	.catalog__viewport {
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		container-type: inline-size;
	}

	.catalog__list {
		display: flex;
		gap: var(--space-3);
		inline-size: max-content;
		margin: 0;
		padding: var(--space-1);
		list-style: none;
	}

	.catalog__item {
		inline-size: min(86cqi, 22rem);
		scroll-snap-align: start;
	}

	@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
		.catalog__viewport--autoplay {
			overflow: clip;
		}

		.catalog__viewport--autoplay .catalog__list {
			animation: catalog-drift 110s ease-in-out infinite alternate;
		}

		.catalog__viewport--autoplay:hover .catalog__list {
			animation-play-state: paused;
		}
	}

	@keyframes catalog-drift {
		to {
			transform: translateX(min(0px, 100cqi - 100%));
		}
	}

	@media (width <= 42rem) {
		.home {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-5);
			padding-block-start: var(--space-6);
		}

		.home__form {
			padding: var(--space-4);
		}

		.home__title {
			max-inline-size: none;
			font-size: var(--text-xl);
		}

		.home__description {
			margin-block-start: var(--space-3);
		}
	}
</style>
