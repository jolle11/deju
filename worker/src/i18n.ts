const LOCALES = ['es', 'ca', 'en', 'fr', 'de', 'pt', 'nl', 'it', 'gl', 'eu'] as const
export type Locale = (typeof LOCALES)[number]

export function toLocale(value: string | undefined): Locale {
  return LOCALES.includes(value as Locale) ? (value as Locale) : 'es'
}

type Zone = 'fat-burning' | 'ketosis' | 'deep-ketosis'

type Texts = {
  hours: (h: number) => string
  elapsed: (h: number) => string
  remaining: (h: number) => string
  zones: Record<Zone, { title: string; body: string }>
  goalTitle: string
  goalBody: (h: number) => string
  nextTitle: string
  nextBody: (h: number) => string
}

/** Keep in sync with the app's src/lib/messages.ts zone wording. */
export const TEXTS: Record<Locale, Texts> = {
  es: {
    hours: (h) => `¡${h} horas de ayuno!`,
    elapsed: (h) => `Llevas ${h}h.`,
    remaining: (h) => `Te quedan ${h}h para tu objetivo.`,
    zones: {
      'fat-burning': {
        title: '🔥 Quema de grasa',
        body: 'La grasa ya es tu principal fuente de energía.',
      },
      ketosis: { title: '⚡ Cetosis', body: 'Tu hígado produce cetonas y se activa la autofagia.' },
      'deep-ketosis': {
        title: '🌌 Cetosis profunda',
        body: 'Ayuno prolongado: escucha a tu cuerpo.',
      },
    },
    goalTitle: '🎉 ¡Objetivo cumplido!',
    goalBody: (h) => `Has completado ${h}h de ayuno.`,
    nextTitle: '⏱️ Hora de ayunar',
    nextBody: (h) => `Tu ventana de comida de ${h}h ha terminado. ¿Empezamos?`,
  },
  ca: {
    hours: (h) => `${h} hores de dejuni!`,
    elapsed: (h) => `Portes ${h}h.`,
    remaining: (h) => `Et queden ${h}h per al teu objectiu.`,
    zones: {
      'fat-burning': {
        title: '🔥 Crema de greix',
        body: 'El greix ja és la teva principal font d’energia.',
      },
      ketosis: { title: '⚡ Cetosi', body: 'El fetge produeix cetones i s’activa l’autofàgia.' },
      'deep-ketosis': {
        title: '🌌 Cetosi profunda',
        body: 'Dejuni prolongat: escolta el teu cos.',
      },
    },
    goalTitle: '🎉 Objectiu assolit!',
    goalBody: (h) => `Has completat ${h}h de dejuni.`,
    nextTitle: '⏱️ Hora de dejunar',
    nextBody: (h) => `La teva finestra de menjar de ${h}h ha acabat. Comencem?`,
  },
  en: {
    hours: (h) => `${h} hours fasted!`,
    elapsed: (h) => `You're at ${h}h.`,
    remaining: (h) => `${h}h to go until your goal.`,
    zones: {
      'fat-burning': { title: '🔥 Fat burning', body: 'Fat is now your main source of energy.' },
      ketosis: {
        title: '⚡ Ketosis',
        body: 'Your liver is making ketones and autophagy kicks in.',
      },
      'deep-ketosis': { title: '🌌 Deep ketosis', body: 'Extended fast: listen to your body.' },
    },
    goalTitle: '🎉 Goal reached!',
    goalBody: (h) => `You completed a ${h}h fast.`,
    nextTitle: '⏱️ Time to fast',
    nextBody: (h) => `Your ${h}h eating window is over. Ready to start?`,
  },
  fr: {
    hours: (h) => `${h} heures de jeûne !`,
    elapsed: (h) => `Tu en es à ${h}h.`,
    remaining: (h) => `Plus que ${h}h avant ton objectif.`,
    zones: {
      'fat-burning': {
        title: '🔥 Combustion des graisses',
        body: 'Les graisses sont maintenant ta principale source d’énergie.',
      },
      ketosis: {
        title: '⚡ Cétose',
        body: 'Ton foie produit des cétones et l’autophagie s’active.',
      },
      'deep-ketosis': { title: '🌌 Cétose profonde', body: 'Jeûne prolongé : écoute ton corps.' },
    },
    goalTitle: '🎉 Objectif atteint !',
    goalBody: (h) => `Tu as terminé un jeûne de ${h}h.`,
    nextTitle: '⏱️ C’est l’heure de jeûner',
    nextBody: (h) => `Ta fenêtre alimentaire de ${h}h est terminée. On commence ?`,
  },
  de: {
    hours: (h) => `${h} Stunden gefastet!`,
    elapsed: (h) => `Du bist bei ${h}h.`,
    remaining: (h) => `Noch ${h}h bis zu deinem Ziel.`,
    zones: {
      'fat-burning': {
        title: '🔥 Fettverbrennung',
        body: 'Fett ist jetzt deine wichtigste Energiequelle.',
      },
      ketosis: {
        title: '⚡ Ketose',
        body: 'Deine Leber bildet Ketone und die Autophagie setzt ein.',
      },
      'deep-ketosis': { title: '🌌 Tiefe Ketose', body: 'Langes Fasten: Hör auf deinen Körper.' },
    },
    goalTitle: '🎉 Ziel erreicht!',
    goalBody: (h) => `Du hast ${h}h gefastet.`,
    nextTitle: '⏱️ Zeit zu fasten',
    nextBody: (h) => `Dein ${h}-h-Essensfenster ist vorbei. Los geht’s?`,
  },
  pt: {
    hours: (h) => `${h} horas de jejum!`,
    elapsed: (h) => `Já levas ${h}h.`,
    remaining: (h) => `Faltam ${h}h para o teu objetivo.`,
    zones: {
      'fat-burning': {
        title: '🔥 Queima de gordura',
        body: 'A gordura já é a tua principal fonte de energia.',
      },
      ketosis: { title: '⚡ Cetose', body: 'O fígado produz cetonas e a autofagia é ativada.' },
      'deep-ketosis': { title: '🌌 Cetose profunda', body: 'Jejum prolongado: ouve o teu corpo.' },
    },
    goalTitle: '🎉 Objetivo cumprido!',
    goalBody: (h) => `Completaste ${h}h de jejum.`,
    nextTitle: '⏱️ Hora de jejuar',
    nextBody: (h) => `A tua janela alimentar de ${h}h terminou. Começamos?`,
  },
  nl: {
    hours: (h) => `${h} uur gevast!`,
    elapsed: (h) => `Je zit op ${h}u.`,
    remaining: (h) => `Nog ${h}u tot je doel.`,
    zones: {
      'fat-burning': {
        title: '🔥 Vetverbranding',
        body: 'Vet is nu je belangrijkste energiebron.',
      },
      ketosis: {
        title: '⚡ Ketose',
        body: 'Je lever maakt ketonen aan en autofagie komt op gang.',
      },
      'deep-ketosis': { title: '🌌 Diepe ketose', body: 'Lang vasten: luister naar je lichaam.' },
    },
    goalTitle: '🎉 Doel bereikt!',
    goalBody: (h) => `Je hebt ${h}u gevast.`,
    nextTitle: '⏱️ Tijd om te vasten',
    nextBody: (h) => `Je eetvenster van ${h}u is voorbij. Zullen we beginnen?`,
  },
  it: {
    hours: (h) => `${h} ore di digiuno!`,
    elapsed: (h) => `Sei a ${h}h.`,
    remaining: (h) => `Mancano ${h}h al tuo obiettivo.`,
    zones: {
      'fat-burning': {
        title: '🔥 Brucia grassi',
        body: 'Il grasso è ora la tua principale fonte di energia.',
      },
      ketosis: { title: '⚡ Chetosi', body: 'Il fegato produce chetoni e si attiva l’autofagia.' },
      'deep-ketosis': {
        title: '🌌 Chetosi profonda',
        body: 'Digiuno prolungato: ascolta il tuo corpo.',
      },
    },
    goalTitle: '🎉 Obiettivo raggiunto!',
    goalBody: (h) => `Hai completato ${h}h di digiuno.`,
    nextTitle: '⏱️ È ora di digiunare',
    nextBody: (h) => `La tua finestra alimentare di ${h}h è finita. Iniziamo?`,
  },
  gl: {
    hours: (h) => `${h} horas de xexún!`,
    elapsed: (h) => `Levas ${h}h.`,
    remaining: (h) => `Quédanche ${h}h para o teu obxectivo.`,
    zones: {
      'fat-burning': {
        title: '🔥 Queima de graxa',
        body: 'A graxa xa é a túa principal fonte de enerxía.',
      },
      ketosis: { title: '⚡ Cetose', body: 'O fígado produce cetonas e actívase a autofaxia.' },
      'deep-ketosis': {
        title: '🌌 Cetose profunda',
        body: 'Xexún prolongado: escoita o teu corpo.',
      },
    },
    goalTitle: '🎉 Obxectivo acadado!',
    goalBody: (h) => `Completaches ${h}h de xexún.`,
    nextTitle: '⏱️ Hora de xexuar',
    nextBody: (h) => `A túa xanela de comida de ${h}h rematou. Comezamos?`,
  },
  eu: {
    hours: (h) => `${h} ordu barauan!`,
    elapsed: (h) => `${h}h daramatzazu.`,
    remaining: (h) => `${h}h falta zaizkizu helburura iristeko.`,
    zones: {
      'fat-burning': {
        title: '🔥 Gantz-erreketa',
        body: 'Gantza da orain zure energia-iturri nagusia.',
      },
      ketosis: {
        title: '⚡ Ketosia',
        body: 'Gibelak zetonak sortzen ditu eta autofagia aktibatzen da.',
      },
      'deep-ketosis': { title: '🌌 Ketosi sakona', body: 'Barau luzea: entzun zure gorputzari.' },
    },
    goalTitle: '🎉 Helburua lortuta!',
    goalBody: (h) => `${h}h-ko baraua osatu duzu.`,
    nextTitle: '⏱️ Barau egiteko ordua',
    nextBody: (h) => `Zure ${h}h-ko jateko leihoa amaitu da. Hasiko gara?`,
  },
}
