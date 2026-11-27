import {
	catalogGenres,
	readingCatalog,
} from '@/modules/reader/constants/catalog'

export function selectCatalogWorks() {
	const samples = shuffle([...catalogGenres]).map(({ id }) =>
		shuffle(readingCatalog.filter((work) => work.genre === id)).slice(0, 3),
	)

	return [0, 1, 2].flatMap((index) =>
		samples.flatMap((works) => works.slice(index, index + 1)),
	)
}

function shuffle<T>(values: T[]) {
	const remaining = [...values]
	const shuffled: T[] = []

	while (remaining.length > 0) {
		const index = Math.floor(Math.random() * remaining.length)
		shuffled.push(...remaining.splice(index, 1))
	}

	return shuffled
}
