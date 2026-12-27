export function useLayoutViewport() {
	return useState('layout-viewport', () => ({
		isMobile: false,
		isReaderSplit: false,
	}))
}
