<script setup lang="ts">
	import BaseButton from '@/common/ui/BaseButton.vue'
	import { CatalogCard, catalogGenres, readingCatalog } from '@/modules/reader'

	definePageMeta({
		key: (route) => route.path,
	})

	const route = useRoute()
	const genre = catalogGenres.find(({ id }) => id === route.params.genre)
	if (!genre) {
		throw createError({
			fatal: true,
			statusCode: 404,
			statusMessage: 'Жанр не найден',
		})
	}

	const works = readingCatalog.filter((work) => work.genre === genre.id)
	const heading = useTemplateRef('heading')

	useHead({ title: `${genre.label} — Библиотека Reeds` })

	onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
	<div class="genre-catalog">
		<BaseButton
			as-child
			variant="ghost"
		>
			<NuxtLink :to="{ hash: `#${genre.id}`, path: '/catalog' }">
				<Icon
					name="lucide:arrow-left"
					mode="svg"
					aria-hidden="true"
				/>
				К библиотеке
			</NuxtLink>
		</BaseButton>

		<h1
			ref="heading"
			class="genre-catalog__title"
			tabindex="-1"
		>
			{{ genre.label }}
		</h1>

		<ul class="genre-catalog__list">
			<li
				v-for="work in works"
				:key="work.id"
			>
				<CatalogCard
					:work="work"
					heading="h2"
					hide-genre
				/>
			</li>
		</ul>
	</div>
</template>

<style scoped>
	.genre-catalog {
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: var(--space-6) var(--space-4) calc(2 * var(--space-6));
	}

	.genre-catalog__title {
		margin-block-start: var(--space-3);
		font-family: var(--font-family-display);
		font-size: clamp(2.5rem, 5vw, 4rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.04em;
		line-height: var(--line-height-heading);
	}

	.genre-catalog__list {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr));
		gap: var(--space-4);
		margin-block-start: var(--space-4);
		padding: 0;
	}

	.genre-catalog__list li::marker {
		color: transparent;
	}
</style>
