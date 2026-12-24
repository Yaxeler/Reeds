import type { ReadingFileResult } from '@/modules/reader/utils/readingFile'

import { paginateReadingText } from '@/modules/reader/utils/readingFile'

const utf16Encodings = new Map([
	[0xfe_ff, 'utf-16be'],
	[0xff_fe, 'utf-16le'],
])

export function parseTextFile(buffer: ArrayBuffer): ReadingFileResult {
	const bytes = new DataView(buffer)
	const marker = bytes.byteLength < 2 ? 0 : bytes.getUint16(0)
	const encoding = utf16Encodings.get(marker) ?? 'utf8'

	let decoded: string
	try {
		const decoder = new TextDecoder(encoding, { fatal: true })
		decoded = decoder.decode(bytes)
	} catch {
		return 'encoding'
	}
	if (/(?![\t\n\r])\p{Cc}/u.test(decoded)) return 'encoding'
	return paginateReadingText(decoded)
}
