import type { ReadingSettings } from '@/modules/reader/constants/readingSettings'

import {
	readingLineWidths,
	readingSettingLimits,
} from '@/modules/reader/constants/readingSettings'

export type SetupValue = ReadingSettings[Setting]
type Setting = keyof ReadingSettings

interface SetupStep {
	distance: number
	setting: Setting
}

export const setupLabels: Record<Setting, string> = {
	leading: 'Межстрочный интервал',
	letterSpacing: 'Межсимвольный интервал',
	lineWidth: 'Ширина строки',
	size: 'Размер текста',
}

export const setupOptionLabels: Record<Setting, string[]> = {
	leading: ['Плотнее', 'Средний', 'Свободнее'],
	letterSpacing: ['Плотнее', 'Средний', 'Свободнее'],
	lineWidth: [readingLineWidths.narrow, readingLineWidths.normal],
	size: ['Мельче', 'Средний', 'Крупнее'],
}

export const sizeStep: SetupStep = { distance: 25, setting: 'size' }

export const setupSteps: SetupStep[] = [
	sizeStep,
	{ distance: 5, setting: 'leading' },
	{ distance: 8, setting: 'letterSpacing' },
]

export const widthStep: SetupStep = { distance: 0, setting: 'lineWidth' }

export function getSetupOptions(
	settings: ReadingSettings,
	step: SetupStep,
): SetupValue[] {
	if (step.setting === 'lineWidth') return ['narrow', 'normal']
	const { max, min, step: increment } = readingSettingLimits[step.setting]
	const end = Math.round((max - min) / increment)
	const current = Math.max(
		0,
		Math.min(end, Math.round((settings[step.setting] - min) / increment)),
	)
	const smaller = Math.max(0, current - step.distance)
	const larger = Math.min(end, current + step.distance)
	let options = [smaller, current, larger]
	if (current === smaller) {
		options = [current, larger, Math.min(end, larger + step.distance)]
	} else if (current === larger) {
		options = [Math.max(0, smaller - step.distance), smaller, current]
	}
	return [...new Set(options)].map((option) =>
		Number((min + option * increment).toFixed(3)),
	)
}

export function getSetupSettings(
	initial: ReadingSettings,
	steps: SetupStep[],
	decisions: (null | SetupValue)[],
) {
	const settings = { ...initial }
	for (const [index, value] of decisions.entries()) {
		const step = steps[index]
		if (!step || value === null) continue
		if (step.setting === 'lineWidth') {
			if (typeof value === 'string') settings.lineWidth = value
		} else if (typeof value === 'number') {
			settings[step.setting] = value
		}
	}
	return settings
}
