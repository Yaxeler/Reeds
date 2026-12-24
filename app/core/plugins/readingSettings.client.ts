import {
	restorePersonalDocument,
	restoreReadingSettings,
} from '@/modules/reader'

export default defineNuxtPlugin(async () => {
	await Promise.all([restoreReadingSettings(), restorePersonalDocument()])
})
