import type { CatalogWork } from '@/modules/reader/constants/catalog'
import type { ReadingDocument } from '@/modules/reader/utils/readingDatabase'

import { splitReadingParagraphs } from '@/modules/reader/utils/readingFile'

interface CatalogReadingDocument extends ReadingDocument {
	chapterParagraphStarts?: number[]
}

const texts = import.meta.glob<string>('@/modules/reader/content/*.txt', {
	import: 'default',
	query: '?raw',
})

export async function loadCatalogDocument(
	work: CatalogWork,
): Promise<CatalogReadingDocument> {
	const path = Object.keys(texts).find((file) =>
		file.endsWith(`/${work.id}.txt`),
	)
	const load = path ? texts[path] : undefined
	if (!load) throw new Error('Текст произведения недоступен')
	const source = await load()
	const text = source.trim()
	const document = { id: `catalog:${work.id}`, text, title: work.title }
	if (!work.chapterHeadings) return document

	const paragraphs = splitReadingParagraphs(text)
	const pageStarts: number[] = []
	const chapterParagraphStarts: number[] = []
	let offset = 0
	for (const [index, paragraph] of paragraphs.entries()) {
		if (paragraph === work.chapterHeadings[pageStarts.length]) {
			pageStarts.push(offset)
			chapterParagraphStarts.push(index)
		}
		offset += paragraph.length + 2
	}
	if (
		pageStarts[0] !== 0 ||
		pageStarts.length !== work.chapterHeadings.length
	) {
		throw new Error('Не удалось определить главы произведения')
	}

	return {
		...document,
		chapterParagraphStarts,
		pageStarts,
		text: paragraphs.join('\n\n'),
	}
}
