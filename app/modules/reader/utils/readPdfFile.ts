import type { PDFDocumentProxy } from 'pdfjs-dist'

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
		const text = items
			.map((item) => {
				if (!('str' in item)) return ''
				return item.hasEOL ? `${item.str}\n` : item.str
			})
			.join('')
			.trim()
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
