import { describe, expect, it } from 'vitest'

import {
	getSetupOptions,
	getSetupSettings,
	setupSteps,
	widthStep,
} from '@/modules/reader/utils/readingSetup'

const initial = {
	leading: 1.6,
	letterSpacing: 0,
	lineWidth: 'normal',
	size: 1.125,
} as const

describe('reading setup', () => {
	it('keeps three distinct choices on the slider scale at its limits', () => {
		const step = { distance: 1, setting: 'size' } as const
		expect(getSetupOptions({ ...initial, size: 1 }, step)).toEqual([
			1, 1.025, 1.05,
		])
		expect(getSetupOptions({ ...initial, size: 3 }, step)).toEqual([
			2.95, 2.975, 3,
		])
		expect(
			getSetupOptions(initial, { distance: 3, setting: 'leading' }),
		).toEqual([1.3, 1.6, 1.9])
	})

	it('uses the same two width modes as the reader', () => {
		expect(getSetupOptions(initial, widthStep)).toEqual(['narrow', 'normal'])
		expect(getSetupSettings(initial, [widthStep], ['narrow']).lineWidth).toBe(
			'narrow',
		)
	})

	it('keeps skipped settings and applies each choice once', () => {
		const firstPass = getSetupSettings(initial, setupSteps, [1.375, null, 4])
		expect(firstPass).toEqual({ ...initial, letterSpacing: 4, size: 1.375 })
		expect(setupSteps.map(({ setting }) => setting)).toEqual([
			'size',
			'leading',
			'letterSpacing',
		])
		expect(initial.size).toBe(1.125)
	})
})
