<script setup lang="ts">
	import type {
		CatalogGenre,
		CatalogWork,
	} from '@/modules/reader/constants/catalog'

	import { useLayoutViewport } from '@/common/composables/useLayoutViewport'
	import BaseButton from '@/common/ui/BaseButton.vue'
	import { useCatalogCarouselAutoplay } from '@/modules/reader/composables/useCatalogCarouselAutoplay'
	import { useCatalogCarouselScroll } from '@/modules/reader/composables/useCatalogCarouselScroll'
	import CatalogCard from '@/modules/reader/ui/CatalogCard.vue'
	import CatalogCarouselControls from '@/modules/reader/ui/CatalogCarouselControls.vue'
	import { selectCatalogWorks } from '@/modules/reader/utils/catalogSelection'

	const props = defineProps<{
		genre?: { id: CatalogGenre; label: string; works: CatalogWork[] }
	}>()
	const viewportLayout = useLayoutViewport()
	const featuredWorks = props.genre?.works ?? selectCatalogWorks()
	const headingId = props.genre?.id ?? 'featured'
	const viewportId = `${headingId}-works`
	const viewport = useTemplateRef('viewport')
	const track = useTemplateRef('track')
	const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
	const reducedMotion = ref(motionPreference.matches)
	const carousel = {
		bookCount: featuredWorks.length,
		reducedMotion,
		track,
		viewport,
	}
	const {
		isPlaying,
		pauseAutoplay,
		toggleAutoplay: toggleRotation,
		trackHover,
	} = useCatalogCarouselAutoplay({ ...carousel, enabled: !props.genre })
	const { atEnd, atStart, scrollByBook, stopManualScroll, updateScrollBounds } =
		useCatalogCarouselScroll({ ...carousel, bounded: Boolean(props.genre) })

	function browse(direction: -1 | 1) {
		pauseAutoplay()
		scrollByBook(direction)
	}

	function focusAdjacentBook(event: KeyboardEvent, direction: -1 | 1) {
		const target = event.target
		if (
			!(target instanceof HTMLAnchorElement) ||
			target.tabIndex !== 0 ||
			event.altKey ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey
		) {
			return
		}

		const item = target.closest('li')
		const next =
			direction > 0 ? item?.nextElementSibling : item?.previousElementSibling
		event.preventDefault()
		next?.querySelector<HTMLAnchorElement>('a[tabindex="0"]')?.focus({
			preventScroll: true,
		})
	}

	function focusBook(event: FocusEvent) {
		releaseTrack()

		const target = event.target
		if (
			target instanceof HTMLAnchorElement &&
			target.matches(':focus-visible')
		) {
			target.scrollIntoView({
				block: 'nearest',
				inline: 'nearest',
			})
		}
	}

	function pauseOnFocus(event: FocusEvent) {
		const target = event.target
		if (
			target instanceof HTMLElement &&
			target.matches('[data-catalog-rotation]:not(:focus-visible)')
		) {
			return
		}
		pauseAutoplay()
	}

	function pauseOnWheel(event: WheelEvent) {
		const horizontalIntent =
			Math.abs(event.deltaX) > 4 &&
			Math.abs(event.deltaX) > Math.abs(event.deltaY)
		const shiftedVerticalIntent = event.shiftKey && Math.abs(event.deltaY) > 4

		if (horizontalIntent || shiftedVerticalIntent) releaseTrack()
	}

	function releaseTrack() {
		pauseAutoplay()
		stopManualScroll()
	}

	function syncMotion(event: MediaQueryListEvent) {
		reducedMotion.value = event.matches
		if (event.matches) releaseTrack()
	}

	function toggleAutoplay() {
		stopManualScroll()
		toggleRotation()
	}

	onMounted(() => motionPreference.addEventListener('change', syncMotion))
	onBeforeUnmount(() =>
		motionPreference.removeEventListener('change', syncMotion),
	)
</script>

