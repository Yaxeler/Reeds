<script setup lang="ts">
	import {
		CollapsibleContent,
		CollapsibleRoot,
		CollapsibleTrigger,
	} from 'reka-ui'

	import type { ReadingDocument } from '@/modules/reader'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseTextarea from '@/common/ui/BaseTextarea.vue'
	import {
		exampleDocument,
		loadCatalogText,
		readingCatalog,
		readingLineWidths,
		ReadingNumberControl,
		readingSettingLimits,
		readingStyle,
		TextFilePicker,
		useReadingProgress,
		useReadingSession,
	} from '@/modules/reader'

	definePageMeta({
		key: (route) => {
			if (route.params.id) return route.path
			if (route.query.file === '1') return route.path + '?file=1'
			if (route.query.example === '1') return route.path + '?example=1'
			return route.path
		},
		scrollToTop: false,
	})

	const navigation = performance.getEntriesByType('navigation')[0]
	const isPageReload =
		useNuxtApp().isHydrating === true &&
		navigation instanceof PerformanceNavigationTiming &&
		navigation.type === 'reload'

	const {
		document: pastedDocument,
		documentStorageFailed,
		draft,
		fileDocument,
		fileStorageFailed,
		hasSavedFile,
		openDraft,
		openingDraft,
		restoreOpenedFile,
		restorePersonalDocument,
		settings,
		settingsStorageMessage,
	} = useReadingSession()
	const route = useRoute()
	const catalogWork = computed(() =>
		readingCatalog.find(({ id }) => id === route.params.id),
	)
	const isFileRoute = !route.params.id && route.query.file === '1'
	const { data: catalogText, status } = await useAsyncData(
		() => `catalog-text:${catalogWork.value?.id ?? ''}`,
		() =>
			catalogWork.value
				? loadCatalogText(catalogWork.value.id)
				: Promise.resolve(''),
	)
	if (isFileRoute) await restoreOpenedFile()
	else if (!route.params.id && route.query.example !== '1') {
		await restorePersonalDocument()
	}
	const savedFileAvailable = ref(false)
	const document = computed<null | ReadingDocument>(() => {
		if (isFileRoute) return fileDocument.value
		if (!route.params.id) {
			return route.query.example === '1'
				? exampleDocument
				: pastedDocument.value
		}
		const work = catalogWork.value
		return work && catalogText.value
			? { id: `catalog:${work.id}`, text: catalogText.value, title: work.title }
			: null
	})
	const documentId = computed(() => document.value?.id)
	const article = useTemplateRef<HTMLElement>('article')
	const heading = useTemplateRef<HTMLElement>('heading')
	const pageCount = computed(() => document.value?.pageStarts?.length ?? 1)
	const { goToPage, page, progressStorageFailed } = useReadingProgress(
		documentId,
		article,
		pageCount,
		isPageReload,
	)
	const settingsOpen = ref(false)
	const draftOpen = ref(false)
	const paragraphs = computed(() => {
		const current = document.value
		if (!current) return []
		const text = current.pageStarts
			? current.text
					.slice(
						current.pageStarts[page.value],
						current.pageStarts[page.value + 1],
					)
					.trim()
			: current.text
		return text.split(/\r?\n(?:[^\S\r\n]*\r?\n)+/)
	})
	const readerStyle = computed(() => readingStyle(settings.value))
	const setupLocation = computed(() => {
		let returnTo = route.path.replace(/\/$/u, '')
		if (isFileRoute) {
			returnTo += '?file=1'
		} else if (!route.params.id && route.query.example === '1') {
			returnTo += '?example=1'
		}
		return { path: '/setup', query: { returnTo } }
	})

	useHead(() => ({ title: `${document.value?.title ?? 'Читалка'} — Reeds` }))

	async function submitDraft() {
		if (!draft.value.trim() || openingDraft.value) return
		const staysOnPage =
			!route.params.id && !isFileRoute && route.query.example !== '1'
		await openDraft()
		if (!staysOnPage) return
		draftOpen.value = false
		heading.value?.focus({ preventScroll: true })
	}

	function toggleDraft() {
		draftOpen.value = !draftOpen.value
		if (draftOpen.value && !draft.value) void restorePersonalDocument()
	}

	function turnPage(next: number, event: MouseEvent) {
		goToPage(next)
		if (event.detail === 0) heading.value?.focus({ preventScroll: true })
	}

	onMounted(() => {
		if (!isFileRoute && !fileDocument.value) {
			void hasSavedFile().then((exists) => {
				savedFileAvailable.value = exists
			})
		}
		if (!document.value) window.scrollTo({ behavior: 'instant', top: 0 })
		settingsOpen.value = matchMedia('(width > 70rem)').matches
		if (isPageReload) return

		const frame = requestAnimationFrame(() =>
			heading.value?.focus({ preventScroll: true }),
		)
		onBeforeUnmount(() => cancelAnimationFrame(frame))
	})
