import { describe, expect, it } from 'vitest'

import { parseTextFile } from '@/modules/reader/utils/parseTextFile'

describe('parseTextFile', () => {
	const encoder = new TextEncoder()

	it('decodes UTF-8 and normalizes line endings', () => {
		const input = encoder.encode('Первая строка\r\n\rВторая строка')
		expect(parseTextFile(input.buffer)).toEqual({
			pageStarts: [0],
			text: 'Первая строка\n\nВторая строка',
		})
	})

	it('decodes UTF-16 with a byte order mark', () => {
		const utf16le = Uint8Array.of(255, 254, 31, 4, 64, 4)
		const utf16be = Uint8Array.of(254, 255, 4, 31, 4, 64)
		for (const input of [utf16le, utf16be]) {
			expect(parseTextFile(input.buffer)).toEqual({
				pageStarts: [0],
				text: 'Пр',
			})
		}
	})

	it('rejects whitespace-only, malformed and binary input', () => {
		expect(parseTextFile(encoder.encode(' \n\t').buffer)).toBe('empty')
		expect(parseTextFile(Uint8Array.of(195, 40).buffer)).toBe('encoding')
		expect(parseTextFile(Uint8Array.of(65, 0, 66).buffer)).toBe('encoding')
	})

	it('splits an uninterrupted line without cutting a Unicode character', () => {
		const text = `${'a'.repeat(11_999)}😀${'б'.repeat(12_000)}`
		const result = parseTextFile(encoder.encode(text).buffer)
		expect(result).toEqual({ pageStarts: [0, 11_999, 23_999], text })
	})
})
