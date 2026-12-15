const covers = import.meta.glob<string>('@/common/images/book-covers/*.jpg', {
	eager: true,
	import: 'default',
	query: '?url',
})

export const catalogCovers = new Map(
	Object.entries(covers).map(([path, url]) => [
		path.slice(path.lastIndexOf('/') + 1, -4),
		url,
	]),
)
