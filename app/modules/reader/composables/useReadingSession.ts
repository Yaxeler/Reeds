import type { ReadingDocument } from '@/modules/reader/utils/readingDatabase'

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

export async function restorePersonalDocument() {
	const { document, documentStorageFailed, draft } = useReadingSession()
	try {
		const saved = await readingDocuments.get(personalDocumentKey)
		if (saved) {
			document.value = saved
			draft.value = saved.text
		}
	} catch {
		documentStorageFailed.value = true
	}
}

export function useReadingSession() {
	const draft = useState('reading-draft', () => '')
	const document = useState<null | ReadingDocument>(
		'reading-document',
		() => null,
	)
	const openingDraft = ref(false)
	const documentStorageFailed = useState(
		'reading-document-storage-failed',
		() => false,
	)
	const { settings, settingsStorageMessage } = useReadingSettings()

	async function openDraft() {
		const text = draft.value.trim()
		if (!text || openingDraft.value) return
		openingDraft.value = true
		const opened =
			document.value?.text === text
				? document.value
				: {
						id: `personal:${crypto.getRandomValues(new Uint32Array(4)).join('-')}`,
						text,
						title: 'Ваш текст',
					}
		document.value = opened

		try {
			await readingDatabase.transaction(
				'rw',
				readingDocuments,
				readingPositions,
				async () => {
					const previous = await readingDocuments.get(personalDocumentKey)
					await readingDocuments.put(opened, personalDocumentKey)
					if (previous && previous.id !== opened.id) {
						await readingPositions.delete(previous.id)
					}
				},
			)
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

	return {
		document,
		documentStorageFailed,
		draft,
		openDraft,
		openExample,
		openingDraft,
		settings,
		settingsStorageMessage,
	}
}

function openExample() {
	return navigateTo({ path: '/read', query: { example: '1' } })
}
