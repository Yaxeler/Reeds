export function animateWindowScroll(top: number, signal: AbortSignal) {
	const scroller = document.scrollingElement
	if (!scroller || signal.aborted) return Promise.resolve()

	const start = window.scrollY
	const end = Math.max(
		0,
		Math.min(top, scroller.scrollHeight - scroller.clientHeight),
	)
	const distance = end - start
	if (Math.abs(distance) < 1) return Promise.resolve()
	if (document.hidden) {
		window.scrollTo({ behavior: 'instant', top: end })
		return Promise.resolve()
	}

	const duration = Math.max(480, Math.min(780, Math.abs(distance) * 0.6))
	const startedAt = performance.now()

	return new Promise<void>((resolve) => {
		let frame = 0

		function finish() {
			cancelAnimationFrame(frame)
			document.removeEventListener('visibilitychange', finishWhenHidden)
			signal.removeEventListener('abort', finish)
			resolve()
		}

		function finishWhenHidden() {
			if (!document.hidden) return
			window.scrollTo({ behavior: 'instant', top: end })
			finish()
		}

		function animate(time: number) {
			const progress = Math.min(1, Math.max(0, time - startedAt) / duration)
			const eased = (1 - Math.cos(progress * Math.PI)) / 2
			window.scrollTo({ behavior: 'instant', top: start + distance * eased })

			if (progress < 1) frame = requestAnimationFrame(animate)
			else finish()
		}

		document.addEventListener('visibilitychange', finishWhenHidden)
		signal.addEventListener('abort', finish, { once: true })
		frame = requestAnimationFrame(animate)
	})
}
