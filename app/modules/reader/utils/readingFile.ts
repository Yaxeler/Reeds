export interface ParsedReadingFile {
	pageStarts: number[]
	text: string
}

export type ReadingFileResult =
	| 'empty'
	| 'encoding'
	| 'invalidDocx'
	| 'invalidPdf'
	| 'pdfNoText'
	| 'pdfPassword'
	| 'protectedDocx'
	| 'textTooLarge'
	| 'unreadable'
	| ParsedReadingFile

export const readingFileLimitMb = 25
export const maxReadingTextLength = readingFileLimitMb * 1024 * 1024
const pageSize = 12_000

export function paginateReadingText(
	source: string,
): 'empty' | 'textTooLarge' | ParsedReadingFile {
	const text = source.replaceAll(/\r\n?/gu, '\n').trim()
	if (!text) return 'empty'
	if (text.length > maxReadingTextLength) return 'textTooLarge'

	const pageStarts = [0]
	let start = 0
	while (start + pageSize < text.length) {
		const limit = start + pageSize
		start = findPageBreak(text, start, limit)
		pageStarts.push(start)
	}
	return { pageStarts, text }
}

export function splitReadingParagraphs(text: string) {
	return text.split(/\r?\n(?:[^\S\r\n]*\r?\n)+/)
}

function findPageBreak(text: string, start: number, limit: number) {
	const minimum = start + pageSize / 2
	const tail = text.slice(minimum, limit)
	for (const separator of ['\n\n', '\n', ' ']) {
		const boundary = tail.lastIndexOf(separator)
		if (boundary !== -1) return minimum + boundary + separator.length
	}
	const next = text.codePointAt(limit) ?? 0
	return next >= 0xdc_00 && next <= 0xdf_ff ? limit - 1 : limit
}
