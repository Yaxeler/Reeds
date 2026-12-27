import {
	catalogGenres,
	readingCatalog,
} from './app/modules/reader/constants/catalog'

export default defineNuxtConfig({
	compatibilityDate: '2025-07-15',

	// Только клиентский рендеринг, деплой статикой (nuxt generate)
	ssr: false,

	css: ['@/core/assets/styles/main.css'],

	devtools: { enabled: true },

	dir: {
		assets: '~~/app/core/assets',
		layouts: '~~/app/core/layouts',
	},

	plugins: ['@/core/plugins/readingSettings.client'],

	icon: {
		clientBundle: {
			scan: true,
		},
		provider: 'none',
	},

	imports: {
		dirs: [],
		scan: false,
	},

	modules: [
		'@nuxt/eslint',
		'@pinia/nuxt',
		'@nuxt/icon',
		(_options, nuxt) => {
			const { baseURL, head } = nuxt.options.app
			const links = (head.link ??= [])

			links.push({
				href: `${baseURL.replace(/\/$/, '')}/favicon.png`,
				rel: 'icon',
				sizes: '32x32',
				type: 'image/png',
			})
		},
	],

	nitro: {
		prerender: {
			routes: [
				'/about',
				'/catalog',
				...catalogGenres.map(({ id }) => `/catalog/${id}`),
				'/read',
				'/setup',
				...readingCatalog.map(({ id }) => `/read/${id}`),
			],
		},
	},
})
