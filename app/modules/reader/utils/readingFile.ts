export interface ParsedReadingFile extends ReadingFileContent {
	pageStarts: number[]
}

export type ReadingBlock =
	ReadingTableBlock | { text: string; type: 'paragraph' }

export interface ReadingFileContent {
	pageStarts?: number[]
	tables?: ReadingTableSpan[]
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

export interface ReadingTableBlock {
	headerRows: ReadingTableCell[][]
	rows: ReadingTableCell[][]
	type: 'table'
}

interface ReadingTableCell {
	blocks: ReadingBlock[]
	colSpan: number
	rowSpan: number
}

interface ReadingTableSpan {
	end: number
	start: number
	table: ReadingTableBlock
}

export const readingFileLimitMb = 25
export const maxReadingTextLength = readingFileLimitMb * 1024 * 1024
const pageSize = 12_000

export function getReadingPageBlocks(
	file: ReadingFileContent,
	page: number,
): ReadingBlock[] {
	const start = file.pageStarts?.[page] ?? 0
	const end = file.pageStarts?.[page + 1] ?? file.text.length
	const blocks: ReadingBlock[] = []
	let cursor = start

	function addParagraphs(from: number, to: number) {
		const text = file.text.slice(from, to).trim()
		if (!text) return
		for (const paragraph of splitReadingParagraphs(text)) {
			blocks.push({ text: paragraph, type: 'paragraph' })
		}
	}

	if (file.tables) {
		for (const table of file.tables) {
			if (table.end <= start) continue
			if (table.start >= end) break
			addParagraphs(cursor, table.start)
			blocks.push(table.table)
			cursor = table.end
		}
	}
	addParagraphs(cursor, end)
	return blocks
}

export function paginateReadingBlocks(blocks: Iterable<ReadingBlock>) {
	const parts: string[] = []
	const tables: ReadingTableSpan[] = []
	let length = 0
	for (const block of blocks) {
		const text = blockText(block).replaceAll(/\r\n?/gu, '\n').trim()
		const value = block.type === 'table' ? text || '\u{FFFC}' : text
		if (!value) continue
		const start = length + (parts.length > 0 ? 2 : 0)
		length = start + value.length
		if (length > maxReadingTextLength) return 'textTooLarge' as const
		if (block.type === 'table') {
			tables.push({ end: length, start, table: block })
		}
		parts.push(value)
	}
	return paginateReadingText(parts.join('\n\n'), tables)
}

export function paginateReadingText(
	source: string,
	tables: ReadingTableSpan[] = [],
): 'empty' | 'textTooLarge' | ParsedReadingFile {
	const text = source.replaceAll(/\r\n?/gu, '\n').trim()
	if (!text) return 'empty'
	if (text.length > maxReadingTextLength) return 'textTooLarge'

	const pageStarts = [0]
	let start = 0
	let tableIndex = 0
	let table = tables[tableIndex]
	while (start + pageSize < text.length) {
		const boundary = findPageBreak(text, start, start + pageSize)
		while (table && table.end <= boundary) {
			tableIndex++
			table = tables[tableIndex]
		}
		if (table && table.start < boundary) {
			start = table.start > start ? table.start : table.end
		} else {
			start = boundary
		}
		if (start >= text.length) break
		pageStarts.push(start)
	}
	return tables.length > 0 ? { pageStarts, tables, text } : { pageStarts, text }
}

export function splitReadingParagraphs(text: string) {
	return text.split(/\r?\n(?:[^\S\r\n]*\r?\n)+/)
}

function blockText(block: ReadingBlock): string {
	if (block.type === 'paragraph') return block.text
	return [...block.headerRows, ...block.rows]
		.map((row) =>
			row
				.map((cell) => cell.blocks.map((child) => blockText(child)).join(' '))
				.join('\t'),
		)
		.join('\n')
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
