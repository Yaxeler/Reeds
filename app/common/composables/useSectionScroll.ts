import { animateWindowScroll } from '@/common/utils/animateWindowScroll'

export function useSectionScroll() {
	const router = useRouter()
	const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
	let scroll: AbortController | undefined
	let restoreManualHistory = false

	function cancelSectionScroll() {
		scroll?.abort()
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
		if (!target || !document.scrollingElement) return

		event.preventDefault()
		cancelSectionScroll()

		const start = window.scrollY
		const margin =
			Number(
				getComputedStyle(target).scrollMarginBlockStart.replace(/px$/u, ''),
			) || 0
		const top = start + target.getBoundingClientRect().top - margin

		if (window.location.hash !== link.hash) {
			if (window.history.scrollRestoration === 'manual') {
				restoreManualHistory = true
				window.history.scrollRestoration = 'auto'
			}
			const path = router.options.history.location.split('#', 1)[0]
			router.options.history.push(`${path}${link.hash}`)
		}

		target.focus({ preventScroll: true })
		scroll = new AbortController()
		void animateWindowScroll(top, scroll.signal)
	}

	onMounted(() => window.addEventListener('popstate', cancelSectionScroll))
	onBeforeUnmount(() => {
		window.removeEventListener('popstate', cancelSectionScroll)
		cancelSectionScroll()
		if (restoreManualHistory) {
			window.history.scrollRestoration = 'manual'
		}
	})

	return { cancelSectionScroll, scrollToSection }
}
