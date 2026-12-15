import type { ZoneId } from '../../worker/src/zone-starts.ts'
import * as de from './locales/de'
import * as eu from './locales/eu'
import * as fr from './locales/fr'
import * as gl from './locales/gl'
import * as it from './locales/it'
import * as nl from './locales/nl'
import * as pt from './locales/pt'
import type { PlanSlug, PublicLocale } from './public-pages'

type Faq = { q: string; a: string }

type PlanCopy = {
  name: string
  /** Meta description and intro paragraph. */
  summary: string
  forWho: string
  example: string
  tips: string[]
}

export type SeoCopy = {
  nav: {
    home: string
    plans: string
    stages: string
    calculator: string
    faq: string
    about: string
    privacy: string
    openApp: string
    start: string
    language: string
  }
  disclaimer: string
  landing: {
    title: string
    description: string
    plansTitle: string
    plansIntro: string
    stagesTitle: string
    stagesIntro: string
    toolsTitle: string
    calculatorTeaser: string
    faqTeaser: string
  }
  plans: {
    title: string
    description: string
    h1: string
    intro: string
    pageTitle: (name: string) => string
    fastLabel: string
    windowLabel: string
    forWhoTitle: string
    exampleTitle: string
    tipsTitle: string
    otherPlans: string
    cta: string
    items: Record<PlanSlug, PlanCopy>
  }
  stages: {
    title: string
    description: string
    h1: string
    intro: string
    fromHours: (h: number) => string
    details: Record<ZoneId, string>
    cta: string
  }
  calculator: {
    title: string
    description: string
    h1: string
    intro: string
    plan: string
    lastMeal: string
    result: string
    fastEnds: string
    windowCloses: string
    nextDay: string
    cta: string
  }
  faq: { title: string; description: string; h1: string; items: Faq[] }
  about: { title: string; description: string; h1: string; body: string[] }
  privacy: { title: string; description: string; h1: string; body: string[] }
}

