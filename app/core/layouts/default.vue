<script setup lang="ts">
	import {
		DropdownMenuContent,
		DropdownMenuItem,
		DropdownMenuPortal,
		DropdownMenuRoot,
		DropdownMenuTrigger,
	} from 'reka-ui'

	import BaseButton from '@/common/ui/BaseButton.vue'

	type Theme = 'dark' | 'light' | 'system'

	const navigationLinks = [
		{ label: 'Библиотека', to: '/catalog' },
		{ label: 'К чтению', to: '/read' },
		{ label: 'Для кого', to: '/about' },
	]
	const mobileViewport = matchMedia('(width <= 42rem)')
	const isMobile = ref(mobileViewport.matches)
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

	function updateViewport(event: MediaQueryListEvent) {
		isMobile.value = event.matches
	}

	onMounted(() => {
		systemPreference.addEventListener('change', updateSystemPreference)
		mobileViewport.addEventListener('change', updateViewport)
	})
	onBeforeUnmount(() => {
		systemPreference.removeEventListener('change', updateSystemPreference)
		mobileViewport.removeEventListener('change', updateViewport)
	})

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

	<header
		class="layout-header"
		:class="{ 'layout-header--mobile': isMobile }"
	>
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
			v-if="!isMobile"
			class="layout-header__nav"
			aria-label="Основная навигация"
		>
			<NuxtLink
				v-for="{ label, to } in navigationLinks"
				:key="to"
				:to="to"
			>
				{{ label }}
			</NuxtLink>
		</nav>

		<BaseButton
			class="layout-header__control"
			:class="{ 'layout-header__theme--dark': isDark }"
			:aria-pressed="isDark"
			aria-label="Тёмная тема"
			type="button"
			variant="icon"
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
		</BaseButton>

		<DropdownMenuRoot
			v-if="isMobile"
			:modal="false"
		>
			<DropdownMenuTrigger as-child>
				<BaseButton
					class="layout-header__control"
					aria-label="Основная навигация"
					type="button"
					variant="icon"
				>
					<Icon
						class="layout-header__menu-icon"
						name="lucide:menu"
						mode="svg"
						aria-hidden="true"
					/>
				</BaseButton>
			</DropdownMenuTrigger>

			<DropdownMenuPortal>
				<DropdownMenuContent
					class="layout-header__menu"
					align="end"
					:side-offset="8"
					:collision-padding="8"
				>
					<DropdownMenuItem
						v-for="{ label, to } in navigationLinks"
						:key="to"
						as-child
					>
						<NuxtLink
							class="layout-header__menu-link"
							:to="to"
						>
							{{ label }}
						</NuxtLink>
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenuPortal>
		</DropdownMenuRoot>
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
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: center;
		gap: var(--space-3);
		max-inline-size: 64rem;
		margin-inline: auto;
		padding: var(--space-3) var(--space-4);
		border-block-end: 1px solid var(--border);
	}

	.layout-header--mobile {
		grid-template-columns: minmax(0, 1fr) auto auto;
		gap: var(--space-2);
	}

	.layout-header__brand {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-block-size: 44px;
		justify-self: start;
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

	.layout-header__nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 clamp(var(--space-4), 5vw, var(--space-6));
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

	.layout-header .layout-header__control {
		display: grid;
		justify-self: end;
		place-items: center;
	}

	.layout-header__sun,
	.layout-header__moon,
	.layout-header__menu-icon {
		grid-area: 1 / 1;
		font-size: var(--text-lg);
	}

	:global(.layout-header__menu) {
		z-index: 2;
		min-inline-size: 10rem;
		padding: var(--space-1);
		border: 1px solid var(--control-border);
		border-radius: var(--radius-panel);
		background: var(--surface);
		box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 22%);
	}

	:global(.layout-header__menu[data-state='closed']) {
		pointer-events: none;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global(.layout-header__menu[data-state='open']) {
			transform-origin: var(--reka-dropdown-menu-content-transform-origin);
			animation: layout-menu-enter 180ms ease-out both;
		}

		:global(.layout-header__menu[data-state='closed']) {
			transform-origin: var(--reka-dropdown-menu-content-transform-origin);
			animation: layout-menu-exit 140ms ease-in both;
		}
	}

	@keyframes layout-menu-enter {
		from {
			transform: scale(0.96);
			opacity: 0;
		}

		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	@keyframes layout-menu-exit {
		from {
			transform: scale(1);
			opacity: 1;
		}

		to {
			transform: scale(0.96);
			opacity: 0;
		}
	}

	.layout-header__menu-link {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		padding-inline: var(--space-3);
		border-radius: calc(var(--radius-panel) - var(--space-1));
		color: var(--text);
		font-size: var(--text-sm);
		font-weight: 600;
		text-decoration: none;
	}

	.layout-header__menu-link[aria-current='page'] {
		color: var(--accent);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}

	.layout-header__menu-link[data-highlighted] {
		outline: 2px solid var(--accent);
		outline-offset: -2px;
		background: var(--surface-hover);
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
