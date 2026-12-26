export const catalogGenres = [
	{ id: 'poetry', label: 'Поэзия' },
	{ id: 'fable', label: 'Басни' },
	{ id: 'tale', label: 'Сказки' },
	{ id: 'story', label: 'Рассказы' },
] as const

export type CatalogEditionId =
	'lermontov' | 'pushkin' | 'tolstoy-first' | 'tolstoy-second' | 'tyutchev'

export type CatalogGenre = (typeof catalogGenres)[number]['id']

export interface CatalogWork {
	author: string
	chapterHeadings?: readonly string[]
	description: string
	genre: CatalogGenre
	id: string
	source: string
	title: string
}

export const readingCatalog: CatalogWork[] = [
	{
		author: 'Михаил Лермонтов',
		description:
			'Ветеран рассказывает о Бородинском сражении и своих товарищах.',
		genre: 'poetry',
		id: 'borodino',
		source: 'https://ru.wikisource.org/wiki/Бородино_(Лермонтов)',
		title: 'Бородино',
	},
	{
		author: 'Михаил Лермонтов',
		description:
			'Одинокий парус в море и размышление о том, зачем искать бурю.',
		genre: 'poetry',
		id: 'parus',
		source: 'https://ru.wikisource.org/wiki/Парус_(Лермонтов)',
		title: 'Парус',
	},
	{
		author: 'Фёдор Тютчев',
		description:
			'Первый майский гром, дождь и весенний лес в стихотворении Тютчева.',
		genre: 'poetry',
		id: 'vesennyaya-groza',
		source: 'https://ru.wikisource.org/wiki/Весенняя_гроза_(Тютчев)',
		title: 'Весенняя гроза',
	},
	{
		author: 'Лев Толстой',
		description:
			'Короткая басня о том, как муравей и голубка помогли друг другу.',
		genre: 'fable',
		id: 'muravey-i-golubka',
		source: 'https://rvb.ru/tolstoy/01text/vol_10/01text/0036.htm',
		title: 'Муравей и голубка',
	},
	{
		author: 'Александр Пушкин',
		description: 'Лирическое прощание с человеком, которому желают счастья.',
		genre: 'poetry',
		id: 'ya-vas-lyubil',
		source:
			'https://ru.wikisource.org/wiki/Я_вас_любил:_любовь_ещё,_быть_может_(Пушкин)',
		title: 'Я вас любил',
	},
	{
		author: 'Александр Пушкин',
		description: 'Пленник видит молодого орла и мечтает вырваться на волю.',
		genre: 'poetry',
		id: 'uznik',
		source: 'https://ru.wikisource.org/wiki/Узник_(Пушкин)',
		title: 'Узник',
	},
	{
		author: 'Александр Пушкин',
		description: 'За окном бушует метель, а в старой избушке вспоминают песни.',
		genre: 'poetry',
		id: 'zimniy-vecher',
		source: 'https://ru.wikisource.org/wiki/Зимний_вечер_(Пушкин)',
		title: 'Зимний вечер',
	},
	{
		author: 'Михаил Лермонтов',
		description: 'Золотая тучка улетает, и старый утёс остаётся один.',
		genre: 'poetry',
		id: 'utyos',
		source: 'https://ru.wikisource.org/wiki/Утес_(Лермонтов)',
		title: 'Утёс',
	},
	{
		author: 'Фёдор Тютчев',
		description:
			'Несколько тихих дней после жатвы, когда осень только начинается.',
		genre: 'poetry',
		id: 'rannyaya-osen',
		source:
			'https://ru.wikisource.org/wiki/Есть_в_осени_первоначальной_(Тютчев)',
		title: 'Есть в осени первоначальной…',
	},
	{
		author: 'Лев Толстой',
		description: 'Черепаха завидует птицам и просит орла научить её летать.',
		genre: 'fable',
		id: 'cherepaha-i-oryol',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#ЧЕРЕПАХА_И_ОРЁЛ_(Басня)',
		title: 'Черепаха и орёл',
	},
	{
		author: 'Лев Толстой',
		description:
			'Маленькая мышь оказывается незаменимой, когда могучий лев попадает в беду.',
		genre: 'fable',
		id: 'lev-i-mysh',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#ЛЕВ_И_МЫШЬ_(Басня)',
		title: 'Лев и мышь',
	},
	{
		author: 'Лев Толстой',
		description:
			'Мальчик несколько раз зовёт на помощь ради шутки, пока опасность не становится настоящей.',
		genre: 'fable',
		id: 'lgun',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#ЛГУН_(Басня)',
		title: 'Лгун',
	},
	{
		author: 'Лев Толстой',
		description:
			'Лисица пытается достать виноград и находит утешение, когда ей это не удаётся.',
		genre: 'fable',
		id: 'lisica-i-vinograd',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#ЛИСИЦА_И_ВИНОГРАД_(Басня)',
		title: 'Лисица и виноград',
	},
	{
		author: 'Лев Толстой',
		description:
			'Сыновья ищут клад в винограднике и неожиданно находят ценность в своей работе.',
		genre: 'fable',
		id: 'sadovnik-i-synovya',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#САДОВНИК_И_СЫНОВЬЯ_(Басня)',
		title: 'Садовник и сыновья',
	},
	{
		author: 'Лев Толстой',
		description: 'Робкие зайцы узнают, что и их кто-то может испугаться.',
		genre: 'fable',
		id: 'zaycy-i-lyagushki',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#ЗАЙЦЫ_И_ЛЯГУШКИ_(Басня)',
		title: 'Зайцы и лягушки',
	},
	{
		author: 'Лев Толстой',
		description:
			'Отец на простом примере показывает сыновьям, зачем держаться вместе.',
		genre: 'fable',
		id: 'otec-i-synovya',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#ОТЕЦ_И_СЫНОВЬЯ_(Басня)',
		title: 'Отец и сыновья',
	},
	{
		author: 'Из собрания А. Н. Афанасьева',
		description:
			'Стрела Ивана-царевича попадает к лягушке, и царский сын узнаёт, кто она на самом деле.',
		genre: 'tale',
		id: 'carevna-lyagushka',
		source:
			'https://ru.wikisource.org/wiki/Народные_русские_сказки_(Афанасьев)/Царевна-лягушка#268%5B11%5D',
		title: 'Царевна-лягушка',
	},
	{
		author: 'Лев Толстой',
		description:
			'Девушка, когда-то бывшая мышью, ищет самого могущественного жениха.',
		genre: 'tale',
		id: 'mysh-devochka',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#МЫШЬ-ДЕВОЧКА_(Сказка)',
		title: 'Мышь-девочка',
	},
	{
		author: 'Лев Толстой',
		description:
			'Крошечный мальчик отправляется в поле и удивляет взрослых своей находчивостью.',
		genre: 'tale',
		id: 'lipunyushka',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#ЛИПУНЮШКА_(Сказка)',
		title: 'Липунюшка',
	},
	{
		author: 'Лев Толстой',
		description:
			'Правдивый визирь оказывается между царём и возмущёнными горожанами.',
		genre: 'tale',
		id: 'vizir-abdul',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#ВИЗИРЬ_АБДУЛ_(Сказка)',
		title: 'Визирь Абдул',
	},
	{
		author: 'Лев Толстой',
		description:
			'Самый маленький из братьев выручает семью благодаря смекалке.',
		genre: 'tale',
		id: 'malchik-s-palchik',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#МАЛЬЧИК_С_ПАЛЬЧИК_(Сказка)',
		title: 'Мальчик с пальчик',
	},
	{
		author: 'Лев Толстой',
		description:
			'Легенда о двух братьях, которые выбрали разные пути и стали реками.',
		genre: 'tale',
		id: 'shat-i-don',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#ШАТ_И_ДОН_(Сказка)',
		title: 'Шат и Дон',
	},
	{
		author: 'Лев Толстой',
		description: 'Две сестры-реки спорят, кто из них первой доберётся до моря.',
		genre: 'tale',
		id: 'volga-i-vazuza',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#ВОЛГА_И_ВАЗУЗА_(Сказка)',
		title: 'Волга и Вазуза',
	},
	{
		author: 'Лев Толстой',
		description:
			'Мачеха раз за разом изгоняет царевну, но звери, птицы и люди помогают ей вернуться.',
		genre: 'tale',
		id: 'zolotovolosaya-carevna',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#ЗОЛОТОВОЛОСАЯ_ЦАРЕВНА_(Сказка)',
		title: 'Золотоволосая царевна',
	},
	{
		author: 'Александр Куприн',
		chapterHeadings: ['I', 'II', 'III', 'IV', 'V', 'VI'],
		description:
			'Надя мечтает увидеть настоящего слона, и её отец придумывает, как устроить эту встречу.',
		genre: 'story',
		id: 'slon',
		source: 'https://ru.wikisource.org/wiki/Слон_(Куприн)',
		title: 'Слон',
	},
	{
		author: 'Лев Толстой',
		description:
			'Ваня тайком пробует сливу, и за обедом приходится объяснить, куда она пропала.',
		genre: 'story',
		id: 'kostochka',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#КОСТОЧКА_(Быль)',
		title: 'Косточка',
	},
	{
		author: 'Лев Толстой',
		description:
			'Дети берут котёнка на прогулку и пытаются спасти его от охотничьих собак.',
		genre: 'story',
		id: 'kotenok',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#КОТЕНОК_(Быль)',
		title: 'Котёнок',
	},
	{
		author: 'Лев Толстой',
		description:
			'Пожарный пёс Боб выносит из горящего дома неожиданную находку.',
		genre: 'story',
		id: 'pozharnye-sobaki',
		source:
			'https://ru.wikisource.org/wiki/Первая_русская_книга_для_чтения_(Толстой)#ПОЖАРНЫЕ_СОБАКИ_(Быль)',
		title: 'Пожарные собаки',
	},
	{
		author: 'Лев Толстой',
		description:
			'Две сестры возвращаются с грибами и встречают поезд на железной дороге.',
		genre: 'story',
		id: 'devochka-i-griby',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#ДЕВОЧКА_И_ГРИБЫ_(Быль)',
		title: 'Девочка и грибы',
	},
	{
		author: 'Лев Толстой',
		description:
			'Огромный камень мешает проезду, и прохожий предлагает простой способ убрать его.',
		genre: 'story',
		id: 'kak-muzhik-ubral-kamen',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#КАК_МУЖИК_УБРАЛ_КАМЕНЬ_(Быль)',
		title: 'Как мужик убрал камень',
	},
	{
		author: 'Лев Толстой',
		description:
			'Двое мальчиков купаются у корабля, когда к ним приближается акула.',
		genre: 'story',
		id: 'akula',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#АКУЛА_(Рассказ)',
		title: 'Акула',
	},
	{
		author: 'Лев Толстой',
		description: 'Ласточки обнаруживают, что их гнездо занял воробей.',
		genre: 'story',
		id: 'vorobey-i-lastochki',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#ВОРОБЕЙ_И_ЛАСТОЧКИ_(Рассказ)',
		title: 'Воробей и ласточки',
	},
	{
		author: 'Лев Толстой',
		description:
			'Наблюдатель видит, как взрослый волк учит волчонка нести добычу.',
		genre: 'story',
		id: 'kak-volki-uchat-detey',
		source:
			'https://ru.wikisource.org/wiki/Вторая_русская_книга_для_чтения_(Толстой)#КАК_ВОЛКИ_УЧАТ_СВОИХ_ДЕТЕЙ_(Рассказ)',
		title: 'Как волки учат своих детей',
	},
]
