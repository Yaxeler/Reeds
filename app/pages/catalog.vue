<script setup lang="ts">
	import { CatalogCard, catalogGenres, readingCatalog } from '@/modules/reader'

	const sections = catalogGenres.map((genre) => ({
		...genre,
		works: readingCatalog.filter((work) => work.genre === genre.id),
	}))

	useHead({ title: 'Каталог — Reeds' })
</script>

<template>
	<div class="library">
		<header class="library__intro">
			<h1 class="library__title">Каталог для чтения</h1>

			<p class="library__description">
				Выберите жанр или сразу откройте произведение в читалке.
			</p>

			<nav
				class="library__navigation"
				aria-label="Жанры"
			>
				<a
					v-for="genre in sections"
					:key="genre.id"
					class="library__genre"
					:href="`#${genre.id}`"
				>
					{{ genre.label }}
				</a>
			</nav>
		</header>

		<section
			v-for="genre in sections"
			:key="genre.id"
			:aria-labelledby="genre.id"
			class="library__section"
		>
			<h2
				:id="genre.id"
				class="library__heading"
				tabindex="-1"
			>
				{{ genre.label }}
			</h2>

			<ul class="library__list">
				<li
					v-for="work in genre.works"
					:key="work.id"
				>
					<CatalogCard :work="work" />
				</li>
			</ul>
		</section>

		<details class="library__sources">
			<summary>Об изображениях</summary>

			<p>Обложки специально созданы для Reeds с помощью ImageGen.</p>

			<p>
				<a
					href="https://unsplash.com/photos/an-open-book-and-two-cups-of-coffee-on-a-blanket-wGCiYkChdpg"
				>
					Фотография на главной — Kat von Wood, Unsplash
				</a>
			</p>
		</details>
	</div>
</template>

<style scoped>
	.library {
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: var(--space-6) var(--space-4) calc(2 * var(--space-6));
	}

	.library__title,
	.library__heading {
		font-family: var(--font-family-display);
		font-size: clamp(2rem, 4vw, 3rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.04em;
		line-height: var(--line-height-heading);
	}

	.library__title {
		font-size: clamp(2.5rem, 5vw, 4rem);
	}

	.library__description {
		max-inline-size: 55ch;
		margin-block-start: var(--space-3);
		color: var(--text-muted);
	}

	.library__navigation {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
		margin-block-start: var(--space-4);
	}

	.library__genre {
		display: inline-flex;
		position: relative;
		align-items: center;
		min-block-size: 44px;
		padding-inline: var(--space-3);
		border: 1px solid var(--control-border);
		border-radius: var(--radius-panel);
		background: var(--surface);
		font-weight: 600;
		text-decoration: none;
	}

	.library__genre:hover {
		background: var(--surface-hover);
	}

	.library__genre::after {
		content: '';
		position: absolute;
		block-size: 1px;
		transform: scaleX(0);
		transform-origin: center;
		background: currentColor;
		inset-block-end: 0.45rem;
		inset-inline: var(--space-3);
	}

	.library__genre:hover::after,
	.library__genre:focus-visible::after {
		transform: scaleX(1);
	}

	@media (prefers-reduced-motion: no-preference) {
		.library__genre::after {
			transition: transform 240ms ease-out;
		}
	}

	.library__genre:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}

	.library__section,
	.library__sources {
		margin-block-start: var(--space-6);
		padding-block-start: var(--space-4);
		border-block-start: 1px solid var(--border);
	}

	.library__heading {
		scroll-margin-block-start: var(--space-4);
	}

	.library__list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr));
		gap: var(--space-4);
		margin: var(--space-3) 0 0;
		padding: 0;
	}

	.library__list li::marker {
		color: transparent;
	}

	.library__sources summary {
		min-block-size: 44px;
		padding-block: var(--space-1);
		color: var(--accent);
		font-weight: 600;
		cursor: pointer;
	}

	.library__sources p + p {
		margin-block-start: var(--space-2);
	}
</style>