<template>
	<section
		class="catalog-carousel"
		:aria-labelledby="headingId"
		:class="{
			'catalog-carousel--genre': genre,
			'catalog-carousel--mobile': viewportLayout.isMobile,
		}"
	>
		<div
			class="catalog-carousel__inner"
			@focusin="pauseOnFocus"
		>
			<div class="catalog-carousel__header">
				<div>
					<h2
						:id="headingId"
						class="catalog-carousel__title"
						tabindex="-1"
					>
						{{ genre?.label ?? 'Полка для чтения' }}
					</h2>

					<p
						v-if="!genre"
						class="catalog-carousel__description"
					>
						Стихи, басни, сказки и рассказы русских классиков.
					</p>
				</div>

				<BaseButton
					as-child
					variant="outline"
				>
					<NuxtLink
						:class="{ 'catalog-carousel__genre-link': genre }"
						:aria-label="genre ? `К жанру «${genre.label}»` : undefined"
						:to="genre ? `/catalog/${genre.id}` : '/catalog'"
					>
						{{ genre ? 'К жанру' : 'Вся библиотека' }}
						<Icon
							name="lucide:arrow-up-right"
							mode="svg"
							aria-hidden="true"
						/>
					</NuxtLink>
				</BaseButton>
			</div>

			<div class="catalog-carousel__controls">
				<CatalogCarouselControls
					:at-end="atEnd"
					:at-start="atStart"
					:bounded="Boolean(genre)"
					:is-playing="isPlaying"
					:show-autoplay="!genre && !reducedMotion"
					:viewport-id="viewportId"
					@browse="browse"
					@toggle-autoplay="toggleAutoplay"
				/>
			</div>

			<div
				:id="viewportId"
				ref="viewport"
				class="catalog-carousel__viewport"
				tabindex="-1"
				@focusin="focusBook"
				@pointerdown.passive="releaseTrack"
				@scroll.passive="updateScrollBounds"
				@wheel.passive="pauseOnWheel"
			>
				<ul
					ref="track"
					class="catalog-carousel__track"
				>
					<template v-for="copy in genre || reducedMotion ? 1 : 2">
						<li
							v-for="work in featuredWorks"
							:key="`${copy}-${work.id}`"
							class="catalog-carousel__item"
							:aria-hidden="copy === 2 || undefined"
							@mousedown="copy === 2 && $event.preventDefault()"
						>
							<CatalogCard
								:work="work"
								:tabindex="copy === 2 ? -1 : 0"
								:hide-genre="Boolean(genre)"
								compact
								@keydown.left="focusAdjacentBook($event, -1)"
								@keydown.right="focusAdjacentBook($event, 1)"
								@pointerenter="trackHover"
								@pointerleave="trackHover"
							/>
						</li>
					</template>
				</ul>
			</div>
		</div>
	</section>
</template>

<style scoped>
	.catalog-carousel {
		border-block: 1px solid var(--border);
		background: var(--surface-hover);
	}

	.catalog-carousel__inner {
		display: grid;
		grid-template: 'header controls' 'viewport viewport' / minmax(0, 1fr) auto;
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: clamp(var(--space-4), 3vw, var(--space-6)) var(--space-4);
		gap: var(--space-3);
	}

	.catalog-carousel__header {
		display: flex;
		grid-area: header;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--space-3);
	}

	.catalog-carousel__header > :first-child {
		flex: 1 1 19rem;
	}

	.catalog-carousel--genre {
		border-block-end: 0;
		background: transparent;
	}

	.catalog-carousel--genre .catalog-carousel__inner {
		padding: 0;
	}

	.catalog-carousel--genre .catalog-carousel__header {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-2);
	}

	.catalog-carousel__genre-link {
		min-block-size: 44px;
		padding-inline: var(--space-3);
		font-size: var(--text-sm);
		white-space: nowrap;
	}

	.catalog-carousel__title {
		scroll-margin-block-start: var(--space-4);
		font-family: var(--font-family-display);
		font-size: clamp(2rem, 4vw, 3rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.04em;
		line-height: var(--line-height-heading);
	}

	.catalog-carousel--genre .catalog-carousel__title {
		overflow-wrap: anywhere;
	}

	.catalog-carousel__description {
		margin-block-start: var(--space-1);
		color: var(--text-muted);
	}

	.catalog-carousel__controls {
		display: flex;
		grid-area: controls;
		align-self: end;
		gap: var(--space-2);
	}

	.catalog-carousel--genre .catalog-carousel__controls {
		align-self: center;
	}

	.catalog-carousel__viewport {
		grid-area: viewport;
		overflow-x: auto;
		overscroll-behavior-inline: contain;
		scroll-behavior: smooth;
		scroll-padding-inline: var(--space-1);
		scrollbar-width: none;
		container-type: inline-size;
	}

	.catalog-carousel__viewport::-webkit-scrollbar {
		display: none;
	}

	.catalog-carousel__track {
		--visible-width: calc(100cqi - 2 * var(--space-1));

		display: grid;
		grid-auto-columns: max(
			12rem,
			calc((var(--visible-width) - 3 * var(--space-3)) / 4)
		);
		grid-auto-flow: column;
		gap: var(--space-3);
		inline-size: max-content;
		margin: 0;
		padding: var(--space-1) var(--space-1) var(--space-2);
	}

	.catalog-carousel__item {
		min-inline-size: 0;
	}

	.catalog-carousel__item::marker {
		color: transparent;
	}

	.catalog-carousel--mobile .catalog-carousel__inner {
		grid-template: 'header' 'viewport' 'controls' / minmax(0, 1fr);
		row-gap: var(--space-2);
	}

	.catalog-carousel--mobile .catalog-carousel__controls {
		justify-self: center;
	}

	.catalog-carousel--mobile .catalog-carousel__track {
		grid-auto-columns: max(10rem, var(--visible-width) * 0.63);
	}
</style>
