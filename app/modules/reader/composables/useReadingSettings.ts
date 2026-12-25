import type { ReadingSettings } from '@/modules/reader/constants/readingSettings'

import { defaultReadingSettings } from '@/modules/reader/constants/readingSettings'
import { readingDatabase } from '@/modules/reader/utils/readingDatabase'

type SavedReadingSettings = Partial<Omit<ReadingSettings, 'lineWidth'>> & {
	lineWidth?: number | ReadingSettings['lineWidth']
}

const pendingWrites = new WeakMap<object, Promise<void>>()

export async function restoreReadingSettings() {
	const app = useNuxtApp()
	const { settings, settingsStorageFailed } = useReadingSettings()
	const table = readingDatabase.table<SavedReadingSettings, string>(
		'readingSettings',
	)
	const key = 'default'

	let saved: SavedReadingSettings | undefined
	try {
		saved = await table.get(key)
	} catch {
		settingsStorageFailed.value = true
	}
	if (saved) {
		const lineWidth =
			saved.lineWidth === 'narrow' ||
			(typeof saved.lineWidth === 'number' && saved.lineWidth <= 40)
				? 'narrow'
				: 'normal'
		settings.value = { ...defaultReadingSettings, ...saved, lineWidth }
	}

	watch(
		settings,
		(value) => {
			pendingWrites.set(app, persist({ ...value }))
		},
		{ deep: true, flush: 'sync' },
	)

	async function persist(value: ReadingSettings) {
		try {
			await table.put(value, key)
			settingsStorageFailed.value = false
		} catch {
			settingsStorageFailed.value = true
		}
	}
}

export function useReadingSettings() {
	const app = useNuxtApp()
	const settings = useState('reading-settings', () => ({
		...defaultReadingSettings,
	}))
	const settingsStorageFailed = useState(
		'reading-settings-storage-failed',
		() => false,
	)
	const settingsStorageMessage = computed(() =>
		settingsStorageFailed.value
			? 'Настройки действуют до перезагрузки. Проверьте, разрешено ли браузеру сохранять данные сайта.'
			: '',
	)

	async function applySettings(value: ReadingSettings) {
		settings.value = { ...value }
		await pendingWrites.get(app)
	}

	return {
		applySettings,
		settings,
		settingsStorageFailed,
		settingsStorageMessage,
	}
}
