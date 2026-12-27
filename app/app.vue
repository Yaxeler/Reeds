<script setup lang="ts">
	import { useLayoutViewport } from '@/common/composables/useLayoutViewport'

	const mobile = matchMedia('(width <= 42rem)')
	const readerSplit = matchMedia('(width > 70rem)')
	const viewport = useLayoutViewport()

	function syncViewport() {
		viewport.value = {
			isMobile: mobile.matches,
			isReaderSplit: readerSplit.matches,
		}
	}

	syncViewport()
	onMounted(() => {
		mobile.addEventListener('change', syncViewport)
		readerSplit.addEventListener('change', syncViewport)
	})
	onBeforeUnmount(() => {
		mobile.removeEventListener('change', syncViewport)
		readerSplit.removeEventListener('change', syncViewport)
	})
</script>

<template>
	<NuxtLayout>
		<NuxtPage />
	</NuxtLayout>
</template>
