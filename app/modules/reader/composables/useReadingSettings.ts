import Dexie from 'dexie'

const defaultSettings = {
	leading: 1.6,
	letterSpacing: 0,
	lineWidth: 54,
	size: 1.125,
}

export async function restoreReadingSettings() {
	const { settings, settingsStorageFailed } = useReadingSettings()
	const database = new Dexie('reeds')
	database.version(1).stores({ readingSettings: '' })
	const table = database.table<typeof defaultSettings, string>(
		'readingSettings',
	)
	const key = 'default'

	try {
		const saved = await table.get(key)
		if (saved) settings.value = { ...defaultSettings, ...saved }
	} catch {
		settingsStorageFailed.value = true
	}

	watch(
		settings,
		async (value) => {
			try {
				await table.put({ ...value }, key)
				settingsStorageFailed.value = false
			} catch {
				settingsStorageFailed.value = true
			}
		},
		{ deep: true },
	)
}

export function useReadingSettings() {
	const settings = useState('reading-settings', () => ({ ...defaultSettings }))
	const settingsStorageFailed = useState(
		'reading-settings-storage-failed',
		() => false,
	)
	const settingsStorageMessage = computed(() =>
		settingsStorageFailed.value
			? 'Настройки действуют до перезагрузки. Проверьте, разрешено ли браузеру сохранять данные сайта.'
			: '',
	)

	return { settings, settingsStorageFailed, settingsStorageMessage }
}
