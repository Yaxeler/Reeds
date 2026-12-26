import type { ReadingDocument } from '@/modules/reader/utils/readingDatabase'
import type { ParsedReadingFile } from '@/modules/reader/utils/readingFile'

import { useReadingSettings } from '@/modules/reader/composables/useReadingSettings'
import {
	readingDatabase,
	readingDocuments,
	readingPositions,
} from '@/modules/reader/utils/readingDatabase'

const sample = [
	'Утром река была совершенно тихой. На воде лежал лёгкий туман, и дальний берег едва угадывался за камышами. Я остановился у тропинки и услышал, как под ногами шелестит сухая трава.',
	'Когда поднялось солнце, туман начал рассеиваться. Над самой водой пролетела птица, и по зеркальной поверхности разошлись тонкие круги.',
	'Я остался на берегу ещё немного. Спешить было некуда, и с каждой минутой становилось проще замечать то, что обычно проходило мимо.',
].join('\n\n')

export const exampleDocument = {
	id: 'example',
	text: sample,
	title: 'Утро у реки',
}
const personalDocumentKey = 'current'
const fileDocumentKey = 'file'

export function useReadingSession() {
	const draft = useState('reading-draft', () => '')
	const document = useState<null | ReadingDocument>(
		'reading-document',
		() => null,
	)
	const fileDocument = useState<null | ReadingDocument>(
		'reading-file',
		() => null,
	)
	const fileStorageFailed = useState('reading-file-storage-failed', () => false)
	const openingDraft = ref(false)
	const documentStorageFailed = useState(
		'reading-document-storage-failed',
		() => false,
	)
	const { settings, settingsStorageMessage } = useReadingSettings()

	async function restoreOpenedFile() {
		if (fileDocument.value) return
		try {
			const saved = await readingDocuments.get(fileDocumentKey)
			fileDocument.value ??= saved ?? null
			fileStorageFailed.value = false
		} catch {
			fileStorageFailed.value = true
		}
	}

	async function restorePersonalDocument() {
		if (document.value) return
		let saved: ReadingDocument | undefined
		try {
			saved = await readingDocuments.get(personalDocumentKey)
			documentStorageFailed.value = false
		} catch {
			documentStorageFailed.value = true
			return
		}
		if (saved && !document.value) {
			document.value = saved
			draft.value ||= saved.text
		}
	}

	async function openDraft() {
		const text = draft.value.trim()
		if (!text || openingDraft.value) return
		openingDraft.value = true
		const opened = matchingDocument(
			document.value,
			{ text, title: 'Ваш текст' },
			'personal',
		)
		document.value = opened

		try {
			await saveDocument(personalDocumentKey, opened)
			documentStorageFailed.value = false
		} catch {
			documentStorageFailed.value = true
		}

		try {
			return await navigateTo('/read')
		} finally {
			openingDraft.value = false
		}
	}

	async function openFile(
		file: ParsedReadingFile,
		filename: string,
		signal: AbortSignal,
	) {
		await restoreOpenedFile()
		if (signal.aborted) return
		const title =
			filename.replace(/\.(?:docx|pdf|txt)$/iu, '').trim() || 'Открытый файл'
		const opened = matchingDocument(
			fileDocument.value,
			{ ...file, title },
			'file',
		)
		fileDocument.value = opened
		try {
			await saveDocument(fileDocumentKey, opened)
			fileStorageFailed.value = false
		} catch {
			fileStorageFailed.value = true
		}
		if (!signal.aborted) {
			await navigateTo({ path: '/read', query: { file: '1' } })
		}
	}

	return {
		document,
		documentStorageFailed,
		draft,
		fileDocument,
		fileStorageFailed,
		hasSavedFile,
		openDraft,
		openExample,
		openFile,
		openingDraft,
		restoreOpenedFile,
		restorePersonalDocument,
		settings,
		settingsStorageMessage,
	}
}

async function hasSavedFile() {
	try {
		return (
			(await readingDocuments.where(':id').equals(fileDocumentKey).count()) > 0
		)
	} catch {
		return false
	}
}

function matchingDocument(
	current: null | ReadingDocument,
	next: Omit<ReadingDocument, 'id'>,
	source: string,
): ReadingDocument {
	if (current?.text === next.text && current.title === next.title) {
		return current
	}
	const id = `${source}:${crypto.getRandomValues(new Uint32Array(4)).join('-')}`
	return { ...next, id }
}

function openExample() {
	return navigateTo({ path: '/read', query: { example: '1' } })
}

async function saveDocument(key: string, opened: ReadingDocument) {
	await readingDatabase.transaction(
		'rw',
		readingDocuments,
		readingPositions,
		async () => {
			const previous = await readingDocuments.get(key)
			await readingDocuments.put(opened, key)
			if (previous && previous.id !== opened.id) {
				await readingPositions.delete(previous.id)
			}
		},
	)
}
