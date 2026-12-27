<script setup lang="ts">
	import { useLayoutViewport } from '@/common/composables/useLayoutViewport'
	import audiencePhoto from '@/common/images/audience-reading.jpg'
	import BaseButton from '@/common/ui/BaseButton.vue'

	const heading = useTemplateRef('heading')
	const viewport = useLayoutViewport()

	useHead({ title: 'Кому подойдёт читалка — Reeds' })

	onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
	<article
		class="about"
		:class="{ 'about--mobile': viewport.isMobile }"
	>
		<header class="about__hero">
			<div>
				<h1
					ref="heading"
					class="about__title"
					tabindex="-1"
				>
					Для кого Reeds
				</h1>

				<p class="about__intro">
					Если мелкие буквы, тесные строки или слишком широкие абзацы мешают
					читать с экрана, в Reeds можно настроить отображение книги, статьи или
					учебника под себя.
				</p>
			</div>

			<img
				class="about__photo"
				:src="audiencePhoto"
				alt=""
				width="1200"
				height="800"
				fetchpriority="high"
			/>
		</header>

		<section aria-labelledby="reading-scenarios">
			<h2
				id="reading-scenarios"
				class="about__section-title"
			>
				Что можно настроить
			</h2>

			<div class="about__scenarios">
				<section class="about__scenario">
					<h3 class="about__heading">При дислексии</h3>

					<p>
						Если буквы сливаются, попробуйте увеличить расстояние между ними.
						Если трудно перейти на следующую строку, отдельно увеличьте
						межстрочный интервал.
					</p>

					<p
						class="about__sample about__sample--spacing"
						aria-hidden="true"
					>
						<span>
							Становилось тихо.
							<br />
							За окном стемнело.
						</span>
					</p>
				</section>

				<section class="about__scenario">
					<h3 class="about__heading">При слабом зрении</h3>

					<p>
						Если мелкий шрифт трудно различить, увеличьте размер текста в
						читалке. Его можно менять на ходу, пока не найдёте удобный размер.
					</p>

					<p
						class="about__sample about__sample--large"
						aria-hidden="true"
					>
						Тихий вечер.
					</p>
				</section>

				<section class="about__scenario">
					<h3 class="about__heading">Когда трудно сосредоточиться</h3>

					<p>
						Если легко потерять место в длинной строке, выберите узкую строку в
						настройках на широком экране. Так в каждой строке будет меньше слов.
					</p>

					<p
						class="about__sample about__sample--narrow"
						aria-hidden="true"
					>
						<span>В сумерках над рекой зажглись первые огни.</span>
					</p>
				</section>
			</div>
		</section>

		<section
			class="about__start"
			aria-labelledby="try-reading"
		>
			<div>
				<h2
					id="try-reading"
					class="about__section-title"
				>
					Попробуйте на знакомом тексте
				</h2>

				<p class="about__start-description">
					Поменяйте одну настройку и перечитайте пару строк. Удобный вариант
					сохранится в этом браузере и будет доступен в следующий раз.
				</p>
			</div>

			<div class="about__actions">
				<BaseButton as-child>
					<NuxtLink to="/catalog">Открыть библиотеку</NuxtLink>
				</BaseButton>

				<BaseButton
					as-child
					variant="outline"
				>
					<NuxtLink :to="{ path: '/read', query: { paste: '1' } }">
						Вставить свой текст
					</NuxtLink>
				</BaseButton>
			</div>
		</section>
	</article>
</template>

<style scoped>
	.about {
		display: grid;
		gap: clamp(var(--space-6), 6vw, 4.5rem);
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: var(--space-6) var(--space-4) calc(2 * var(--space-6));
	}

	.about__hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
		align-items: center;
		gap: clamp(var(--space-5), 5vw, 3.5rem);
	}

	.about__title {
		font-family: var(--font-family-display);
		font-size: clamp(2.5rem, 5vw, 4rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.04em;
		line-height: var(--line-height-heading);
	}

	.about__intro {
		max-inline-size: 38ch;
		margin-block-start: var(--space-3);
		color: var(--text-muted);
	}

	.about__photo {
		block-size: auto;
		inline-size: 100%;
		border-radius: var(--radius-panel);
		background: var(--surface-hover);
	}

	.about__section-title {
		font-family: var(--font-family-display);
		font-size: clamp(1.75rem, 3.4vw, 2.5rem);
		font-weight: var(--font-weight-regular);
		letter-spacing: -0.035em;
		line-height: var(--line-height-heading);
	}

	.about__scenarios {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 17.5rem), 1fr));
		gap: var(--space-4);
		margin-block-start: var(--space-4);
	}

	.about__scenario {
		display: grid;
		grid-template-rows: auto 1fr auto;
		gap: var(--space-3);
		padding: var(--space-4);
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface);
		color: var(--text-muted);
	}

	.about__heading {
		color: var(--text);
		font-family: var(--font-family-display);
		font-size: clamp(var(--text-lg), 2.2vw, var(--text-xl));
		font-weight: var(--font-weight-regular);
		line-height: var(--line-height-heading);
	}

	.about__sample {
		display: grid;
		align-content: center;
		min-block-size: 5.5rem;
		padding: var(--space-3);
		border-radius: var(--radius-panel);
		background: var(--bg);
		color: var(--text);
		overflow-wrap: anywhere;
	}

	.about__sample--spacing {
		letter-spacing: 0.1em;
		line-height: 1.9;
	}

	.about__sample--large {
		font-size: var(--text-xl);
	}

	.about__sample--narrow span {
		max-inline-size: 15ch;
	}

	.about__start {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--space-4);
		padding: clamp(var(--space-4), 4vw, var(--space-6));
		border: 1px solid var(--border);
		border-radius: var(--radius-panel);
		background: var(--surface-hover);
	}

	.about__start-description {
		max-inline-size: 52ch;
		margin-block-start: var(--space-2);
		color: var(--text-muted);
	}

	.about__actions {
		display: grid;
		gap: var(--space-2);
	}

	.about--mobile .about__hero,
	.about--mobile .about__start {
		grid-template-columns: minmax(0, 1fr);
	}
</style>
