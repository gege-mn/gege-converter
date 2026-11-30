/**
 * The plural нар: its forms, the words it follows, and what makes it the sun.
 * Read by `particles.ts`, which holds the rule.
 *
 * Монгол толь, НАР II: a plural "used only with some nouns for people, written
 * apart", and after a proper name "and the others". So the host decides, and
 * the hosts are rows here: add the missing one rather than widen a rule. A
 * host that is not here leaves нар the sun.
 */

/**
 * Cyrillic form → Classical, in romanization. `nar` is always masculine
 * (owner, 2026-12-01): дүү нар is `degüü-nar`, and its endings are masculine. -тай³ is written `nar+tai`: the caller's
 * `stylisticSuffixes` decides the join.
 */
export const PLURAL_FORMS: ReadonlyMap<string, string> = new Map([
  ['нар', 'nar'],
  ['нарын', 'nar-un'],
  ['нарт', 'nar-tu'],
  ['нарыг', 'nar-i'],
  ['нараас', 'nar-ača'],
  ['нараар', 'nar-iyar'],
  ['нартай', 'nar+tai'],
  ['нараа', 'nar-iyan'],
  ['нартаа', 'nar-tu-ban'],
  ['нарыгаа', 'nar-i-ban'],
  ['нарынхаа', 'nar-un-iyan'],
  ['нараасаа', 'nar-ača-ban'],
  ['нараараа', 'nar-iyar-iyan'],
  ['нартайгаа', 'nar+tai-ban'],
  ['нарынд', 'nar-un-du'],
]);

const words = (text: string): string[] => text.trim().split(/\s+/);

/**
 * Words for people that take нар. Left out on purpose because they also stand
 * before the sun: adjectives (залуу, хөгшин, баян, эрхэм), хүн and охин (ruled
 * 2026-12-01: people write хүмүүс, охид), од, тэнгэр, монгол, япон, and every
 * word already plural.
 */
export const PEOPLE: ReadonlySet<string> = new Set([
  // Pronouns.
  ...words('та тан бид тэд эд хэн'),
  // Kin and friends.
  ...words(`
    аав ээж эцэг эмээ өвөө эмэг өвөг ах эгч дүү авга нагац бэр хүргэн бэргэн хүү хөвгүүн
    ач үеэл бөл хань эхнэр нөхөр авгай гэргий найз анд банди бацаан баньд
    авхай хатагтай ноён ноёнтон гуай
  `),
  // Teaching, medicine, the arts and the press.
  ...words(`
    багш шавь сурагч оюутан эрдэмтэн профессор академич доктор эмч сувилагч асрагч оточ
    математикч физикч химич зүйч зурхайч зохиолч найрагч бичээч орчуулагч хэлмэрч
    сэтгүүлч сурвалжлагч редактор хэвлэгч зураач дуучин дуулаач хөгжимчин бүжигчин жүжигчин
    найруулагч туульч үлгэрч тамирчин бөх дасгалжуулагч шүүгч
  `),
  // Office, law, work and trade.
  ...words(`
    дарга сайд захирал эрхлэгч менежер гишүүн депутат ерөнхийлөгч элч элчин атташе зөвлөх
    түшмэл түшмэд ажилтан мэргэжилтэн инженер техникч операторч оператор программист
    нягтлан нярав бухгалтер худалдаачин наймаачин жолооч нисгэгч нисэгч хөтөч
    тогооч зөөгч үйлчлэгч цэвэрлэгч манаач хаалгач жижүүр ажилчин малчин адуучин хоньчин
    тариачин анчин уурхайчин барилгачин гагнуурчин слесарь мужаан гуталчин оёдолчин
    өмгөөлөгч прокурор цагдаа эргүүл хулгайч дээрэмчин луйварчин гэмтэн ялтан хоригдол
    хохирогч гэрч капиталист коммунист хувьсгалч зарц боол хамжлага албат гуйлгачин
    гуйланч зочин зоч айлчин жуулчин зорчигч иргэн сонгогч өвчтөн даамал данжаад
  `),
  // Soldiers, rulers and the titles of old.
  ...words(`
    баатар жанжин дайчин цэрэг офицер генерал хурандаа хошууч ахмад дэслэгч түрүүч дайсан
    харуул буудаач харваач хаан хатан ван бэйс бэйл тайж занги мэйрэн жонон
    хиа улаач өртөөчин дэмч цаазач зодооч сөнч манзач агтач богд
  `),
  // Religion.
  ...words(`
    лам хувраг хамба хутагт хувилгаан гэлэн гэцэл гавж цорж даянч гэсгүй гүүш бөө удган
    бодисад бодисадва бурхан имам
  `),
  // Peoples, where Cyrillic writes the plural this way.
  ...words('манж хасаг казах уйгар хиргис урианхай захчин торгууд'),
]);

