const texts = import.meta.glob<string>('@/modules/reader/content/*.txt', {
	import: 'default',
	query: '?raw',
})

export async function loadCatalogText(id: string) {
	const path = Object.keys(texts).find((file) => file.endsWith(`/${id}.txt`))
	const load = path ? texts[path] : undefined
	if (!load) throw new Error('Текст произведения недоступен')
	const text = await load()
	return text.trim()
}
