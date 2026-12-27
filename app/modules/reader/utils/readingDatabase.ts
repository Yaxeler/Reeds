import Dexie from 'dexie'

import type { ReadingFileContent } from '@/modules/reader/utils/readingFile'

export interface ReadingDocument extends ReadingFileContent {
	id: string
	title: string
}

export interface ReadingPosition {
	offset: number
	page?: number
	paragraph: number
}

export const readingDatabase = createReadingDatabase()

export const readingDocuments = readingDatabase.table<ReadingDocument, string>(
	'readingDocuments',
)
export const readingPositions = readingDatabase.table<ReadingPosition, string>(
	'readingPositions',
)

function createReadingDatabase() {
	const database = new Dexie('reeds')
	database.version(1).stores({ readingSettings: '' })
	database.version(2).stores({ readingDocuments: '', readingPositions: '' })
	return database
}
