<script setup lang="ts">
	import type { ReadingTableBlock } from '@/modules/reader/utils/readingFile'

	const props = defineProps<{ table: ReadingTableBlock }>()
	const sections = computed(() =>
		[
			{ cellTag: 'th', rows: props.table.headerRows, tag: 'thead' },
			{ cellTag: 'td', rows: props.table.rows, tag: 'tbody' },
		].filter(({ rows }) => rows.length),
	)
</script>

<template>
	<div
		class="reading-table"
		role="region"
		aria-label="Таблица из документа"
		tabindex="0"
	>
		<table class="reading-table__grid">
			<component
				:is="tag"
				v-for="{ cellTag, rows, tag } in sections"
				:key="tag"
			>
				<tr
					v-for="(row, rowIndex) in rows"
					:key="rowIndex"
				>
					<component
						:is="cellTag"
						v-for="(cell, cellIndex) in row"
						:key="cellIndex"
						class="reading-table__cell"
						:colspan="cell.colSpan"
						:rowspan="cell.rowSpan"
						:scope="cellTag === 'th' && cell.colSpan === 1 ? 'col' : undefined"
					>
						<template
							v-for="(block, index) in cell.blocks"
							:key="index"
						>
							<ReadingTable
								v-if="block.type === 'table'"
								:table="block"
							/>

							<p
								v-else
								class="reading-table__paragraph"
							>
								{{ block.text }}
							</p>
						</template>
					</component>
				</tr>
			</component>
		</table>
	</div>
</template>

<style scoped>
	.reading-table {
		max-inline-size: 100%;
		overflow-x: auto;
		overscroll-behavior-inline: contain;
	}

	.reading-table:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	.reading-table__grid {
		min-inline-size: 100%;
		border-collapse: collapse;
		text-align: start;
	}

	.reading-table__cell {
		min-inline-size: 7ch;
		padding: var(--space-2);
		border: 1px solid var(--control-border);
		vertical-align: top;
	}

	th.reading-table__cell {
		background: var(--surface-hover);
	}

	.reading-table__paragraph + .reading-table__paragraph {
		margin-block-start: 0.5em;
	}
</style>
