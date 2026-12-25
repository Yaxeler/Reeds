export interface ReadingSettings {
	leading: number
	letterSpacing: number
	lineWidth: 'narrow' | 'normal'
	size: number
}

export const defaultReadingSettings: ReadingSettings = {
	leading: 1.6,
	letterSpacing: 0,
	lineWidth: 'normal',
	size: 1.125,
}

export const readingSettingLimits = {
	leading: { max: 3, min: 1.3, step: 0.1 },
	letterSpacing: { max: 30, min: 0, step: 1 },
	size: { max: 3, min: 1, step: 0.025 },
}

export const readingLineWidths = { narrow: 'Узкая', normal: 'Обычная' }
