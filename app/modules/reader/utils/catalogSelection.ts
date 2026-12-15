import { readingCatalog } from '@/modules/reader/constants/catalog'

const featuredIds = [
	'parus',
	'lev-i-mysh',
	'vesennyaya-groza',
	'zimniy-vecher',
	'akula',
	'mysh-devochka',
	'lisica-i-vinograd',
]

export function selectCatalogWorks() {
	return featuredIds.flatMap((id) =>
		readingCatalog.filter((work) => work.id === id),
	)
}
