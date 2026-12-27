import { describe, expect, it } from 'vitest'

import { parseDocxHtml } from '@/modules/reader/utils/parseDocxHtml'
import { getReadingPageBlocks } from '@/modules/reader/utils/readingFile'

describe('parseDocxHtml', () => {
	it('keeps table headers, merged cells and the order of the surrounding text', () => {
		const file = parseDocxHtml(
			'<p>До таблицы.</p><table><thead><tr><th colspan="2">Заголовок</th></tr></thead>' +
				'<tr><td rowspan="2"><p>Первая строка</p><p>Вторая строка</p></td><td>А &amp; Б</td></tr>' +
				'<tr><td>&lt;em&gt;Текст&lt;/em&gt;</td></tr></table><p>После таблицы.</p>',
		)
		if (typeof file === 'string') throw new Error(file)

		const [before, table, after] = getReadingPageBlocks(file, 0)
		expect(before).toEqual({ text: 'До таблицы.', type: 'paragraph' })
		expect(table).toMatchObject({
			headerRows: [[{ colSpan: 2, rowSpan: 1 }]],
			rows: [
				[
					{
						blocks: [
							{ text: 'Первая строка', type: 'paragraph' },
							{ text: 'Вторая строка', type: 'paragraph' },
						],
						rowSpan: 2,
					},
					{ blocks: [{ text: 'А & Б', type: 'paragraph' }] },
				],
				[{ blocks: [{ text: '<em>Текст</em>', type: 'paragraph' }] }],
			],
			type: 'table',
		})
		expect(after).toEqual({ text: 'После таблицы.', type: 'paragraph' })
	})

	it('keeps a table on one reading page even if it exceeds the usual page length', () => {
		const before = 'а'.repeat(10_000)
		const cell = 'б'.repeat(14_000)
		const file = parseDocxHtml(
			`<p>${before}</p><table><tr><td>${cell}</td></tr></table><p>Продолжение</p>`,
		)
		if (typeof file === 'string') throw new Error(file)

		expect(file.pageStarts).toHaveLength(3)
		expect(getReadingPageBlocks(file, 0)).toEqual([
			{ text: before, type: 'paragraph' },
		])
		expect(getReadingPageBlocks(file, 1)).toMatchObject([
			{
				rows: [[{ blocks: [{ text: cell, type: 'paragraph' }] }]],
				type: 'table',
			},
		])
		expect(getReadingPageBlocks(file, 2)).toEqual([
			{ text: 'Продолжение', type: 'paragraph' },
		])
	})

	it('reads earlier text-only files without table metadata', () => {
		const text = 'Первая страница\n\nВторая страница'
		const pageStarts = [0, text.indexOf('Вторая')]
		expect(getReadingPageBlocks({ pageStarts, text }, 1)).toEqual([
			{ text: 'Вторая страница', type: 'paragraph' },
		])
	})
})
