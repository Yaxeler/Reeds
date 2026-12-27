import { DomUtils, parseDocument } from 'htmlparser2'

import type {
	ReadingBlock,
	ReadingTableBlock,
} from '@/modules/reader/utils/readingFile'

import { paginateReadingBlocks } from '@/modules/reader/utils/readingFile'

type DocxElement = Extract<DocxNode, { attribs: Record<string, string> }>
type DocxNode = ReturnType<typeof parseDocument>['children'][number]

const blockTags = new Set([
	'blockquote',
	'div',
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'h6',
	'li',
	'ol',
	'p',
	'ul',
])

export function parseDocxHtml(html: string) {
	return paginateReadingBlocks(readBlocks(parseDocument(html).children))
}

function inlineText(node: DocxNode): string {
	if (node.type === 'text') return node.data
	if (node.type !== 'tag') return ''
	return node.name === 'br'
		? '\n'
		: node.children.map((child) => inlineText(child)).join('')
}

function* readBlocks(nodes: DocxNode[]): Generator<ReadingBlock> {
	let paragraph = ''
	for (const node of nodes) {
		if (
			DomUtils.isTag(node) &&
			(node.name === 'table' || blockTags.has(node.name))
		) {
			const text = paragraph.trim()
			if (text) yield { text, type: 'paragraph' }
			paragraph = ''
			if (node.name === 'table') yield readTable(node)
			else yield* readBlocks(node.children)
		} else {
			paragraph += inlineText(node)
		}
	}
	const text = paragraph.trim()
	if (text) yield { text, type: 'paragraph' }
}

function readCells(row: DocxElement) {
	return row.children.flatMap((cell) => {
		if (!DomUtils.isTag(cell) || (cell.name !== 'td' && cell.name !== 'th')) {
			return []
		}
		return [
			{
				blocks: [...readBlocks(cell.children)],
				colSpan: Number(cell.attribs.colspan) || 1,
				rowSpan: Number(cell.attribs.rowspan) || 1,
			},
		]
	})
}

function readTable(table: DocxElement): ReadingTableBlock {
	const headerRows: ReadingTableBlock['headerRows'] = []
	const rows: ReadingTableBlock['rows'] = []
	for (const child of table.children) {
		if (!DomUtils.isTag(child)) continue
		if (child.name === 'tr') {
			rows.push(readCells(child))
		} else if (['tbody', 'tfoot', 'thead'].includes(child.name)) {
			const section = child.name === 'thead' ? headerRows : rows
			for (const row of child.children) {
				if (DomUtils.isTag(row) && row.name === 'tr') {
					section.push(readCells(row))
				}
			}
		}
	}
	return { headerRows, rows, type: 'table' }
}
