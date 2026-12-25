import type { ReadingFileResult } from '@/modules/reader/utils/readingFile'

import { readingFileLimitMb } from '@/modules/reader/utils/readingFile'

export async function importReadingFile(file: File, signal: AbortSignal) {
	const extension = /\.([^.]+)$/u.exec(file.name)?.[1]?.toLowerCase()
	if (extension === 'doc') return 'legacyDoc'
	if (extension !== 'docx' && extension !== 'pdf' && extension !== 'txt') {
		return 'format'
	}
	if (file.size > readingFileLimitMb * 1024 * 1024) return 'size'
	if (signal.aborted) return 'aborted'
	if (extension === 'pdf') {
		const { readPdfFile } = await import('@/modules/reader/utils/readPdfFile')
		return readPdfFile(file, signal)
	}

	const worker = new Worker(
		new URL(
			'@/modules/reader/workers/parseReadingFile.worker.ts',
			import.meta.url,
		),
		{ type: 'module' },
	)
	try {
		return await new Promise<'aborted' | ReadingFileResult>((resolve) => {
			const finish = (result: 'aborted' | ReadingFileResult) => {
				signal.removeEventListener('abort', abort)
				resolve(result)
			}
			const abort = () => finish('aborted')

			signal.addEventListener('abort', abort, { once: true })
			worker.addEventListener(
				'message',
				({ data }: MessageEvent<ReadingFileResult>) => finish(data),
				{ once: true },
			)
			worker.addEventListener('error', () => finish('unreadable'), {
				once: true,
			})
			worker.addEventListener('messageerror', () => finish('unreadable'), {
				once: true,
			})
			worker.postMessage(
				{ file, format: extension === 'docx' ? 'docx' : 'txt' },
				[],
			)
		})
	} finally {
		worker.terminate()
	}
}
