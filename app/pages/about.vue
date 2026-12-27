<script setup lang="ts">
	import BaseButton from '@/common/ui/BaseButton.vue'

	const heading = useTemplateRef('heading')

	useHead({ title: 'Кому подойдёт читалка — Reeds' })

	onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
	<article class="about">
		<h1
			ref="heading"
			class="about__title"
			tabindex="-1"
		>
			Для кого Reeds
		</h1>

		<p class="about__intro">
			Reeds помогает подстроить отображение книги, статьи или учебника под себя.
			Вот что можно попробовать, если читать с экрана неудобно.
		</p>

		<div class="about__scenarios">
			<section class="about__scenario">
				<h2 class="about__heading">При дислексии</h2>

				<p>
					Если буквы или строки сливаются, попробуйте увеличить расстояние между
					ними.
				</p>
			</section>

			<section class="about__scenario">
				<h2 class="about__heading">При слабом зрении</h2>

				<p>
					Если мелкий шрифт трудно различить, увеличьте размер текста в читалке.
				</p>
			</section>

			<section class="about__scenario">
				<h2 class="about__heading">Когда трудно сосредоточиться</h2>

				<p>
					Если на широком экране вы теряете место в длинной строке, попробуйте
					сделать строки короче.
				</p>
			</section>
		</div>

		<BaseButton as-child>
			<NuxtLink to="/catalog">Открыть библиотеку</NuxtLink>
		</BaseButton>
	</article>
</template>

<style scoped>
	.about {
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: var(--space-6) var(--space-4) calc(2 * var(--space-6));
	}

	.about__title {
		font-family: var(--font-family-display);
		font-size: clamp(2.5rem, 5vw, 4rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.04em;
		line-height: var(--line-height-heading);
	}

	.about__intro {
		max-inline-size: 55ch;
		margin-block-start: var(--space-3);
		color: var(--text-muted);
	}

	.about__scenarios {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		gap: var(--space-4);
		margin-block: var(--space-6);
	}

	.about__scenario {
		display: grid;
		align-content: start;
		gap: var(--space-2);
		padding: var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface);
		color: var(--text-muted);
	}

	.about__heading {
		color: var(--text);
		font-family: var(--font-family-display);
		font-size: var(--text-xl);
		font-weight: var(--font-weight-regular);
		line-height: var(--line-height-heading);
	}
</style>
