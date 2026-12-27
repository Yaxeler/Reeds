<script setup lang="ts">
	import {
		CollapsibleContent,
		CollapsibleRoot,
		CollapsibleTrigger,
	} from 'reka-ui'

	import type { ReadingDocument, ReadingPosition } from '@/modules/reader'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import BaseTextarea from '@/common/ui/BaseTextarea.vue'
	import {
		exampleDocument,
		loadCatalogDocument,
		ReadingActionButton,
		readingCatalog,
		readingLineWidths,
		ReadingNumberControl,
		readingSettingLimits,
		readingStyle,
		splitReadingParagraphs,
		TextFilePicker,
		useReadingProgress,
		useReadingSession,
	} from '@/modules/reader'

	definePageMeta({
		key: (route) => {
			if (route.params.id) return route.path
			if (route.query.file === '1') return route.path + '?file=1'
			if (route.query.example === '1') return route.path + '?example=1'
			if (route.query.preview === '1') return route.path + '?preview=1'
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
		draft: personalDraft,
		fileDocument,
		fileStorageFailed,
		hasSavedFile,
		openDraft,
		openingDraft,
		previewDocument,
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
	const isExampleRoute =
		!route.params.id && !isFileRoute && route.query.example === '1'
	const isPreviewRoute =
		!route.params.id &&
		!isFileRoute &&
		!isExampleRoute &&
		route.query.preview === '1'
	const isPersonalRoute =
		!route.params.id && !isFileRoute && !isExampleRoute && !isPreviewRoute
	const draft = isPreviewRoute
		? ref(previewDocument.value?.text ?? '')
		: personalDraft
	const { data: catalogDocument, status } = await useAsyncData(
		() => `catalog-text:${catalogWork.value?.id ?? ''}`,
		() =>
			catalogWork.value
				? loadCatalogDocument(catalogWork.value)
				: Promise.resolve(null),
	)
	if (isFileRoute) await restoreOpenedFile()
	else if (isPersonalRoute) await restorePersonalDocument()
	const savedFileAvailable = ref(false)
	const document = computed<null | ReadingDocument>(() => {
		if (isFileRoute) return fileDocument.value
		if (isExampleRoute) return exampleDocument
		if (isPreviewRoute) return previewDocument.value
		if (isPersonalRoute) return pastedDocument.value
		return catalogDocument.value ?? null
	})
	const documentId = computed(() =>
		isPreviewRoute ? undefined : document.value?.id,
	)
	const article = useTemplateRef<HTMLElement>('article')
	const heading = useTemplateRef<HTMLElement>('heading')
	const pageCount = computed(() => document.value?.pageStarts?.length ?? 1)
	const { goToPage, page, progressStorageFailed } = useReadingProgress(
		documentId,
		article,
		pageCount,
		isPageReload,
		resolveSavedPosition,
	)
	const hasChapters = computed(() =>
		Boolean(catalogDocument.value?.chapterParagraphStarts),
	)
	const settingsOpen = ref(false)
	const draftOpen = ref(false)
	const pageAnimation = shallowRef<Animation>()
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
		const paragraphs = splitReadingParagraphs(text)
		return hasChapters.value ? paragraphs.slice(1) : paragraphs
	})
	const readerStyle = computed(() => readingStyle(settings.value))
	const setupLocation = computed(() => {
		let returnTo = route.path.replace(/\/$/u, '')
		if (isFileRoute) {
			returnTo += '?file=1'
		} else if (isExampleRoute) {
			returnTo += '?example=1'
		} else if (isPreviewRoute) {
			returnTo += '?preview=1'
		}
		return { path: '/setup', query: { returnTo } }
	})

	useHead(() => ({ title: `${document.value?.title ?? 'Читалка'} — Reeds` }))

	function resolveSavedPosition(position: ReadingPosition): ReadingPosition {
		const starts = catalogDocument.value?.chapterParagraphStarts
		if (!starts || position.page) return position
		const chapter = starts.findLastIndex((start) => start <= position.paragraph)
		const start = starts[chapter]
		if (!start) return position
		return { ...position, page: chapter, paragraph: position.paragraph - start }
	}

	async function submitDraft() {
		if (!draft.value.trim() || openingDraft.value) return
		await openDraft(draft.value)
		if (!isPersonalRoute) return
		draftOpen.value = false
		heading.value?.focus({ preventScroll: true })
	}

	watch(draftOpen, (open) => {
		if (open && !isPreviewRoute && !draft.value) void restorePersonalDocument()
	})

	async function turnPage(next: number, event: MouseEvent) {
		const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
		const mobile = matchMedia(
			'(width <= 42rem), (hover: none) and (pointer: coarse)',
		).matches
		const direction = next > page.value ? 1 : -1
		if (!(await goToPage(next, mobile && !reducedMotion))) return
		if (event.detail === 0) heading.value?.focus({ preventScroll: true })

		pageAnimation.value?.cancel()
		if (mobile || reducedMotion) return
		pageAnimation.value = article.value?.animate(
			[
				{ opacity: 0.55, transform: `translateX(${12 * direction}px)` },
				{ opacity: 1, transform: 'translateX(0)' },
			],
			{ duration: 240, easing: 'ease-out' },
		)
	}

	onBeforeUnmount(() => pageAnimation.value?.cancel())

	onMounted(() => {
		if (!isFileRoute && !fileDocument.value) {
			void hasSavedFile().then((exists) => {
				savedFileAvailable.value = exists
			})
		}
		if (isPreviewRoute || !document.value) {
			window.scrollTo({ behavior: 'instant', top: 0 })
		}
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

				<CollapsibleContent class="reader__collapsible-content">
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

			<CollapsibleRoot
				v-model:open="draftOpen"
				class="reader__tools"
			>
				<CollapsibleTrigger
					as-child
					class="reader__draft-trigger"
				>
					<ReadingActionButton
						description="Книга или статья"
						label="Вставить текст"
					/>
				</CollapsibleTrigger>

				<CollapsibleContent
					class="reader__collapsible-content reader__draft-content"
					:inert="!draftOpen"
				>
					<form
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
							{{ isPreviewRoute ? 'Сохранить текст' : 'Начать чтение' }}
						</BaseButton>
					</form>
				</CollapsibleContent>

				<div class="reader__file">
					<TextFilePicker />

					<NuxtLink
						v-if="!isFileRoute && (fileDocument || savedFileAvailable)"
						:to="{ path: '/read', query: { file: '1' } }"
					>
						Последний открытый файл
					</NuxtLink>
				</div>
			</CollapsibleRoot>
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
					Не удалось сохранить текст. Он доступен до перезагрузки страницы.
				</p>

				<p
					v-else-if="progressStorageFailed"
					role="status"
				>
					Не удалось сохранить место чтения.
				</p>

				<article
					:key="document.id"
					ref="article"
					class="reader__article"
					:style="readerStyle"
					aria-label="Текст для чтения"
				>
					<h2
						v-if="hasChapters"
						class="reader__chapter-title"
					>
						Глава {{ page + 1 }}
					</h2>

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
					:aria-label="hasChapters ? 'Главы произведения' : 'Страницы файла'"
				>
					<BaseButton
						variant="icon"
						type="button"
						:aria-label="
							hasChapters ? 'Предыдущая глава' : 'Предыдущая страница'
						"
						:disabled="page === 0"
						@click="turnPage(page - 1, $event)"
					>
						<Icon
							name="lucide:arrow-left"
							mode="svg"
							aria-hidden="true"
						/>
					</BaseButton>

					<span role="status">
						<span class="reader__pagination-kind">
							{{ hasChapters ? 'Глава' : 'Страница' }}
						</span>
						{{ page + 1 }} из {{ pageCount }}
					</span>

					<BaseButton
						variant="icon"
						type="button"
						:aria-label="hasChapters ? 'Следующая глава' : 'Следующая страница'"
						:disabled="page + 1 === pageCount"
						@click="turnPage(page + 1, $event)"
					>
						<Icon
							name="lucide:arrow-right"
							mode="svg"
							aria-hidden="true"
						/>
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

	.reader__draft-trigger {
		grid-column: 1;
		grid-row: 1;
		min-inline-size: 0;
	}

	.reader__draft-content {
		grid-column: 1 / -1;
		grid-row: 2;
	}

	.reader__draft-form {
		display: grid;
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

		.reader__collapsible-content[data-state='open'] {
			animation: reader-panel-open 340ms cubic-bezier(0.2, 0.65, 0.3, 1);
		}

		.reader__collapsible-content[data-state='closed'] {
			animation: reader-panel-close 160ms ease-in;
		}
	}

	@keyframes reader-panel-open {
		from {
			block-size: 0;
			overflow: clip;
		}

		to {
			block-size: var(--reka-collapsible-content-height);
			overflow: clip;
		}
	}

	@keyframes reader-panel-close {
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

	.reader__chapter-title {
		margin-block-end: var(--space-3);
		font-family: var(--font-family-display);
		font-size: var(--text-lg);
		line-height: var(--line-height-heading);
	}

	.reader__pagination {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		max-inline-size: var(--reader-width);
		margin-block-start: var(--space-4);
		font-variant-numeric: tabular-nums;
	}

	.reader__pagination-kind {
		position: absolute;
		block-size: 1px;
		inline-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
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

		.reader__sidebar {
			gap: var(--space-4);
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

		.reader__draft-content,
		.reader__file {
			grid-area: auto;
		}
	}

	@media (width <= 42rem) {
		.reader__width {
			display: none;
		}

		.reader__article,
		.reader__pagination {
			max-inline-size: none;
		}
	}
</style>