const es: SeoCopy = {
  nav: {
    home: 'Inicio',
    plans: 'Planes de ayuno',
    stages: 'Fases del ayuno',
    calculator: 'Calculadora',
    faq: 'Preguntas frecuentes',
    about: 'Sobre Deju',
    privacy: 'Privacidad',
    openApp: 'Abrir la app',
    start: 'Empezar gratis',
    language: 'Idioma',
  },
  disclaimer:
    'Contenido informativo: no sustituye el consejo médico. Si estás embarazada, das el pecho, tienes diabetes, un trastorno de la conducta alimentaria o tomas medicación, consulta a un profesional antes de ayunar.',
  landing: {
    title: 'Deju · App de ayuno intermitente gratis (16:8, 18:6, OMAD)',
    description:
      'Temporizador de ayuno intermitente gratis: planes 16:8, 18:6, 20:4 y OMAD, fases del ayuno en tiempo real, rachas, estadísticas y recordatorios. Sin anuncios.',
    plansTitle: 'Elige tu plan de ayuno',
    plansIntro: 'Empieza por el que mejor encaje con tu día. Puedes cambiarlo cuando quieras.',
    stagesTitle: 'Qué pasa en tu cuerpo mientras ayunas',
    stagesIntro: 'Deju te muestra en qué fase estás en cada momento del ayuno.',
    toolsTitle: 'Herramientas gratis',
    calculatorTeaser: 'Calcula a qué hora termina tu ayuno según tu última comida.',
    faqTeaser: 'Dudas habituales sobre el ayuno intermitente, respondidas.',
  },
  plans: {
    title: 'Planes de ayuno intermitente: 14:10, 16:8, 18:6, 20:4 y OMAD | Deju',
    description:
      'Compara los planes de ayuno intermitente más populares: horas de ayuno, ventana de comida y para quién es cada uno.',
    h1: 'Planes de ayuno intermitente',
    intro:
      'Cada plan indica las horas de ayuno y la ventana en la que comes cada día. Si empiezas, lo más habitual es 14:10 o 16:8 y subir poco a poco.',
    pageTitle: (name) => `Ayuno intermitente ${name}: qué es, horarios y consejos | Deju`,
    fastLabel: 'Horas de ayuno',
    windowLabel: 'Ventana de comida',
    forWhoTitle: '¿Para quién es?',
    exampleTitle: 'Horario de ejemplo',
    tipsTitle: 'Consejos',
    otherPlans: 'Otros planes',
    cta: 'Empieza tu ayuno con Deju',
    items: {
      '14-10': {
        name: '14:10',
        summary:
          'El ayuno 14:10 consiste en ayunar 14 horas y comer en una ventana de 10. Es el plan más suave y el punto de partida ideal.',
        forWho:
          'Para quien empieza con el ayuno intermitente o quiere un hábito fácil de mantener a largo plazo.',
        example: 'Cena a las 20:00 y desayuna a las 10:00 del día siguiente.',
        tips: [
          'Adelanta un poco la cena antes que saltarte el desayuno de golpe.',
          'Agua, café o té sin azúcar no rompen el ayuno.',
          'Cuando te resulte cómodo varios días seguidos, prueba el 16:8.',
        ],
      },
      '16-8': {
        name: '16:8',
        summary:
          'El ayuno 16:8 es el plan de ayuno intermitente más popular: 16 horas de ayuno y una ventana de comida de 8 horas.',
        forWho:
          'Para quien ya tolera bien el 14:10 o quiere el equilibrio más habitual entre resultados y facilidad.',
        example: 'Come entre las 12:00 y las 20:00; ayuna desde las 20:00 hasta las 12:00.',
        tips: [
          'Las horas de sueño cuentan: más de la mitad del ayuno pasa mientras duermes.',
          'Rompe el ayuno con una comida completa con proteína y verdura.',
          'Mantén horarios parecidos cada día para que el hambre se adapte.',
        ],
      },
      '18-6': {
        name: '18:6',
        summary:
          'El ayuno 18:6 alarga el ayuno a 18 horas con una ventana de comida de 6. Un paso más allá del 16:8.',
        forWho:
          'Para quien hace 16:8 con comodidad y quiere pasar más horas en la fase de quema de grasa.',
        example: 'Come entre las 13:00 y las 19:00.',
        tips: [
          'Asegúrate de comer suficiente en la ventana: dos comidas completas.',
          'Hidrátate bien, sobre todo si entrenas.',
          'Si te cuesta, alterna días de 16:8 y de 18:6.',
        ],
      },
      '20-4': {
        name: '20:4',
        summary:
          'El ayuno 20:4 combina 20 horas de ayuno con una ventana de comida de 4 horas. Es un plan exigente.',
        forWho:
          'Para personas con experiencia en el ayuno que se sienten bien con ventanas cortas.',
        example: 'Come entre las 15:00 y las 19:00.',
        tips: [
          'Prioriza alimentos nutritivos: la ventana es corta para cubrir lo que necesitas.',
          'No lo hagas todos los días si notas cansancio o mareos.',
          'Escucha a tu cuerpo y vuelve a un plan más suave si lo necesitas.',
        ],
      },
      omad: {
        name: 'OMAD (23:1)',
        summary:
          'OMAD (one meal a day) significa hacer una sola comida al día: unas 23 horas de ayuno y 1 hora para comer.',
        forWho: 'Solo para personas con mucha experiencia en el ayuno y sin problemas de salud.',
        example: 'Una única comida completa entre las 18:00 y las 19:00.',
        tips: [
          'Esa única comida debe ser completa y suficiente en proteína y calorías.',
          'No es necesario hacerlo a diario: muchos lo usan uno o dos días por semana.',
          'Consulta con un profesional si tienes cualquier duda de salud.',
        ],
      },
    },
  },
  stages: {
    title: 'Fases del ayuno hora a hora: anabólica, quema de grasa y cetosis | Deju',
    description:
      'Qué ocurre en tu cuerpo durante el ayuno: fase anabólica, catabólica, quema de grasa, cetosis y cetosis profunda, con las horas aproximadas de cada una.',
    h1: 'Las fases del ayuno',
    intro:
      'Durante el ayuno tu cuerpo pasa por varias fases metabólicas. Las horas son aproximadas y varían según la persona, lo que comiste y tu actividad física.',
    fromHours: (h) => (h === 0 ? 'Desde que dejas de comer' : `A partir de ~${h} h`),
    details: {
      anabolic:
        'Justo después de comer, el cuerpo digiere y absorbe los nutrientes. La insulina sube y la energía sobrante se almacena como glucógeno y grasa.',
      catabolic:
        'Al cabo de unas horas la insulina baja y el cuerpo empieza a usar el glucógeno almacenado en el hígado para mantener la glucosa estable.',
      'fat-burning':
        'Con el glucógeno más bajo, la grasa se convierte en la principal fuente de energía. Por eso planes como el 16:8 llegan justo a esta fase.',
      ketosis:
        'Alrededor de las 24 horas el hígado produce más cuerpos cetónicos a partir de la grasa y se intensifica la autofagia, el proceso de reciclaje celular.',
      'deep-ketosis':
        'En ayunos prolongados la cetosis es máxima. Son ayunos largos que conviene hacer solo con experiencia y, a ser posible, supervisión.',
    },
    cta: 'Ve tu fase en tiempo real con Deju',
  },
  calculator: {
    title: 'Calculadora de ayuno intermitente: ¿a qué hora termino? | Deju',
    description:
      'Calcula gratis a qué hora termina tu ayuno 14:10, 16:8, 18:6, 20:4 u OMAD según la hora de tu última comida.',
    h1: 'Calculadora de ayuno intermitente',
    intro: 'Elige tu plan y la hora de tu última comida para saber cuándo vuelves a comer.',
    plan: 'Plan',
    lastMeal: 'Última comida',
    result: 'Resultado',
    fastEnds: 'Tu ayuno termina a las',
    windowCloses: 'y tu ventana de comida se cierra a las',
    nextDay: '(día siguiente)',
    cta: 'Lleva la cuenta automáticamente con Deju',
  },
  faq: {
    title: 'Preguntas frecuentes sobre el ayuno intermitente | Deju',
    description:
      '¿Qué rompe el ayuno? ¿Puedo tomar café? ¿Qué plan elegir? Respuestas claras a las dudas más comunes sobre el ayuno intermitente y Deju.',
    h1: 'Preguntas frecuentes',
    items: [
      {
        q: '¿Qué es el ayuno intermitente?',
        a: 'Es un patrón de alimentación que alterna periodos de ayuno con una ventana de comida, por ejemplo 16 horas de ayuno y 8 para comer (16:8).',
      },
      {
        q: '¿Qué plan de ayuno debo elegir si empiezo?',
        a: 'Lo habitual es empezar con 14:10 o 16:8 y alargar el ayuno poco a poco si te sientes bien.',
      },
      {
        q: '¿El café rompe el ayuno?',
        a: 'El café solo, el té y el agua sin azúcar ni leche prácticamente no aportan calorías, así que se consideran compatibles con el ayuno.',
      },
      {
        q: '¿Cuenta el tiempo que duermo?',
        a: 'Sí. Las horas de sueño forman parte del ayuno, por eso la mayoría de planes aprovechan la noche.',
      },
      {
        q: '¿Deju es gratis?',
        a: 'Sí. Deju es gratis y no tiene anuncios.',
      },
      {
        q: '¿Funciona en iPhone y Android?',
        a: 'Sí. Deju funciona en el navegador y puedes instalarlo en la pantalla de inicio de tu móvil como una app. Tus ayunos se sincronizan entre dispositivos.',
      },
      {
        q: '¿Quién no debería ayunar?',
        a: 'Personas embarazadas o en lactancia, menores, personas con diabetes, con antecedentes de trastornos de la conducta alimentaria o que tomen medicación deben consultar a un profesional antes.',
      },
    ],
  },
  about: {
    title: 'Sobre Deju, la app de ayuno intermitente | Deju',
    description: 'Deju es una app de ayuno intermitente sencilla, gratuita y sin anuncios.',
    h1: 'Sobre Deju',
    body: [
      'Deju nace para que llevar el ayuno intermitente sea tan sencillo como pulsar un botón: inicias el ayuno, ves en qué fase está tu cuerpo y recibes un aviso cuando llegas a tu objetivo.',
      'Funciona en el navegador y se instala en el móvil como una app. Tu historial, rachas y estadísticas se sincronizan entre tus dispositivos.',
      'Deju está disponible en español, catalán, inglés, francés, alemán, portugués, neerlandés, italiano, gallego y euskera, es gratis y no tiene anuncios.',
    ],
  },
  privacy: {
    title: 'Privacidad | Deju',
    description: 'Qué datos guarda Deju y para qué se usan.',
    h1: 'Privacidad',
    body: [
      'Para usar Deju necesitas una cuenta con tu email. Guardamos tus ayunos, tus preferencias y, si activas el seguimiento corporal, tus registros de peso y cintura.',
      'Si activas las notificaciones, guardamos la suscripción push de tu dispositivo para poder enviarte los recordatorios.',
      'Tus datos solo se usan para que la app funcione. No hay anuncios ni rastreadores de terceros y no vendemos tus datos.',
      'Para saber cuántas personas visitan la web usamos Umami, una analítica anónima sin cookies alojada en nuestros propios servidores.',
      'Puedes exportar tus ayunos desde Ajustes en cualquier momento.',
    ],
  },
}

