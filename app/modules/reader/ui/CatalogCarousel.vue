<script setup lang="ts">
	import type {
		CatalogGenre,
		CatalogWork,
	} from '@/modules/reader/constants/catalog'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import CatalogCard from '@/modules/reader/ui/CatalogCard.vue'
	import { selectCatalogWorks } from '@/modules/reader/utils/catalogSelection'

	const props = defineProps<{
		genre?: { id: CatalogGenre; label: string; works: CatalogWork[] }
	}>()

	const featuredWorks = props.genre?.works ?? selectCatalogWorks()
	const headingId = props.genre?.id ?? 'featured'
	const viewportId = `${headingId}-works`
	const viewport = useTemplateRef('viewport')
	const track = useTemplateRef('track')
	const rotationButton = useTemplateRef('rotationButton')
	const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
	const reducedMotion = ref(motionPreference.matches)
	const isPlaying = ref(!props.genre && !motionPreference.matches)
	const atStart = ref(true)
	const atEnd = ref(false)
	const isVisible = ref(false)
	const isHovered = ref(false)
	const autoplaySpeed = 24
	const stepDuration = 260
	const manualScroll = { frame: 0, pendingSteps: 0 }

	function browse(direction: -1 | 1) {
		if (props.genre && (direction < 0 ? atStart.value : atEnd.value)) return
		pause()
		manualScroll.pendingSteps = Math.max(
			-featuredWorks.length,
			Math.min(featuredWorks.length, manualScroll.pendingSteps + direction),
		)
		if (!manualScroll.frame) moveOneBook()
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

	function moveOneBook() {
		const container = viewport.value
		const first = track.value?.children[0]
		const second = track.value?.children[1]
		const direction = Math.sign(manualScroll.pendingSteps)
		if (!container || !first || !second || !direction) return

		const step =
			second.getBoundingClientRect().left - first.getBoundingClientRect().left
		const end = container.scrollWidth - container.clientWidth
		const start = container.scrollLeft
		const nextIndex =
			direction > 0
				? Math.floor((start + 1) / step) + 1
				: Math.ceil((start - 1) / step) - 1
		const target = Math.max(0, Math.min(end, nextIndex * step))

		manualScroll.pendingSteps -= direction
		if (Math.abs(target - start) < 1) {
			manualScroll.pendingSteps = 0
			return
		}

		if (reducedMotion.value) {
			container.scrollTo({ behavior: 'instant', left: target })
			return
		}

		const startedAt = performance.now()
		const animate = (time: number) => {
			const progress = Math.min(1, Math.max(0, time - startedAt) / stepDuration)
			const eased = (1 - Math.cos(progress * Math.PI)) / 2
			container.scrollTo({
				behavior: 'instant',
				left: start + (target - start) * eased,
			})

			if (progress < 1) {
				manualScroll.frame = requestAnimationFrame(animate)
				return
			}

			manualScroll.frame = 0
			moveOneBook()
		}

		manualScroll.frame = requestAnimationFrame(animate)
	}

	function pause() {
		isPlaying.value = false
	}

	function pauseOnFocus(event: FocusEvent) {
		const target = event.target
		if (
			!(target instanceof HTMLButtonElement) ||
			target !== rotationButton.value?.$el ||
			target.matches(':focus-visible')
		) {
			pause()
		}
	}

	function pauseOnWheel(event: WheelEvent) {
		const horizontalIntent =
			Math.abs(event.deltaX) > 4 &&
			Math.abs(event.deltaX) > Math.abs(event.deltaY)
		const shiftedVerticalIntent = event.shiftKey && Math.abs(event.deltaY) > 4

		if (horizontalIntent || shiftedVerticalIntent) releaseTrack()
	}

	function releaseTrack() {
		pause()
		stopManualScroll()
	}

	function stopManualScroll() {
		cancelAnimationFrame(manualScroll.frame)
		manualScroll.frame = 0
		manualScroll.pendingSteps = 0
	}

	function syncMotion(event: MediaQueryListEvent) {
		reducedMotion.value = event.matches
		if (event.matches) releaseTrack()
	}

	function toggleAutoplay() {
		stopManualScroll()
		isPlaying.value = !isPlaying.value
	}

	function trackHover(event: PointerEvent) {
		isHovered.value =
			event.type === 'pointerenter' && event.pointerType === 'mouse'
	}

	function updateGenreControls() {
		const container = viewport.value
		if (!container || !props.genre) return
		atStart.value = container.scrollLeft <= 1
		atEnd.value =
			container.scrollLeft >= container.scrollWidth - container.clientWidth - 1
	}

	watchEffect(
		(onCleanup) => {
			const container = viewport.value
			const list = track.value
			if (
				!container ||
				!list ||
				!isPlaying.value ||
				reducedMotion.value ||
				isHovered.value ||
				!isVisible.value
			) {
				return
			}

			let animation: Animation | undefined
			let cycleWidth = 0
			let duration = 0

			function progress() {
				return (Number(animation?.currentTime ?? 0) % duration) / duration
			}

			const syncAnimation = () => {
				const first = list.firstElementChild
				const repeatedFirst = list.children[featuredWorks.length]
				if (!first || !repeatedFirst) return

				const width =
					repeatedFirst.getBoundingClientRect().left -
					first.getBoundingClientRect().left
				if (width <= 0 || Math.abs(width - cycleWidth) < 0.01) return

				const phase = animation
					? progress()
					: (container.scrollLeft % width) / width
				animation?.cancel()
				cycleWidth = width
				duration = (cycleWidth / autoplaySpeed) * 1000
				animation = list.animate(
					[
						{ transform: 'translateX(0)' },
						{ transform: `translateX(-${cycleWidth}px)` },
					],
					{ duration, iterations: Infinity },
				)
				animation.currentTime = phase * duration
				container.scrollTo({ behavior: 'instant', left: 0 })
			}

			const resizeObserver = new ResizeObserver(syncAnimation)
			resizeObserver.observe(container)
			syncAnimation()

			onCleanup(() => {
				resizeObserver.disconnect()
				if (!animation) return

				const offset = progress() * cycleWidth
				animation.cancel()
				container.scrollTo({ behavior: 'instant', left: offset })
			})
		},
		{ flush: 'sync' },
	)

	onMounted(() => {
		motionPreference.addEventListener('change', syncMotion)
		if (props.genre && viewport.value) {
			const observer = new ResizeObserver(updateGenreControls)
			observer.observe(viewport.value)
			updateGenreControls()
			onBeforeUnmount(() => observer.disconnect())
			return
		}
		const observer = new IntersectionObserver(
			([entry]) => {
				isVisible.value = (entry?.intersectionRatio ?? 0) >= 0.25
			},
			{ threshold: 0.25 },
		)
		if (viewport.value) observer.observe(viewport.value)
		onBeforeUnmount(() => observer.disconnect())
	})

	onBeforeUnmount(() => {
		motionPreference.removeEventListener('change', syncMotion)
		stopManualScroll()
	})
</script>

<template>
	<section
		class="catalog-carousel"
		:aria-labelledby="headingId"
		:class="{ 'catalog-carousel--genre': genre }"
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
						{{ genre ? 'К жанру' : 'Весь каталог' }}
						<Icon
							name="lucide:arrow-up-right"
							mode="svg"
							aria-hidden="true"
						/>
					</NuxtLink>
				</BaseButton>
			</div>

			<div class="catalog-carousel__controls">
				<BaseButton
					v-if="!genre && !reducedMotion"
					ref="rotationButton"
					variant="icon"
					:aria-label="
						isPlaying ? 'Приостановить автопрокрутку' : 'Включить автопрокрутку'
					"
					:aria-controls="viewportId"
					type="button"
					@click="toggleAutoplay"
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
					:aria-disabled="genre ? atStart : undefined"
					type="button"
					@click="browse(-1)"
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
					:aria-disabled="genre ? atEnd : undefined"
					type="button"
					@click="browse(1)"
				>
					<Icon
						name="lucide:arrow-right"
						mode="svg"
						aria-hidden="true"
					/>
				</BaseButton>
			</div>

			<div
				:id="viewportId"
				ref="viewport"
				class="catalog-carousel__viewport"
				tabindex="-1"
				@focusin="focusBook"
				@pointerdown.passive="releaseTrack"
				@scroll.passive="updateGenreControls"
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
		grid-auto-columns: calc((var(--visible-width) - 3 * var(--space-3)) / 4);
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

	@media (width <= 52rem) {
		.catalog-carousel__track {
			grid-auto-columns: max(10rem, var(--visible-width) * 0.34);
		}
	}

	@media (width <= 34rem) {
		.catalog-carousel__inner {
			grid-template: 'header' 'viewport' 'controls' / minmax(0, 1fr);
			row-gap: var(--space-2);
		}

		.catalog-carousel__controls {
			justify-self: center;
		}

		.catalog-carousel__track {
			grid-auto-columns: max(10rem, var(--visible-width) * 0.63);
		}
	}
</style>
