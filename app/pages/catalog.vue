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
		<h1 class="library__title">Каталог для чтения</h1>

		<nav
			class="library__navigation"
			aria-label="Жанры"
		>
			<a
				v-for="genre in sections"
				:key="genre.id"
				:href="`#${genre.id}`"
			>
				{{ genre.label }}
			</a>
		</nav>

		<section
			v-for="genre in sections"
			:key="genre.id"
			:aria-labelledby="genre.id"
			class="library__section"
		>
			<h2
				:id="genre.id"
				class="library__heading"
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
	</div>
</template>

<style scoped>
	.library {
		max-inline-size: 60rem;
		margin-inline: auto;
		padding: var(--space-6) var(--space-4);
	}

	.library__title,
	.library__heading {
		font-size: var(--text-xl);
		line-height: var(--line-height-heading);
	}

	.library__navigation {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2) var(--space-4);
		margin-block: var(--space-4);
	}

	.library__section {
		margin-block-start: var(--space-6);
	}

	.library__list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: var(--space-4);
		margin: var(--space-3) 0 0;
		padding: 0;
		list-style: none;
	}
</style>
