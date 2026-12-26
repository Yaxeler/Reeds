<script setup lang="ts">
	import BaseToast from '@/common/ui/BaseToast.vue'
	import { useReadingSession } from '@/modules/reader/composables/useReadingSession'
	import ReadingActionButton from '@/modules/reader/ui/ReadingActionButton.vue'
	import { importReadingFile } from '@/modules/reader/utils/importReadingFile'
	import { readingFileLimitMb } from '@/modules/reader/utils/readingFile'

	const { openFile } = useReadingSession()
	const input = useTemplateRef<HTMLInputElement>('input')
	const trigger = useTemplateRef('trigger')
	const opening = ref(false)
	const message = ref('')
	const controller = new AbortController()
	const errors = {
		empty: 'В файле нет текста. Выберите другой документ.',
		encoding:
			'Не удалось прочитать текст. Сохраните файл в кодировке UTF-8 и откройте его снова.',
		format: 'Выберите файл TXT, DOCX или PDF.',
		invalidDocx:
			'Не удалось прочитать документ Word. Сохраните его заново в формате DOCX и попробуйте снова.',
		invalidPdf:
			'Не удалось прочитать PDF. Откройте его в другой программе и сохраните исправную копию.',
		legacyDoc: 'Откройте файл в Word и сохраните копию в формате DOCX.',
		pdfNoText:
			'В PDF нет текстового слоя. Если это скан, распознайте текст в другой программе и откройте получившийся файл.',
		pdfPassword:
			'Для открытия PDF нужен пароль. Сохраните копию без пароля и откройте её в Reeds.',
		protectedDocx:
			'Откройте документ в Word и сохраните копию в формате DOCX без пароля.',
		size: `Выберите файл размером до ${readingFileLimitMb} МБ.`,
		textTooLarge:
			'Извлечённый текст слишком большой. Разделите документ на несколько файлов.',
		unreadable:
			'Не удалось открыть файл. Выберите его снова или попробуйте другой документ.',
	}

	onBeforeUnmount(() => controller.abort())

	function dismissMessage() {
		message.value = ''
		trigger.value?.$el.focus()
	}

	async function importFile(file: File) {
		const result = await importReadingFile(file, controller.signal)
		if (result === 'aborted' || controller.signal.aborted) return ''
		if (typeof result === 'string') return errors[result]
		await openFile(result, file.name, controller.signal)
		return 'Файл открыт.'
	}

	async function onChange() {
		const field = input.value
		const file = field?.files?.[0]
		if (!field || !file || opening.value) return
		field.value = ''
		opening.value = true
		message.value = 'Открываем файл…'
		try {
			message.value = await importFile(file)
		} catch {
			message.value = errors.unreadable
		} finally {
			opening.value = false
		}
	}
</script>

<template>
	<div class="text-file-picker">
		<ReadingActionButton
			ref="trigger"
			description="TXT, DOCX, PDF"
			label="Открыть файл"
			:aria-disabled="opening"
			@click="!opening && input?.click()"
		/>

		<input
			ref="input"
			accept=".txt,.docx,.pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf"
			aria-label="Выбрать файл"
			type="file"
			hidden
			@change="onChange"
		/>

		<BaseToast
			:message="message"
			@dismiss="dismissMessage"
		/>
	</div>
</template>
