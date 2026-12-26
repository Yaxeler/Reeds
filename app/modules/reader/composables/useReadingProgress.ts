import type { Ref } from 'vue'

import type { ReadingPosition } from '@/modules/reader/utils/readingDatabase'

import { animateWindowScroll } from '@/common/utils/animateWindowScroll'
import { readingPositions } from '@/modules/reader/utils/readingDatabase'

const readingLine = 24

export function useReadingProgress(
	documentId: Ref<string | undefined>,
	article: Readonly<Ref<HTMLElement | null>>,
	pageCount: Readonly<Ref<number>>,
	isPageReload: boolean,
	resolveSavedPosition?: (position: ReadingPosition) => ReadingPosition,
) {
	const progressStorageFailed = ref(false)
	const page = ref(0)
	const navigatePage =
		shallowRef<
			(next: number, shouldScrollSmoothly: boolean) => Promise<boolean>
		>()
	let initialReload = isPageReload

	watch(
		documentId,
		() => {
			page.value = 0
		},
		{ flush: 'sync' },
	)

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
			let pageScroll: AbortController | undefined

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
				const position = getPosition(element, page.value)
				if (!position) return
				if (
					latest &&
					position.page === (latest.page ?? 0) &&
					position.paragraph === latest.paragraph &&
					position.offset === latest.offset
				) {
					return
				}
				latest = pending = position
				timer ||= window.setTimeout(save, 120)
			}

			function onScroll() {
				if (pageScroll) return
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
				navigatePage.value = undefined
				restoration.abort()
				pageScroll?.abort()
				cancelAnimationFrame(frame)
				void save()
				window.removeEventListener('scroll', onScroll)
				window.removeEventListener('pagehide', flushPosition)
				window.document.removeEventListener('visibilitychange', saveWhenHidden)
			})

			navigatePage.value = async (next, shouldScrollSmoothly) => {
				if (
					pageScroll ||
					next < 0 ||
					next >= pageCount.value ||
					next === page.value
				) {
					return false
				}
				restoration.abort()
				cancelAnimationFrame(frame)
				frame = 0
				if (shouldScrollSmoothly && window.scrollY > 0) {
					pageScroll = new AbortController()
					await animateWindowScroll(0, pageScroll.signal)
					pageScroll = undefined
					if (!active) return false
				}
				enteredArticle = false
				page.value = next
				latest = pending = { offset: 0, page: next, paragraph: 0 }
				void save()
				await nextTick()
				if (active && window.scrollY > 0) {
					window.scrollTo({ behavior: 'instant', top: 0 })
				}
				return active
			}

			try {
				const saved = await readingPositions.get(id)
				if (!restoration.signal.aborted) latest = saved
			} catch {
				if (active) progressStorageFailed.value = true
			}

			if (latest && !restoration.signal.aborted) {
				latest = resolveSavedPosition?.(latest) ?? latest
				page.value = Math.min(latest.page ?? 0, pageCount.value - 1)
				await nextTick()
				await new Promise<void>((resolve) =>
					requestAnimationFrame(() => resolve()),
				)
				const paragraph = element.children[latest.paragraph]
				enteredArticle = Boolean(latest.paragraph || latest.offset)
				if (
					!restoration.signal.aborted &&
					paragraph instanceof HTMLElement &&
					(latest.paragraph || latest.offset) &&
					(!reloading || window.scrollY === 0)
				) {
					const restoringPage = page.value
					const reached = await restorePosition(
						paragraph,
						latest.offset,
						reloading,
						restoration.signal,
					)
					if (active && !reached && page.value === restoringPage) capture()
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

	function goToPage(next: number, shouldScrollSmoothly: boolean) {
		return navigatePage.value?.(next, shouldScrollSmoothly)
	}

	return { goToPage, page, progressStorageFailed }
}

function getPosition(
	article: HTMLElement,
	page: number,
): ReadingPosition | undefined {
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
		page,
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
	if (!scrollArea) return true
	const maxScroll = scrollArea.scrollHeight - scrollArea.clientHeight
	const position =
		window.scrollY + bounds.top + bounds.height * offset - readingLine
	const top = Math.max(0, Math.min(maxScroll, position))
	if (Math.abs(window.scrollY - top) < 1) return true

	if (
		shouldSkipAnimation ||
		matchMedia('(prefers-reduced-motion: reduce)').matches
	) {
		window.scrollTo({ behavior: 'instant', top })
		return true
	}

	await scrollReadingTo(top, signal)
	return Math.abs(window.scrollY - top) < 1
}

function scrollReadingTo(top: number, signal: AbortSignal) {
	return new Promise<void>((resolve) => {
		const timeout = window.setTimeout(finish, 1500)

		function finish() {
			window.clearTimeout(timeout)
			window.document.removeEventListener('scrollend', finish)
			signal.removeEventListener('abort', stop)
			resolve()
		}

		function stop() {
			window.scrollTo({ behavior: 'instant', top: window.scrollY })
			finish()
		}

		window.document.addEventListener('scrollend', finish, { once: true })
		signal.addEventListener('abort', stop, { once: true })
		window.scrollTo({ behavior: 'smooth', top })
	})
}
