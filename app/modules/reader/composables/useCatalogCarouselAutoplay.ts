import type { Ref } from 'vue'

const autoplaySpeed = 24
const visibleThreshold = 0.25

export function useCatalogCarouselAutoplay({
	bookCount,
	enabled,
	reducedMotion,
	track,
	viewport,
}: {
	bookCount: number
	enabled: boolean
	reducedMotion: Readonly<Ref<boolean>>
	track: Readonly<Ref<HTMLUListElement | null>>
	viewport: Readonly<Ref<HTMLElement | null>>
}) {
	const isPlaying = ref(enabled && !reducedMotion.value)
	const isVisible = ref(false)
	const isHovered = ref(false)
	let visibilityObserver: IntersectionObserver | undefined

	function pauseAutoplay() {
		isPlaying.value = false
	}

	function toggleAutoplay() {
		isPlaying.value = !isPlaying.value
	}

	function trackHover(event: PointerEvent) {
		isHovered.value =
			event.type === 'pointerenter' && event.pointerType === 'mouse'
	}

	onMounted(() => {
		if (!enabled || !viewport.value) return
		visibilityObserver = new IntersectionObserver(
			([entry]) => {
				isVisible.value = (entry?.intersectionRatio ?? 0) >= visibleThreshold
			},
			{ threshold: visibleThreshold },
		)
		visibilityObserver.observe(viewport.value)
	})
	onBeforeUnmount(() => visibilityObserver?.disconnect())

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
				const repeatedFirst = list.children[bookCount]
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

	return { isPlaying, pauseAutoplay, toggleAutoplay, trackHover }
}