/** Agent nouns in -гч, every one a person but these, which are said of the sun. */
export const SUN_AGENTS: ReadonlySet<string> = new Set(
  words(`
    гэрэлтүүлэгч гийгүүлэгч гийгч гэрэлтэгч мандагч ургагч шингэгч жаргагч төөнөгч ээгч
    дулаацуулагч халаагч шатаагч тэтгэгч ивээгч цацрагч гялалзагч дүрэлзэгч ядагч чадагч
  `),
);

/**
 * Common given names that are also dictionary words, for the one place a
 * capital proves nothing: the start of a sentence (Бат нар ирлээ). Elsewhere a
 * capital is enough. Names that could be said of the sun (Наран, Гэрэл, Алтан,
 * Туяа, Мөнх) stay out.
 */
export const NAMES: ReadonlySet<string> = new Set(
  words(`
    чингис тэмүүжин хубилай өгэдэй сүхбаатар чойбалсан цэдэнбал дамдинсүрэн ринчен нацагдорж
    баатар ганбаатар батбаатар энхбаатар мөнхбаатар лхагва лхагвасүрэн даваа мягмар пүрэв
    пүрэвдорж баасан бямба ням дорж доржсүрэн батдорж гандорж бат ганбат энхбат мөнхбат батаа
    болд батболд ганболд энхболд мөнхболд төмөр батмөнх ганзориг зориг батзориг эрдэнэ
    батэрдэнэ ганэрдэнэ очир очирбат очирдорж жаргал батжаргал энхжаргал баяр баярсайхан
    энхбаяр батбаяр ганбаяр баттулга тулга гантулга гантөмөр цэрэн цэрэндорж чулуун чулуунбат
    ганхуяг батхуяг хуяг сүх сүхээ сүхбат цогт цогтбаатар тамир билгүүн билэгт тэмүүлэн
    тэмүүлэнбат отгон отгонбаяр отгонжаргал өлзий өлзийбат дэлгэр дэлгэрмаа долгор долгормаа
    болор болормаа оюун оюунаа оюунчимэг сарнай энхтуяа цэцэгмаа наранцэцэг алтанцэцэг нарантуяа
    номин анужин мишээл тэргэл гонгор лочин норов самбуу намжил жамъян жамсран лувсан
    галсан дашдорж даш сэнгэ содном гомбо гомбосүрэн шагдар бадам бадамдорж ванчиг ёндон
  `),
);

/** Capitalised words that are no one's name, before the sun. */
export const NOT_NAMES: ReadonlySet<string> = new Set(
  words(`
    монгол япон азийн ази европ африк америк алтан улаан шар цагаан хөх хар ягаан халуун хурц
    дулаан хүйтэн шинэ мөнх их том бага сайхан гэрэлт галт илчит энэ тэр нэг хоёр хур эрт говь
    хангай алтай дэлхий тэнгэр орчлон хорвоо үүл уул сар од өглөө орой үдэш шөнө өдөр зун намар
    өвөл хавар бас харин зөвхөн манай миний чиний
  `),
);

/**
 * The next word, where bare нар is the sun whatever stands before it: what only
 * the sun does (бид нар мандахыг харав) and the compound нар салхи. Matched by
 * its beginning. жаргах and гарах are not here: people do both.
 */
export const SUN_NEXT: readonly string[] = [
  'манд',
  'шинг',
  'гий',
  'хирт',
  'ургах',
  'ургаж',
  'ургав',
  'тусах',
  'тусаж',
  'туссан',
  'салхи',
];

/** The next word, where нарт is "sunlit": нарт хорвоо, нарт ертөнц. */
export const SUNLIT_NEXT: readonly string[] = [
  'хорвоо',
  'ертөнц',
  'дэлхий',
  'орчлон',
  'замб',
  'тив',
];
