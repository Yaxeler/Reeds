import { restoreReadingSettings } from '@/modules/reader'

export default defineNuxtPlugin(async () => {
	await restoreReadingSettings()
})
