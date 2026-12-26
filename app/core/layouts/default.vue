<script setup lang="ts">
	type Theme = 'dark' | 'light' | 'system'

	const storageKey = 'reeds-theme'
	const theme = ref<Theme>('system')
	const systemPreference = matchMedia('(prefers-color-scheme: dark)')
	const systemDark = ref(systemPreference.matches)
	const isDark = computed(
		() =>
			theme.value === 'dark' || (theme.value === 'system' && systemDark.value),
	)

	function applyTheme(value: Theme) {
		document.documentElement.classList.toggle('light', value === 'light')
		document.documentElement.classList.toggle('dark', value === 'dark')
	}

	function updateSystemPreference(event: MediaQueryListEvent) {
		systemDark.value = event.matches
	}

	onMounted(() =>
		systemPreference.addEventListener('change', updateSystemPreference),
	)
	onBeforeUnmount(() =>
		systemPreference.removeEventListener('change', updateSystemPreference),
	)

	let savedTheme: null | string = null
	try {
		savedTheme = localStorage.getItem(storageKey)
	} catch {
		savedTheme = null
	}

	if (savedTheme === 'light' || savedTheme === 'dark') {
		theme.value = savedTheme
		applyTheme(savedTheme)
	}

	function toggleTheme() {
		const value = isDark.value ? 'light' : 'dark'
		theme.value = value

		if (
			document.startViewTransition &&
			!matchMedia('(prefers-reduced-motion: reduce)').matches
		) {
			document.startViewTransition(() => applyTheme(value))
		} else {
			applyTheme(value)
		}

		try {
			localStorage.setItem(storageKey, value)
		} catch {
			return
		}
	}
</script>

<template>
	<a
		class="layout-skip"
		href="#main-content"
	>
		Перейти к содержимому
	</a>

	<header class="layout-header">
		<NuxtLink
			class="layout-header__brand"
			to="/"
		>
			<span class="layout-header__mark">
				<Icon
					name="lucide:book-open"
					mode="svg"
					aria-hidden="true"
				/>
			</span>
			Reeds
		</NuxtLink>

		<nav
			class="layout-header__nav"
			aria-label="Основная навигация"
		>
			<NuxtLink to="/catalog">Каталог</NuxtLink>
		</nav>

		<button
			class="layout-header__theme"
			:class="{ 'layout-header__theme--dark': isDark }"
			:aria-pressed="isDark"
			aria-label="Тёмная тема"
			type="button"
			@click="toggleTheme"
		>
			<Icon
				class="layout-header__sun"
				name="lucide:sun"
				mode="svg"
				aria-hidden="true"
			/>

			<Icon
				class="layout-header__moon"
				name="lucide:moon"
				mode="svg"
				aria-hidden="true"
			/>
		</button>
	</header>

	<main
		id="main-content"
		tabindex="-1"
	>
		<slot></slot>
	</main>
</template>

<style scoped>
	.layout-skip {
		position: fixed;
		z-index: 1;
		inset-block-start: var(--space-2);
		inset-inline-start: var(--space-2);
		padding: var(--space-2) var(--space-3);
		border: 1px solid var(--control-border);
		border-radius: var(--radius-panel);
		background: var(--surface);
	}

	.layout-skip:not(:focus) {
		clip-path: inset(100%);
	}

	.layout-header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: var(--space-3) var(--space-4);
		border-block-end: 1px solid var(--border);
	}

	.layout-header__brand {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-block-size: 44px;
		margin-inline-end: auto;
		font-family: var(--font-family-display);
		font-size: var(--text-xl);
		font-weight: var(--font-weight-bold);
		letter-spacing: -0.07em;
		line-height: 1;
		text-decoration: none;
	}

	.layout-header__mark {
		display: grid;
		block-size: 1.8rem;
		inline-size: 1.8rem;
		border-radius: 50%;
		background: var(--accent);
		color: var(--on-accent);
		font-size: 1rem;
		place-items: center;
	}

	.layout-header__nav a {
		display: flex;
		position: relative;
		align-items: center;
		min-block-size: 44px;
		background-image: linear-gradient(currentColor, currentColor);
		background-repeat: no-repeat;
		background-position: center bottom;
		background-size: 0 1px;
		color: var(--text);
		font-size: var(--text-sm);
		font-weight: 600;
		text-decoration: none;
	}

	.layout-header__nav a:hover,
	.layout-header__nav a[aria-current='page'] {
		background-size: 100% 1px;
		color: var(--accent);
	}

	.layout-header__brand:focus-visible,
	.layout-header__nav a:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 4px;
	}

	.layout-header__theme {
		display: grid;
		block-size: max(44px, 2.5rem);
		inline-size: max(44px, 2.5rem);
		border: 1px solid var(--control-border);
		border-radius: 50%;
		background: var(--icon-control-bg);
		color: var(--accent);
		place-items: center;
	}

	.layout-header__theme:hover {
		border-color: var(--accent);
		background: var(--surface-hover);
	}

	.layout-header__theme:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}

	.layout-header__sun,
	.layout-header__moon {
		grid-area: 1 / 1;
		color: var(--accent);
		font-size: var(--text-lg);
	}

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.layout-header__brand {
			transition: transform 180ms ease-out;
		}

		.layout-header__brand:hover {
			transform: scale(var(--hover-scale));
		}

		.layout-header__nav a {
			transition:
				background-size 240ms ease-out,
				color 180ms ease-out;
		}

		.layout-header__theme {
			transition:
				background-color 180ms ease-out,
				border-color 180ms ease-out,
				transform 180ms ease-out;
		}

		.layout-header__theme:hover {
			transform: scale(var(--hover-scale));
		}

		.layout-header__sun,
		.layout-header__moon {
			transition:
				opacity 240ms ease,
				transform 240ms ease;
		}
	}

	.layout-header__moon,
	.layout-header__theme--dark .layout-header__sun {
		transform: scale(0.75);
		opacity: 0;
	}

	.layout-header__theme--dark .layout-header__moon {
		transform: none;
		opacity: 1;
	}
</style>