const ca: SeoCopy = {
  nav: {
    home: 'Inici',
    plans: 'Plans de dejuni',
    stages: 'Fases del dejuni',
    calculator: 'Calculadora',
    faq: 'Preguntes freqüents',
    about: 'Sobre Deju',
    privacy: 'Privacitat',
    openApp: 'Obrir l’app',
    start: 'Comença gratis',
    language: 'Idioma',
  },
  disclaimer:
    'Contingut informatiu: no substitueix el consell mèdic. Si estàs embarassada, alletes, tens diabetis, un trastorn de la conducta alimentària o prens medicació, consulta un professional abans de dejunar.',
  landing: {
    title: 'Deju · App de dejuni intermitent gratis (16:8, 18:6, OMAD)',
    description:
      'Temporitzador de dejuni intermitent gratis: plans 16:8, 18:6, 20:4 i OMAD, fases del dejuni en temps real, ratxes, estadístiques i recordatoris. Sense anuncis.',
    plansTitle: 'Tria el teu pla de dejuni',
    plansIntro: 'Comença pel que encaixi millor amb el teu dia. El pots canviar quan vulguis.',
    stagesTitle: 'Què passa al teu cos mentre dejunes',
    stagesIntro: 'Deju et mostra en quina fase ets a cada moment del dejuni.',
    toolsTitle: 'Eines gratuïtes',
    calculatorTeaser: 'Calcula a quina hora acaba el dejuni segons el teu últim àpat.',
    faqTeaser: 'Dubtes habituals sobre el dejuni intermitent, resolts.',
  },
  plans: {
    title: 'Plans de dejuni intermitent: 14:10, 16:8, 18:6, 20:4 i OMAD | Deju',
    description:
      'Compara els plans de dejuni intermitent més populars: hores de dejuni, finestra d’àpats i per a qui és cadascun.',
    h1: 'Plans de dejuni intermitent',
    intro:
      'Cada pla indica les hores de dejuni i la finestra en què menges cada dia. Si comences, el més habitual és 14:10 o 16:8 i anar pujant a poc a poc.',
    pageTitle: (name) => `Dejuni intermitent ${name}: què és, horaris i consells | Deju`,
    fastLabel: 'Hores de dejuni',
    windowLabel: 'Finestra d’àpats',
    forWhoTitle: 'Per a qui és?',
    exampleTitle: 'Horari d’exemple',
    tipsTitle: 'Consells',
    otherPlans: 'Altres plans',
    cta: 'Comença el dejuni amb Deju',
    items: {
      '14-10': {
        name: '14:10',
        summary:
          'El dejuni 14:10 consisteix a dejunar 14 hores i menjar en una finestra de 10. És el pla més suau i el punt de partida ideal.',
        forWho: 'Per a qui comença amb el dejuni intermitent o vol un hàbit fàcil de mantenir.',
        example: 'Sopa a les 20:00 i esmorza a les 10:00 de l’endemà.',
        tips: [
          'Avança una mica el sopar abans de saltar-te l’esmorzar de cop.',
          'Aigua, cafè o te sense sucre no trenquen el dejuni.',
          'Quan et resulti còmode uns quants dies seguits, prova el 16:8.',
        ],
      },
      '16-8': {
        name: '16:8',
        summary:
          'El dejuni 16:8 és el pla de dejuni intermitent més popular: 16 hores de dejuni i una finestra d’àpats de 8 hores.',
        forWho:
          'Per a qui ja tolera bé el 14:10 o vol l’equilibri més habitual entre resultats i facilitat.',
        example: 'Menja entre les 12:00 i les 20:00; dejuna de les 20:00 a les 12:00.',
        tips: [
          'Les hores de son compten: més de la meitat del dejuni passa mentre dorms.',
          'Trenca el dejuni amb un àpat complet amb proteïna i verdura.',
          'Mantén horaris semblants cada dia perquè la gana s’adapti.',
        ],
      },
      '18-6': {
        name: '18:6',
        summary:
          'El dejuni 18:6 allarga el dejuni fins a 18 hores amb una finestra d’àpats de 6. Un pas més enllà del 16:8.',
        forWho:
          'Per a qui fa 16:8 amb comoditat i vol passar més hores a la fase de crema de greix.',
        example: 'Menja entre les 13:00 i les 19:00.',
        tips: [
          'Assegura’t de menjar prou a la finestra: dos àpats complets.',
          'Hidrata’t bé, sobretot si entrenes.',
          'Si et costa, alterna dies de 16:8 i de 18:6.',
        ],
      },
      '20-4': {
        name: '20:4',
        summary:
          'El dejuni 20:4 combina 20 hores de dejuni amb una finestra d’àpats de 4 hores. És un pla exigent.',
        forWho:
          'Per a persones amb experiència en el dejuni que se senten bé amb finestres curtes.',
        example: 'Menja entre les 15:00 i les 19:00.',
        tips: [
          'Prioritza aliments nutritius: la finestra és curta per cobrir el que necessites.',
          'No el facis cada dia si notes cansament o marejos.',
          'Escolta el teu cos i torna a un pla més suau si cal.',
        ],
      },
      omad: {
        name: 'OMAD (23:1)',
        summary:
          'OMAD (one meal a day) vol dir fer un sol àpat al dia: unes 23 hores de dejuni i 1 hora per menjar.',
        forWho:
          'Només per a persones amb molta experiència en el dejuni i sense problemes de salut.',
        example: 'Un únic àpat complet entre les 18:00 i les 19:00.',
        tips: [
          'Aquest únic àpat ha de ser complet i suficient en proteïna i calories.',
          'No cal fer-ho cada dia: molta gent el fa un o dos dies per setmana.',
          'Consulta un professional si tens qualsevol dubte de salut.',
        ],
      },
    },
  },
  stages: {
    title: 'Fases del dejuni hora a hora: anabòlica, crema de greix i cetosi | Deju',
    description:
      'Què passa al teu cos durant el dejuni: fase anabòlica, catabòlica, crema de greix, cetosi i cetosi profunda, amb les hores aproximades de cadascuna.',
    h1: 'Les fases del dejuni',
    intro:
      'Durant el dejuni el cos passa per diverses fases metabòliques. Les hores són aproximades i varien segons la persona, el que vas menjar i l’activitat física.',
    fromHours: (h) => (h === 0 ? 'Des que deixes de menjar' : `A partir de ~${h} h`),
    details: {
      anabolic:
        'Just després de menjar, el cos digereix i absorbeix els nutrients. La insulina puja i l’energia sobrant s’emmagatzema com a glicogen i greix.',
      catabolic:
        'Al cap d’unes hores la insulina baixa i el cos comença a fer servir el glicogen del fetge per mantenir la glucosa estable.',
      'fat-burning':
        'Amb el glicogen més baix, el greix es converteix en la principal font d’energia. Per això plans com el 16:8 arriben just a aquesta fase.',
      ketosis:
        'Cap a les 24 hores el fetge produeix més cossos cetònics a partir del greix i s’intensifica l’autofàgia, el procés de reciclatge cel·lular.',
      'deep-ketosis':
        'En dejunis prolongats la cetosi és màxima. Són dejunis llargs que convé fer només amb experiència i, si pot ser, supervisió.',
    },
    cta: 'Mira la teva fase en temps real amb Deju',
  },
  calculator: {
    title: 'Calculadora de dejuni intermitent: a quina hora acabo? | Deju',
    description:
      'Calcula gratis a quina hora acaba el teu dejuni 14:10, 16:8, 18:6, 20:4 o OMAD segons l’hora del teu últim àpat.',
    h1: 'Calculadora de dejuni intermitent',
    intro: 'Tria el pla i l’hora del teu últim àpat per saber quan tornes a menjar.',
    plan: 'Pla',
    lastMeal: 'Últim àpat',
    result: 'Resultat',
    fastEnds: 'El dejuni acaba a les',
    windowCloses: 'i la finestra d’àpats es tanca a les',
    nextDay: '(l’endemà)',
    cta: 'Porta el compte automàticament amb Deju',
  },
  faq: {
    title: 'Preguntes freqüents sobre el dejuni intermitent | Deju',
    description:
      'Què trenca el dejuni? Puc prendre cafè? Quin pla trio? Respostes clares als dubtes més comuns sobre el dejuni intermitent i Deju.',
    h1: 'Preguntes freqüents',
    items: [
      {
        q: 'Què és el dejuni intermitent?',
        a: 'És un patró d’alimentació que alterna períodes de dejuni amb una finestra d’àpats, per exemple 16 hores de dejuni i 8 per menjar (16:8).',
      },
      {
        q: 'Quin pla de dejuni he de triar si començo?',
        a: 'El més habitual és començar amb 14:10 o 16:8 i allargar el dejuni a poc a poc si et trobes bé.',
      },
      {
        q: 'El cafè trenca el dejuni?',
        a: 'El cafè sol, el te i l’aigua sense sucre ni llet pràcticament no aporten calories, així que es consideren compatibles amb el dejuni.',
      },
      {
        q: 'Compta el temps que dormo?',
        a: 'Sí. Les hores de son formen part del dejuni; per això la majoria de plans aprofiten la nit.',
      },
      { q: 'Deju és gratis?', a: 'Sí. Deju és gratis i no té anuncis.' },
      {
        q: 'Funciona a iPhone i Android?',
        a: 'Sí. Deju funciona al navegador i el pots instal·lar a la pantalla d’inici del mòbil com una app. Els dejunis se sincronitzen entre dispositius.',
      },
      {
        q: 'Qui no hauria de dejunar?',
        a: 'Persones embarassades o en lactància, menors, persones amb diabetis, amb antecedents de trastorns de la conducta alimentària o que prenguin medicació haurien de consultar un professional abans.',
      },
    ],
  },
  about: {
    title: 'Sobre Deju, l’app de dejuni intermitent | Deju',
    description: 'Deju és una app de dejuni intermitent senzilla, gratuïta i sense anuncis.',
    h1: 'Sobre Deju',
    body: [
      'Deju neix perquè portar el dejuni intermitent sigui tan senzill com prémer un botó: comences el dejuni, veus en quina fase és el teu cos i reps un avís quan arribes a l’objectiu.',
      'Funciona al navegador i s’instal·la al mòbil com una app. L’historial, les ratxes i les estadístiques se sincronitzen entre els teus dispositius.',
      'Deju està disponible en català, castellà, anglès, francès, alemany, portuguès, neerlandès, italià, gallec i basc, és gratis i no té anuncis.',
    ],
  },
  privacy: {
    title: 'Privacitat | Deju',
    description: 'Quines dades guarda Deju i per a què es fan servir.',
    h1: 'Privacitat',
    body: [
      'Per fer servir Deju necessites un compte amb el teu email. Guardem els teus dejunis, les preferències i, si actives el seguiment corporal, els registres de pes i cintura.',
      'Si actives les notificacions, guardem la subscripció push del dispositiu per poder enviar-te els recordatoris.',
      'Les dades només es fan servir perquè l’app funcioni. No hi ha anuncis ni rastrejadors de tercers i no venem les teves dades.',
      'Per saber quantes persones visiten el web fem servir Umami, una analítica anònima sense galetes allotjada als nostres propis servidors.',
      'Pots exportar els teus dejunis des d’Ajustos en qualsevol moment.',
    ],
  },
}

