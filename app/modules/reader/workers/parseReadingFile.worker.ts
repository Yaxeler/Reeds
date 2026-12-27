import mammoth from 'mammoth'

import type { ReadingFileResult } from '@/modules/reader/utils/readingFile'

import { parseDocxHtml } from '@/modules/reader/utils/parseDocxHtml'
import { parseTextFile } from '@/modules/reader/utils/parseTextFile'

addEventListener(
	'message',
	async ({ data }: MessageEvent<{ file: File; format: 'docx' | 'txt' }>) => {
		let result: ReadingFileResult
		try {
			const buffer = await data.file.arrayBuffer()
			result =
				data.format === 'docx' ? await readDocx(buffer) : parseTextFile(buffer)
		} catch {
			result = data.format === 'docx' ? 'invalidDocx' : 'unreadable'
		}
		postMessage(result)
	},
)

async function readDocx(arrayBuffer: ArrayBuffer): Promise<ReadingFileResult> {
	const bytes = new DataView(arrayBuffer)
	if (
		bytes.byteLength >= 8 &&
		bytes.getBigUint64(0) === 0xd0_cf_11_e0_a1_b1_1a_e1n
	) {
		return 'protectedDocx'
	}
	const { value } = await mammoth.convertToHtml(
		{ arrayBuffer },
		{
			convertImage: mammoth.images.imgElement(() =>
				Promise.resolve({ src: '' }),
			),
			includeEmbeddedStyleMap: false,
		},
	)
	return parseDocxHtml(value)
}
