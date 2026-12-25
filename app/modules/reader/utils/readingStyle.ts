import type { ReadingSettings } from '@/modules/reader/constants/readingSettings'

export function readingStyle(settings: ReadingSettings) {
	return {
		'--reader-leading': settings.leading,
		'--reader-letter-spacing': `${settings.letterSpacing / 100}em`,
		'--reader-size': `${settings.size}rem`,
		'--reader-width':
			settings.lineWidth === 'narrow' ? 'min(30ch, 76%)' : 'min(66ch, 100%)',
	}
}