const en: SeoCopy = {
  nav: {
    home: 'Home',
    plans: 'Fasting plans',
    stages: 'Fasting stages',
    calculator: 'Calculator',
    faq: 'FAQ',
    about: 'About Deju',
    privacy: 'Privacy',
    openApp: 'Open the app',
    start: 'Start for free',
    language: 'Language',
  },
  disclaimer:
    'For information only, not medical advice. If you are pregnant, breastfeeding, have diabetes or an eating disorder, or take medication, talk to a health professional before fasting.',
  landing: {
    title: 'Deju · Free intermittent fasting app & tracker (16:8, 18:6, OMAD)',
    description:
      'Free intermittent fasting timer: 16:8, 18:6, 20:4 and OMAD plans, live fasting stages, streaks, stats and reminders. No ads.',
    plansTitle: 'Pick your fasting plan',
    plansIntro: 'Start with the one that fits your day. You can switch any time.',
    stagesTitle: 'What happens in your body while you fast',
    stagesIntro: 'Deju shows which stage you are in at every moment of your fast.',
    toolsTitle: 'Free tools',
    calculatorTeaser: 'Work out when your fast ends from the time of your last meal.',
    faqTeaser: 'Common questions about intermittent fasting, answered.',
  },
  plans: {
    title: 'Intermittent fasting plans: 14:10, 16:8, 18:6, 20:4 and OMAD | Deju',
    description:
      'Compare the most popular intermittent fasting schedules: fasting hours, eating window and who each one suits.',
    h1: 'Intermittent fasting plans',
    intro:
      'Each plan sets your daily fasting hours and eating window. Most beginners start with 14:10 or 16:8 and build up gradually.',
    pageTitle: (name) => `${name} intermittent fasting: schedule, how it works and tips | Deju`,
    fastLabel: 'Fasting hours',
    windowLabel: 'Eating window',
    forWhoTitle: 'Who is it for?',
    exampleTitle: 'Example schedule',
    tipsTitle: 'Tips',
    otherPlans: 'Other plans',
    cta: 'Start your fast with Deju',
    items: {
      '14-10': {
        name: '14:10',
        summary:
          '14:10 intermittent fasting means fasting for 14 hours and eating within a 10-hour window. It is the gentlest plan and a great place to start.',
        forWho: 'For beginners, or anyone who wants a habit that is easy to keep long term.',
        example: 'Have dinner at 8 pm and breakfast at 10 am the next day.',
        tips: [
          'Move dinner a little earlier rather than skipping breakfast all at once.',
          'Water, black coffee and unsweetened tea don’t break your fast.',
          'Once it feels easy for several days in a row, try 16:8.',
        ],
      },
      '16-8': {
        name: '16:8',
        summary:
          '16:8 is the most popular intermittent fasting plan: 16 hours of fasting and an 8-hour eating window.',
        forWho:
          'For people comfortable with 14:10, or who want the classic balance of results and ease.',
        example: 'Eat between 12 pm and 8 pm; fast from 8 pm until noon.',
        tips: [
          'Sleep counts: more than half of the fast happens while you sleep.',
          'Break your fast with a full meal with protein and vegetables.',
          'Keep similar times every day so your hunger adapts.',
        ],
      },
      '18-6': {
        name: '18:6',
        summary:
          '18:6 extends the fast to 18 hours with a 6-hour eating window. One step beyond 16:8.',
        forWho: 'For people who do 16:8 comfortably and want more time in the fat-burning stage.',
        example: 'Eat between 1 pm and 7 pm.',
        tips: [
          'Make sure you eat enough in your window: two full meals.',
          'Stay well hydrated, especially if you train.',
          'If it feels hard, alternate 16:8 and 18:6 days.',
        ],
      },
      '20-4': {
        name: '20:4',
        summary:
          '20:4 pairs 20 hours of fasting with a 4-hour eating window. It is a demanding plan.',
        forWho: 'For experienced fasters who feel good with short eating windows.',
        example: 'Eat between 3 pm and 7 pm.',
        tips: [
          'Prioritise nutritious food: the window is short to cover what you need.',
          'Don’t do it every day if you feel tired or dizzy.',
          'Listen to your body and step back to a gentler plan if needed.',
        ],
      },
      omad: {
        name: 'OMAD (23:1)',
        summary:
          'OMAD (one meal a day) means eating a single meal per day: about 23 hours of fasting and a 1-hour eating window.',
        forWho: 'Only for very experienced fasters without health issues.',
        example: 'One complete meal between 6 pm and 7 pm.',
        tips: [
          'That single meal must be complete, with enough protein and calories.',
          'You don’t need to do it daily: many people use it once or twice a week.',
          'Talk to a professional if you have any health concerns.',
        ],
      },
    },
  },
  stages: {
    title: 'Fasting stages by the hour: anabolic, fat burning and ketosis | Deju',
    description:
      'What happens in your body while fasting: anabolic, catabolic, fat-burning, ketosis and deep ketosis stages, with the approximate hours of each.',
    h1: 'The stages of fasting',
    intro:
      'While you fast your body moves through several metabolic stages. Timings are approximate and vary with each person, what you ate and how active you are.',
    fromHours: (h) => (h === 0 ? 'From your last meal' : `From ~${h} h`),
    details: {
      anabolic:
        'Right after eating your body digests and absorbs nutrients. Insulin rises and spare energy is stored as glycogen and fat.',
      catabolic:
        'A few hours later insulin drops and your body starts using the glycogen stored in the liver to keep blood sugar stable.',
      'fat-burning':
        'With glycogen running low, fat becomes the main source of energy. That is why plans like 16:8 reach right into this stage.',
      ketosis:
        'Around 24 hours the liver makes more ketone bodies from fat and autophagy, the body’s cell recycling process, ramps up.',
      'deep-ketosis':
        'In extended fasts ketosis peaks. These are long fasts best done only with experience and, ideally, supervision.',
    },
    cta: 'See your stage live with Deju',
  },
  calculator: {
    title: 'Intermittent fasting calculator: when does my fast end? | Deju',
    description:
      'Free calculator: find out when your 14:10, 16:8, 18:6, 20:4 or OMAD fast ends based on the time of your last meal.',
    h1: 'Intermittent fasting calculator',
    intro: 'Pick your plan and the time of your last meal to see when you can eat again.',
    plan: 'Plan',
    lastMeal: 'Last meal',
    result: 'Result',
    fastEnds: 'Your fast ends at',
    windowCloses: 'and your eating window closes at',
    nextDay: '(next day)',
    cta: 'Track it automatically with Deju',
  },
  faq: {
    title: 'Intermittent fasting FAQ | Deju',
    description:
      'What breaks a fast? Can I drink coffee? Which plan should I pick? Clear answers to the most common questions about intermittent fasting and Deju.',
    h1: 'Frequently asked questions',
    items: [
      {
        q: 'What is intermittent fasting?',
        a: 'It is an eating pattern that alternates fasting periods with an eating window, for example 16 hours of fasting and 8 hours to eat (16:8).',
      },
      {
        q: 'Which fasting plan should a beginner choose?',
        a: 'Most people start with 14:10 or 16:8 and gradually extend the fast if they feel good.',
      },
      {
        q: 'Does coffee break a fast?',
        a: 'Black coffee, plain tea and water have almost no calories, so they are generally considered fine while fasting.',
      },
      {
        q: 'Does sleep count towards my fast?',
        a: 'Yes. Your sleeping hours are part of the fast, which is why most plans make use of the night.',
      },
      { q: 'Is Deju free?', a: 'Yes. Deju is free and has no ads.' },
      {
        q: 'Does it work on iPhone and Android?',
        a: 'Yes. Deju runs in the browser and you can add it to your home screen like an app. Your fasts sync across devices.',
      },
      {
        q: 'Who should not fast?',
        a: 'People who are pregnant or breastfeeding, minors, people with diabetes, a history of eating disorders or on medication should talk to a professional first.',
      },
    ],
  },
  about: {
    title: 'About Deju, the intermittent fasting app | Deju',
    description: 'Deju is a simple, free, ad-free intermittent fasting app.',
    h1: 'About Deju',
    body: [
      'Deju exists to make intermittent fasting as easy as pressing a button: start your fast, see which stage your body is in, and get a reminder when you reach your goal.',
      'It runs in the browser and installs on your phone like an app. Your history, streaks and stats sync across your devices.',
      'Deju is available in English, Spanish, Catalan, French, German, Portuguese, Dutch, Italian, Galician and Basque, is free and has no ads.',
    ],
  },
  privacy: {
    title: 'Privacy | Deju',
    description: 'What data Deju stores and what it is used for.',
    h1: 'Privacy',
    body: [
      'To use Deju you need an account with your email. We store your fasts, your preferences and, if you turn on body tracking, your weight and waist entries.',
      'If you enable notifications, we store your device’s push subscription so we can send you reminders.',
      'Your data is only used to make the app work. There are no ads or third-party trackers and we don’t sell your data.',
      'To know how many people visit the site we use Umami, anonymous cookie-free analytics hosted on our own servers.',
      'You can export your fasts from Settings at any time.',
    ],
  },
}

export const SEO_COPY: Record<PublicLocale, SeoCopy> = {
  es,
  ca,
  en,
  fr: fr.seo,
  de: de.seo,
  pt: pt.seo,
  nl: nl.seo,
  it: it.seo,
  gl: gl.seo,
  eu: eu.seo,
}