</script>

<template>
	<section
		class="reader"
		:class="{ 'reader--empty': !document }"
	>
		<header class="reader__heading">
			<h1
				ref="heading"
				class="reader__title"
				tabindex="-1"
			>
				{{ document?.title ?? 'Читалка' }}
			</h1>

			<p
				v-if="catalogWork && document"
				class="reader__author"
			>
				{{ catalogWork.author }}
			</p>
		</header>

		<aside
			class="reader__sidebar"
			aria-label="Инструменты чтения"
		>
			<CollapsibleRoot
				v-if="document"
				v-model:open="settingsOpen"
				class="reader__settings"
			>
				<CollapsibleTrigger class="reader__summary">
					<Icon
						class="reader__settings-icon"
						name="lucide:sliders-horizontal"
						mode="svg"
						aria-hidden="true"
					/>

					<span>Настройки чтения</span>

					<Icon
						class="reader__chevron"
						name="lucide:chevron-down"
						mode="svg"
						aria-hidden="true"
					/>
				</CollapsibleTrigger>

				<CollapsibleContent class="reader__settings-content">
					<div class="reader__controls">
						<p
							v-if="settingsStorageMessage"
							role="status"
						>
							{{ settingsStorageMessage }}
						</p>

						<ReadingNumberControl
							id="reader-size"
							v-model="settings.size"
							label="Размер текста"
							v-bind="readingSettingLimits.size"
							:scale="100"
							unit="%"
						/>

						<ReadingNumberControl
							id="reader-leading"
							v-model="settings.leading"
							label="Межстрочный интервал"
							v-bind="readingSettingLimits.leading"
						/>

						<ReadingNumberControl
							id="reader-letter-spacing"
							v-model="settings.letterSpacing"
							label="Межсимвольный интервал"
							v-bind="readingSettingLimits.letterSpacing"
							unit="%"
						/>

						<fieldset class="reader__width">
							<legend>Ширина строки</legend>

							<div class="reader__width-options">
								<label
									v-for="(label, mode) in readingLineWidths"
									:key="mode"
									class="reader__width-choice"
								>
									<input
										v-model="settings.lineWidth"
										:value="mode"
										name="reader-line-width"
										type="radio"
									/>

									<span>{{ label }}</span>
								</label>
							</div>
						</fieldset>

						<BaseButton
							as-child
							variant="ghost"
							class="reader__setup"
						>
							<NuxtLink :to="setupLocation">Подбор настроек</NuxtLink>
						</BaseButton>
					</div>
				</CollapsibleContent>
			</CollapsibleRoot>

			<div class="reader__tools">
				<div class="reader__draft-option">
					<BaseButton
						class="reader__draft-trigger"
						variant="ghost"
						type="button"
						:aria-expanded="draftOpen"
						aria-controls="reader-draft-form"
						@click="toggleDraft"
					>
						Вставить текст
					</BaseButton>

					<span class="reader__draft-hint">Книга или статья</span>
				</div>

				<form
					v-show="draftOpen"
					id="reader-draft-form"
					class="reader__draft-form"
					@submit.prevent="submitDraft"
				>
					<BaseTextarea
						id="reader-draft"
						v-model="draft"
						label="Текст для чтения"
						placeholder="Вставьте сюда свой текст"
						required
						:rows="5"
					/>

					<BaseButton
						type="submit"
						:disabled="!draft.trim() || openingDraft"
					>
						Начать чтение
					</BaseButton>
				</form>

				<div class="reader__file">
					<TextFilePicker />

					<NuxtLink
						v-if="!isFileRoute && (fileDocument || savedFileAvailable)"
						:to="{ path: '/read', query: { file: '1' } }"
					>
						Последний открытый файл
					</NuxtLink>
				</div>
			</div>
		</aside>

		<template v-if="document">
			<div class="reader__content">
				<p
					v-if="fileStorageFailed && isFileRoute"
					role="status"
				>
					Чтобы сохранить этот файл, проверьте настройки хранилища или
					освободите место в браузере.
				</p>

				<p
					v-else-if="documentStorageFailed && document === pastedDocument"
					role="status"
				>
					Чтобы сохранить этот текст, разрешите браузеру хранить данные сайта.
				</p>

				<p
					v-else-if="progressStorageFailed"
					role="status"
				>
					Чтобы сохранить место чтения, разрешите браузеру хранить данные сайта.
				</p>

				<article
					:key="document.id"
					ref="article"
					class="reader__article"
					:style="readerStyle"
					aria-label="Текст для чтения"
				>
					<p
						v-for="(paragraph, index) in paragraphs"
						:key="index"
						class="reader__paragraph"
					>
						{{ paragraph }}
					</p>
				</article>

				<nav
					v-if="pageCount > 1"
					class="reader__pagination"
					aria-label="Страницы файла"
				>
					<BaseButton
						variant="outline"
						type="button"
						:disabled="page === 0"
						@click="turnPage(page - 1, $event)"
					>
						Назад
					</BaseButton>

					<span role="status">Страница {{ page + 1 }} из {{ pageCount }}</span>

					<BaseButton
						variant="outline"
						type="button"
						:disabled="page + 1 === pageCount"
						@click="turnPage(page + 1, $event)"
					>
						Дальше
					</BaseButton>
				</nav>
			</div>

			<div
				v-if="catalogWork"
				class="reader__back"
			>
				<BaseButton
					as-child
					variant="outline"
				>
					<NuxtLink to="/catalog">К каталогу</NuxtLink>
				</BaseButton>
			</div>
		</template>

		<template v-else>
			<p v-if="status === 'pending'">Загружаем текст…</p>

			<p v-else-if="catalogWork">
				Не удалось загрузить текст. Вернитесь в каталог и попробуйте снова.
			</p>

			<p v-else-if="route.params.id">
				Текст не найден. Выберите произведение в каталоге на главной.
			</p>

			<p v-else>Откройте файл или вставьте свой текст.</p>

			<NuxtLink
				v-if="route.params.id"
				to="/catalog"
			>
				К каталогу
			</NuxtLink>
		</template>
	</section>
