import type { Ref } from 'vue'

const stepDuration = 260

export function useCatalogCarouselScroll({
	bookCount,
	bounded,
	reducedMotion,
	track,
	viewport,
}: {
	bookCount: number
	bounded: boolean
	reducedMotion: Readonly<Ref<boolean>>
	track: Readonly<Ref<HTMLUListElement | null>>
	viewport: Readonly<Ref<HTMLElement | null>>
}) {
	const atStart = ref(true)
	const atEnd = ref(false)
	let frame = 0
	let pendingSteps = 0
	let resizeObserver: ResizeObserver | undefined

	function scrollByBook(direction: -1 | 1) {
		if (bounded && (direction < 0 ? atStart.value : atEnd.value)) return
		pendingSteps = Math.max(
			-bookCount,
			Math.min(bookCount, pendingSteps + direction),
		)
		if (!frame) moveOneBook()
	}

	function moveOneBook() {
		const container = viewport.value
		const first = track.value?.children[0]
		const second = track.value?.children[1]
		const direction = Math.sign(pendingSteps)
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

		pendingSteps -= direction
		if (Math.abs(target - start) < 1) {
			pendingSteps = 0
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
				frame = requestAnimationFrame(animate)
				return
			}

			frame = 0
			moveOneBook()
		}

		frame = requestAnimationFrame(animate)
	}

	function stopManualScroll() {
		cancelAnimationFrame(frame)
		frame = 0
		pendingSteps = 0
	}

	function updateScrollBounds() {
		const container = viewport.value
		if (!container || !bounded) return
		atStart.value = container.scrollLeft <= 1
		atEnd.value =
			container.scrollLeft >= container.scrollWidth - container.clientWidth - 1
	}

	onMounted(() => {
		if (!bounded || !viewport.value) return
		resizeObserver = new ResizeObserver(updateScrollBounds)
		resizeObserver.observe(viewport.value)
		updateScrollBounds()
	})
	onBeforeUnmount(() => {
		resizeObserver?.disconnect()
		stopManualScroll()
	})

	return { atEnd, atStart, scrollByBook, stopManualScroll, updateScrollBounds }
}
