<script setup lang="ts">
	import type { CatalogWork } from '@/modules/reader/constants/catalog'

	import { catalogGenres } from '@/modules/reader/constants/catalog'
	import { catalogCovers } from '@/modules/reader/constants/catalogCovers'

	const props = defineProps<{
		compact?: boolean
		tabindex?: number
		work: CatalogWork
	}>()

	const titleId = useId()
	const authorId = useId()
	const cover = computed(() => catalogCovers.get(props.work.id))
	const genreLabel = computed(
		() => catalogGenres.find(({ id }) => id === props.work.genre)?.label,
	)
</script>

<template>
	<article class="catalog-card">
		<NuxtLink
			class="catalog-card__link"
			:aria-labelledby="titleId"
			:aria-describedby="authorId"
			:tabindex="tabindex"
			:to="`/read/${work.id}`"
		>
			<div
				class="catalog-card__cover"
				:class="`catalog-card__cover--${work.genre}`"
			>
				<img
					v-if="cover"
					class="catalog-card__photo"
					:src="cover"
					alt=""
					decoding="async"
					loading="lazy"
				/>
			</div>

			<div class="catalog-card__details">
				<p class="catalog-card__genre">{{ genreLabel }}</p>

				<h3
					:id="titleId"
					class="catalog-card__title"
				>
					<span class="catalog-card__title-text">{{ work.title }}</span>
				</h3>

				<div class="catalog-card__byline">
					<p
						:id="authorId"
						class="catalog-card__author"
					>
						{{ work.author }}
					</p>

					<Icon
						class="catalog-card__arrow"
						name="lucide:arrow-up-right"
						mode="svg"
						aria-hidden="true"
					/>
				</div>

				<p
					v-if="!compact"
					class="catalog-card__description"
				>
					{{ work.description }}
				</p>
			</div>
		</NuxtLink>
	</article>
</template>

<style scoped>
	.catalog-card {
		block-size: 100%;
	}

	.catalog-card__link {
		display: flex;
		flex-direction: column;
		block-size: 100%;
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface);
		color: var(--text);
		text-decoration: none;
	}

	.catalog-card__link:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.catalog-card__cover {
		display: grid;
		aspect-ratio: 1.2;
		padding: var(--space-3);
		overflow: hidden;
		border-start-start-radius: calc(var(--radius-panel) - 1px);
		border-start-end-radius: calc(var(--radius-panel) - 1px);
		background: var(--cover-bg);
		place-items: center;
	}

	.catalog-card__cover--poetry {
		--cover-bg: light-dark(#e6ddc9, #43382a);
	}

	.catalog-card__cover--fable {
		--cover-bg: light-dark(#eddbbf, #493627);
	}

	.catalog-card__cover--tale {
		--cover-bg: light-dark(#e5d5c7, #45352b);
	}

	.catalog-card__cover--story {
		--cover-bg: light-dark(#e7d8c8, #44372e);
	}

	.catalog-card__photo {
		block-size: 100%;
		min-block-size: 0;
		max-inline-size: 100%;
		border-radius: 2px 3px 3px 2px;
		box-shadow: 3px 6px 12px #242b2660;
		object-fit: contain;
	}

	.catalog-card__details {
		display: grid;
		flex: 1;
		align-content: start;
		gap: var(--space-1);
		min-inline-size: 0;
		padding: var(--space-3);
		overflow-wrap: anywhere;
	}

	.catalog-card__genre,
	.catalog-card__author {
		color: var(--text-muted);
		font-size: var(--text-sm);
	}

	.catalog-card__genre {
		color: var(--accent);
		font-weight: 600;
	}

	.catalog-card__title {
		font-family: var(--font-family-display);
		font-size: var(--text-lg);
		line-height: var(--line-height-heading);
	}

	.catalog-card__title-text {
		padding-block-end: 0.08em;
		background-image: linear-gradient(currentColor, currentColor);
		background-repeat: no-repeat;
		background-position: left bottom;
		background-size: 0% 1px;
		box-decoration-break: clone;
	}

	@media (hover: hover) {
		.catalog-card__link:hover {
			border-color: var(--control-border);
		}

		.catalog-card__link:hover .catalog-card__title-text {
			background-size: 100% 1px;
			color: var(--accent);
		}
	}

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.catalog-card__link {
			transition: border-color 220ms ease-out;
		}

		.catalog-card__title-text {
			transition:
				background-size 280ms ease-out,
				color 180ms ease-out;
		}
	}

	.catalog-card__link:focus-visible .catalog-card__title-text {
		transition: none;
		background-size: 0% 1px;
		color: var(--accent);
		text-decoration: underline;
		text-underline-offset: 0.15em;
	}

	.catalog-card__description {
		margin-block-start: var(--space-2);
	}

	.catalog-card__byline {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--space-1);
	}

	.catalog-card__arrow {
		flex: none;
		color: var(--accent);
	}
</style>