</template>

<style scoped>
	.reader {
		display: grid;
		grid-template:
			'heading sidebar' max-content
			'article sidebar' max-content
			'back sidebar' minmax(max-content, 1fr)
			/ minmax(0, 1fr) 20.5rem;
		align-items: start;
		max-inline-size: 60rem;
		margin-inline: auto;
		padding: var(--space-6) var(--space-4);
		gap: var(--space-4) var(--space-6);
	}

	.reader__heading {
		grid-area: heading;
	}

	.reader__title {
		font-size: var(--text-xl);
		line-height: var(--line-height-heading);
	}

	.reader__author {
		color: var(--text-muted);
	}

	.reader__sidebar {
		display: grid;
		grid-area: sidebar;
		gap: var(--space-3);
		min-inline-size: 0;
		container-type: inline-size;
	}

	.reader__file {
		display: grid;
		grid-column: 2;
		grid-row: 1;
		gap: var(--space-2);
		min-inline-size: 0;
	}

	.reader__tools {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
		gap: var(--space-1);
		min-inline-size: 0;
		padding: var(--space-2);
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface);
	}

	.reader__settings {
		min-inline-size: 0;
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface);
	}

	.reader__setup {
		justify-content: center;
		inline-size: 100%;
		color: var(--text);
		text-align: center;
	}

	.reader__draft-option {
		grid-column: 1;
		grid-row: 1;
		min-inline-size: 0;
	}

	.reader__draft-trigger {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		inline-size: 100%;
		padding: var(--space-2) var(--reader-tool-inset, var(--space-2));
		color: var(--text);
		font-weight: var(--font-weight-bold);
		line-height: var(--line-height-body);
		text-align: start;
		cursor: pointer;
	}

	.reader__draft-hint {
		display: block;
		padding-inline: var(--reader-tool-inset, var(--space-2));
		color: var(--text-muted);
		font-size: var(--text-xs);
	}

	.reader__draft-trigger:hover {
		background: var(--surface-hover);
	}

	.reader__draft-trigger:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	.reader__draft-form {
		display: grid;
		grid-column: 1 / -1;
		grid-row: 2;
		gap: var(--space-2);
		padding: var(--space-2);
	}

	.reader__summary {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-2);
		min-block-size: 2.75rem;
		inline-size: 100%;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-panel);
		color: var(--text);
		font-weight: var(--font-weight-bold);
		text-align: start;
	}

	.reader__summary:hover {
		background: var(--surface-hover);
	}

	.reader__summary:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	.reader__settings-icon,
	.reader__chevron {
		color: var(--accent);
	}

	.reader__summary[data-state='open'] .reader__chevron {
		transform: rotate(180deg);
	}

	.reader__controls {
		display: grid;
		gap: var(--space-2);
		margin-inline: var(--space-3);
		padding-block: var(--space-3);
		border-block-start: 1px solid var(--border);
	}

	@media (prefers-reduced-motion: no-preference) {
		.reader__summary {
			transition: background-color 240ms ease;
		}

		.reader__chevron {
			transition: transform 260ms ease;
		}

		.reader__settings-content[data-state='open'] {
			animation: reader-settings-open 340ms cubic-bezier(0.2, 0.65, 0.3, 1);
		}

		.reader__settings-content[data-state='closed'] {
			animation: reader-settings-close 160ms ease-in;
		}
	}

	@keyframes reader-settings-open {
		from {
			block-size: 0;
			overflow: clip;
		}

		to {
			block-size: var(--reka-collapsible-content-height);
			overflow: clip;
		}
	}

	@keyframes reader-settings-close {
		from {
			block-size: var(--reka-collapsible-content-height);
			overflow: clip;
		}

		to {
			block-size: 0;
			overflow: clip;
		}
	}

	.reader__width {
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		border: 0;
		font-size: var(--text-sm);
	}

	.reader__width legend {
		padding: 0;
	}

	.reader__width-options {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--space-4);
		margin-block-start: var(--space-1);
	}

	.reader__width-choice {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-block-size: 2.5rem;
		cursor: pointer;
	}

	.reader__width-choice input {
		appearance: none;
		block-size: 1.1rem;
		inline-size: 1.1rem;
		margin: 0;
		border: 1px solid var(--control-border);
		border-radius: 50%;
		background: var(--surface);
		box-shadow: inset 0 0 0 0 var(--accent);
		forced-color-adjust: auto;
	}

	.reader__width-choice input:checked {
		border-color: var(--accent);
		box-shadow: inset 0 0 0 0.3rem var(--accent);
	}

	.reader__width-choice:hover span {
		color: var(--accent);
	}

	.reader__width-choice input:checked + span {
		color: var(--accent);
		font-weight: var(--font-weight-bold);
	}

	.reader__width-choice input:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: no-preference) {
		.reader__width-choice input {
			transition:
				border-color 180ms ease-out,
				box-shadow 180ms ease-out;
		}

		.reader__width-choice span {
			transition: color 180ms ease-out;
		}
	}

	@media (forced-colors: active) {
		.reader__width-choice input {
			appearance: auto;
		}
	}

	.reader__content {
		grid-area: article;
		min-inline-size: 0;
	}

	.reader__article {
		max-inline-size: var(--reader-width);
		font-size: var(--reader-size);
		letter-spacing: var(--reader-letter-spacing);
		line-height: var(--reader-leading);
		overflow-wrap: anywhere;
		white-space: pre-wrap;
	}

	.reader__paragraph + .reader__paragraph {
		margin-block-start: 1em;
	}

	.reader__pagination {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		margin-block-start: var(--space-4);
	}

	.reader__back {
		display: flex;
		grid-area: back;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
	}

	.reader--empty {
		grid-template: none / minmax(0, 1fr);
	}

	.reader--empty .reader__heading,
	.reader--empty .reader__sidebar {
		grid-area: auto;
	}

	@media (width > 70rem) {
		:global(html:has(.reader)) {
			overflow-y: scroll;
		}
	}

	@media (width <= 70rem) {
		.reader {
			grid-template: 'heading' 'sidebar' 'article' 'back' / minmax(0, 1fr);
		}

		.reader--empty {
			grid-template-areas: none;
		}
	}

	@container (18.5rem <= inline-size < 19.5rem) {
		.reader__tools {
			--reader-tool-inset: var(--space-1);
		}
	}

	@container (inline-size < 18.5rem) {
		.reader__tools {
			grid-template-columns: minmax(0, 1fr);
		}

		.reader__draft-form,
		.reader__file {
			grid-area: auto;
		}
	}

	@media (width <= 42rem) {
		.reader__width {
			display: none;
		}

		.reader__article {
			max-inline-size: none;
		}
	}
</style>
