import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist'

import {
	getDocument,
	GlobalWorkerOptions,
	PasswordException,
	VerbosityLevel,
} from 'pdfjs-dist'

import type { ReadingFileResult } from '@/modules/reader/utils/readingFile'

import {
	maxReadingTextLength,
	paginateReadingText,
} from '@/modules/reader/utils/readingFile'

type PdfTextItems = Awaited<ReturnType<PDFPageProxy['getTextContent']>>['items']

export async function readPdfFile(
	file: File,
	signal: AbortSignal,
): Promise<'aborted' | ReadingFileResult> {
	if (signal.aborted) return 'aborted'
	const data = new Uint8Array(await file.arrayBuffer())
	if (signal.aborted) return 'aborted'

	const workerUrl = new URL(
		'pdfjs-dist/build/pdf.worker.min.mjs',
		import.meta.url,
	)
	GlobalWorkerOptions.workerSrc = workerUrl.href
	const task = getDocument({
		data,
		disableFontFace: true,
		disableWorkerRendering: true,
		useSystemFonts: false,
		useWasm: false,
		useWorkerFetch: false,
		verbosity: VerbosityLevel.ERRORS,
	})
	const { promise: interrupted, resolve } = Promise.withResolvers<'aborted'>()
	const abort = () => resolve('aborted')
	signal.addEventListener('abort', abort, { once: true })

	try {
		return await Promise.race([extractPdfText(task.promise), interrupted])
	} catch (error) {
		return error instanceof PasswordException ? 'pdfPassword' : 'invalidPdf'
	} finally {
		signal.removeEventListener('abort', abort)
		void Promise.allSettled([task.destroy()])
	}
}

async function extractPdfText(
	loading: Promise<PDFDocumentProxy>,
): Promise<ReadingFileResult> {
	const pdf = await loading
	const pages: string[] = []
	let length = 0
	for (let index = 1; index <= pdf.numPages; index++) {
		const page = await pdf.getPage(index)
		const { items } = await page.getTextContent()
		const text = reflowPdfPage(items)
		page.cleanup()
		if (!text) continue
		length += text.length + (pages.length > 0 ? 2 : 0)
		if (length > maxReadingTextLength) return 'textTooLarge'
		pages.push(text)
	}
	return pages.length > 0
		? paginateReadingText(pages.join('\n\n'))
		: 'pdfNoText'
}

function reflowPdfPage(items: PdfTextItems) {
	const parts: string[] = []
	let previous: undefined | { baseline: number; height: number }
	let bounds: typeof previous
	let line = ''
	let blankLine = false

	function appendLine() {
		const text = line.trim()
		if (!text || !bounds) {
			blankLine = true
		} else {
			if (previous) {
				const gap = Math.abs(bounds.baseline - previous.baseline)
				const paragraph =
					blankLine || gap > Math.max(bounds.height, previous.height) * 1.65
				parts.push(paragraph ? '\n\n' : ' ')
			}
			parts.push(text)
			previous = bounds
			blankLine = false
		}
		line = ''
		bounds = undefined
	}

	for (const item of items) {
		if (!('str' in item)) continue
		line += item.str
		if (item.str.trim()) {
			bounds ??= { baseline: Number(item.transform[5]), height: item.height }
		}
		if (item.hasEOL) appendLine()
	}
	appendLine()
	return parts.join('')
}
