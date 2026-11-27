<script setup lang="ts">
	import type { CatalogWork } from '@/modules/reader/constants/catalog'

	import BaseButton from '@/common/ui/BaseButton.vue'
	import { catalogGenres } from '@/modules/reader/constants/catalog'

	defineProps<{ work: CatalogWork }>()
</script>

<template>
	<article class="catalog-card">
		<div
			class="catalog-card__cover"
			:class="
				work.coverOffset === undefined
					? `catalog-card__cover--${work.genre}`
					: 'catalog-card__cover--illustrated'
			"
			:style="
				work.coverOffset === undefined
					? undefined
					: { '--cover-offset': `${work.coverOffset}%` }
			"
			aria-hidden="true"
		></div>

		<div class="catalog-card__details">
			<h3 class="catalog-card__title">{{ work.title }}</h3>

			<p class="catalog-card__author">
				{{ work.author }} ·
				{{ catalogGenres.find(({ id }) => id === work.genre)?.label }}
			</p>

			<p class="catalog-card__description">{{ work.description }}</p>

			<BaseButton
				as-child
				variant="outline"
			>
				<NuxtLink
					:aria-label="`Читать «${work.title}»`"
					:to="`/read/${work.id}`"
				>
					Читать
				</NuxtLink>
			</BaseButton>
		</div>
	</article>
</template>

<style scoped>
	.catalog-card {
		display: flex;
		flex-direction: column;
		block-size: 100%;
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface);
	}

	.catalog-card__cover {
		aspect-ratio: 2;
		border-start-start-radius: calc(var(--radius-panel) - 1px);
		border-start-end-radius: calc(var(--radius-panel) - 1px);
		background-color: var(--cover-paper, var(--surface-hover));
		background-image: repeating-linear-gradient(
			125deg,
			transparent 0 10%,
			var(--cover-print) 10% 11%,
			transparent 11% 17%,
			var(--cover-print) 17% 20%,
			transparent 20% 26%
		);
	}

	.catalog-card__cover--illustrated {
		background: var(--surface-hover) url('@/common/images/catalog-covers.jpg')
			var(--cover-offset) center / 300% auto no-repeat;
	}

	.catalog-card__cover--poetry {
		--cover-paper: light-dark(#d9e7e6, #263d3c);
		--cover-print: light-dark(#a4c6c3, #42605e);
	}

	.catalog-card__cover--fable {
		--cover-paper: light-dark(#eeded0, #49382f);
		--cover-print: light-dark(#d4af97, #725442);
	}

	.catalog-card__cover--tale {
		--cover-paper: light-dark(#ece3c6, #453b25);
		--cover-print: light-dark(#cfbb81, #655634);
	}

	.catalog-card__cover--story {
		--cover-paper: light-dark(#e1e7d3, #303c2c);
		--cover-print: light-dark(#bcc9a4, #4b5d43);
	}

	.catalog-card__details {
		display: grid;
		grid-template-rows: auto auto 1fr auto;
		flex: 1;
		padding: var(--space-4);
		justify-items: start;
		gap: var(--space-2);
	}

	.catalog-card__title {
		font-size: var(--text-lg);
		line-height: var(--line-height-heading);
		overflow-wrap: anywhere;
	}

	.catalog-card__author {
		color: var(--text-muted);
		font-size: var(--text-sm);
	}

	.catalog-card__description {
		margin-block-end: var(--space-2);
	}
</style>
