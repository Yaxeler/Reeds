import type { Ref } from 'vue'

import type { ReadingPosition } from '@/modules/reader/utils/readingDatabase'

import { readingPositions } from '@/modules/reader/utils/readingDatabase'

const readingLine = 24

export function useReadingProgress(
	documentId: Ref<string | undefined>,
	article: Readonly<Ref<HTMLElement | null>>,
	isPageReload: boolean,
) {
	const progressStorageFailed = ref(false)
	let initialReload = isPageReload

	watch(
		[documentId, article],
		async ([id, element], _, onCleanup) => {
			progressStorageFailed.value = false
			if (!id || !element) return

			const reloading = initialReload
			initialReload = false
			if (!reloading) window.scrollTo({ behavior: 'instant', top: 0 })
			const restoration = new AbortController()
			for (const event of ['keydown', 'pointerdown', 'touchstart', 'wheel']) {
				window.addEventListener(event, () => restoration.abort(), {
					passive: true,
					signal: restoration.signal,
				})
			}

			let active = true
			let enteredArticle = false
			let frame = 0
			let timer = 0
			let latest: ReadingPosition | undefined
			let pending: ReadingPosition | undefined

			async function save() {
				window.clearTimeout(timer)
				timer = 0
				if (!pending) return
				const position = pending
				pending = undefined
				try {
					await readingPositions.put(position, id)
					if (active) progressStorageFailed.value = false
				} catch {
					if (active) progressStorageFailed.value = true
				}
			}

			function capture() {
				frame = 0
				if (!element?.children.length) return
				enteredArticle ||= element.getBoundingClientRect().top <= readingLine
				if (!enteredArticle) return
				const position = getPosition(element)
				if (!position) return
				if (
					position.paragraph === latest?.paragraph &&
					position.offset === latest.offset
				) {
					return
				}
				latest = pending = position
				timer ||= window.setTimeout(save, 120)
			}

			function onScroll() {
				frame ||= requestAnimationFrame(capture)
			}

			function flushPosition() {
				if (frame) {
					cancelAnimationFrame(frame)
					capture()
				}
				void save()
			}

			function saveWhenHidden() {
				if (window.document.visibilityState === 'hidden') flushPosition()
			}

			onCleanup(() => {
				active = false
				restoration.abort()
				cancelAnimationFrame(frame)
				void save()
				window.removeEventListener('scroll', onScroll)
				window.removeEventListener('pagehide', flushPosition)
				window.document.removeEventListener('visibilitychange', saveWhenHidden)
			})

			try {
				latest = await readingPositions.get(id)
			} catch {
				if (active) progressStorageFailed.value = true
			}

			if (
				latest &&
				!restoration.signal.aborted &&
				(latest.paragraph || latest.offset)
			) {
				await new Promise<void>((resolve) =>
					requestAnimationFrame(() => resolve()),
				)
				const paragraph = element.children[latest.paragraph]
				if (
					!restoration.signal.aborted &&
					paragraph instanceof HTMLElement &&
					(!reloading || window.scrollY === 0)
				) {
					await restorePosition(
						paragraph,
						latest.offset,
						reloading,
						restoration.signal,
					)
				}
			}
			restoration.abort()
			if (!active) return

			window.addEventListener('scroll', onScroll, { passive: true })
			window.addEventListener('pagehide', flushPosition)
			window.document.addEventListener('visibilitychange', saveWhenHidden)
		},
		{ flush: 'post' },
	)

	return { progressStorageFailed }
}

function getPosition(article: HTMLElement): ReadingPosition | undefined {
	const paragraphs = article.children
	let first = 0
	let last = paragraphs.length - 1
	while (first < last) {
		const middle = Math.floor((first + last) / 2)
		const paragraph = paragraphs[middle]
		if (!paragraph) return
		if (paragraph.getBoundingClientRect().bottom <= readingLine) {
			first = middle + 1
		} else {
			last = middle
		}
	}
	const bounds = paragraphs[first]?.getBoundingClientRect()
	if (!bounds) return
	const fraction = (readingLine - bounds.top) / Math.max(1, bounds.height)
	return {
		offset: Math.min(0.99, Math.max(0, Math.round(fraction * 100) / 100)),
		paragraph: first,
	}
}

async function restorePosition(
	paragraph: HTMLElement,
	offset: number,
	shouldSkipAnimation: boolean,
	signal: AbortSignal,
) {
	const bounds = paragraph.getBoundingClientRect()
	const scrollArea = window.document.scrollingElement
	if (!scrollArea) return
	const maxScroll = scrollArea.scrollHeight - scrollArea.clientHeight
	const position =
		window.scrollY + bounds.top + bounds.height * offset - readingLine
	const top = Math.max(0, Math.min(maxScroll, position))
	if (Math.abs(window.scrollY - top) < 1) return

	if (
		shouldSkipAnimation ||
		matchMedia('(prefers-reduced-motion: reduce)').matches
	) {
		window.scrollTo({ behavior: 'instant', top })
		return
	}

	await new Promise<void>((resolve) => {
		const timeout = window.setTimeout(() => {
			if (Math.abs(window.scrollY - top) >= 1) {
				window.scrollTo({ behavior: 'instant', top })
			}
			finish()
		}, 1500)

		function finish() {
			window.clearTimeout(timeout)
			window.document.removeEventListener('scrollend', onScrollEnd)
			signal.removeEventListener('abort', stop)
			resolve()
		}

		function onScrollEnd() {
			if (Math.abs(window.scrollY - top) < 1) finish()
		}

		function stop() {
			window.scrollTo({ behavior: 'instant', top: window.scrollY })
			finish()
		}

		window.document.addEventListener('scrollend', onScrollEnd)
		signal.addEventListener('abort', stop, { once: true })
		window.scrollTo({ behavior: 'smooth', top })
	})
}
