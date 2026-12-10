import { DEFAULT_LOCALE, isLocale, type Locale } from './i18n/locales';

/** Strings for the embed station picker (pinned favorites/recents row, search, star toggle). */
export interface EmbedStationCopy {
  pinnedLabel: string;
  searchPlaceholder: string;
  addFavorite: string;
  removeFavorite: string;
  noMatches: string;
}

export const EMBED_STATION_COPY: Record<Locale, EmbedStationCopy> = {
  en: {
    pinnedLabel: 'Favorites & recent',
    searchPlaceholder: 'Search stations',
    addFavorite: 'Add to favorites',
    removeFavorite: 'Remove from favorites',
    noMatches: 'No stations match your search',
  },
  ro: {
    pinnedLabel: 'Favorite și recente',
    searchPlaceholder: 'Caută posturi',
    addFavorite: 'Adaugă la favorite',
    removeFavorite: 'Elimină din favorite',
    noMatches: 'Niciun post nu corespunde căutării',
  },
  es: {
    pinnedLabel: 'Favoritas y recientes',
    searchPlaceholder: 'Buscar emisoras',
    addFavorite: 'Añadir a favoritas',
    removeFavorite: 'Quitar de favoritas',
    noMatches: 'Ninguna emisora coincide con la búsqueda',
  },
  de: {
    pinnedLabel: 'Favoriten & zuletzt gehört',
    searchPlaceholder: 'Sender suchen',
    addFavorite: 'Zu Favoriten hinzufügen',
    removeFavorite: 'Aus Favoriten entfernen',
    noMatches: 'Kein Sender passt zur Suche',
  },
  fr: {
    pinnedLabel: 'Favoris et récents',
    searchPlaceholder: 'Rechercher une station',
    addFavorite: 'Ajouter aux favoris',
    removeFavorite: 'Retirer des favoris',
    noMatches: 'Aucune station ne correspond à la recherche',
  },
  it: {
    pinnedLabel: 'Preferite e recenti',
    searchPlaceholder: 'Cerca stazioni',
    addFavorite: 'Aggiungi ai preferiti',
    removeFavorite: 'Rimuovi dai preferiti',
    noMatches: 'Nessuna stazione corrisponde alla ricerca',
  },
  pt: {
    pinnedLabel: 'Favoritas e recentes',
    searchPlaceholder: 'Pesquisar estações',
    addFavorite: 'Adicionar aos favoritos',
    removeFavorite: 'Remover dos favoritos',
    noMatches: 'Nenhuma estação corresponde à pesquisa',
  },
  pl: {
    pinnedLabel: 'Ulubione i ostatnie',
    searchPlaceholder: 'Szukaj stacji',
    addFavorite: 'Dodaj do ulubionych',
    removeFavorite: 'Usuń z ulubionych',
    noMatches: 'Żadna stacja nie pasuje do wyszukiwania',
  },
  el: {
    pinnedLabel: 'Αγαπημένα & πρόσφατα',
    searchPlaceholder: 'Αναζήτηση σταθμών',
    addFavorite: 'Προσθήκη στα αγαπημένα',
    removeFavorite: 'Αφαίρεση από τα αγαπημένα',
    noMatches: 'Κανένας σταθμός δεν ταιριάζει με την αναζήτηση',
  },
  cs: {
    pinnedLabel: 'Oblíbené a nedávné',
    searchPlaceholder: 'Hledat stanice',
    addFavorite: 'Přidat do oblíbených',
    removeFavorite: 'Odebrat z oblíbených',
    noMatches: 'Hledání neodpovídá žádná stanice',
  },
  hr: {
    pinnedLabel: 'Omiljene i nedavne',
    searchPlaceholder: 'Pretraži postaje',
    addFavorite: 'Dodaj u omiljene',
    removeFavorite: 'Ukloni iz omiljenih',
    noMatches: 'Nijedna postaja ne odgovara pretrazi',
  },
  nl: {
    pinnedLabel: 'Favorieten & recent',
    searchPlaceholder: 'Zenders zoeken',
    addFavorite: 'Toevoegen aan favorieten',
    removeFavorite: 'Verwijderen uit favorieten',
    noMatches: 'Geen zender komt overeen met je zoekopdracht',
  },
  hu: {
    pinnedLabel: 'Kedvencek és legutóbbiak',
    searchPlaceholder: 'Állomások keresése',
    addFavorite: 'Hozzáadás a kedvencekhez',
    removeFavorite: 'Eltávolítás a kedvencek közül',
    noMatches: 'Egy állomás sem felel meg a keresésnek',
  },
  bg: {
    pinnedLabel: 'Любими и скорошни',
    searchPlaceholder: 'Търсене на станции',
    addFavorite: 'Добави в любими',
    removeFavorite: 'Премахни от любими',
    noMatches: 'Няма станции, отговарящи на търсенето',
  },
  ru: {
    pinnedLabel: 'Избранное и недавние',
    searchPlaceholder: 'Поиск станций',
    addFavorite: 'Добавить в избранное',
    removeFavorite: 'Удалить из избранного',
    noMatches: 'Нет станций, подходящих под запрос',
  },
  tr: {
    pinnedLabel: 'Favoriler ve son dinlenenler',
    searchPlaceholder: 'İstasyon ara',
    addFavorite: 'Favorilere ekle',
    removeFavorite: 'Favorilerden çıkar',
    noMatches: 'Aramanızla eşleşen istasyon yok',
  },
  uk: {
    pinnedLabel: 'Обране та нещодавні',
    searchPlaceholder: 'Пошук станцій',
    addFavorite: 'Додати до обраного',
    removeFavorite: 'Видалити з обраного',
    noMatches: 'Немає станцій, що відповідають запиту',
  },
  sv: {
    pinnedLabel: 'Favoriter & senaste',
    searchPlaceholder: 'Sök kanaler',
    addFavorite: 'Lägg till i favoriter',
    removeFavorite: 'Ta bort från favoriter',
    noMatches: 'Ingen kanal matchar sökningen',
  },
  da: {
    pinnedLabel: 'Favoritter & seneste',
    searchPlaceholder: 'Søg efter kanaler',
    addFavorite: 'Føj til favoritter',
    removeFavorite: 'Fjern fra favoritter',
    noMatches: 'Ingen kanaler matcher søgningen',
  },
  fi: {
    pinnedLabel: 'Suosikit ja viimeisimmät',
    searchPlaceholder: 'Hae asemia',
    addFavorite: 'Lisää suosikkeihin',
    removeFavorite: 'Poista suosikeista',
    noMatches: 'Yksikään asema ei vastaa hakua',
  },
  sk: {
    pinnedLabel: 'Obľúbené a nedávne',
    searchPlaceholder: 'Hľadať stanice',
    addFavorite: 'Pridať medzi obľúbené',
    removeFavorite: 'Odstrániť z obľúbených',
    noMatches: 'Vyhľadávaniu nezodpovedá žiadna stanica',
  },
  sr: {
    pinnedLabel: 'Омиљене и недавне',
    searchPlaceholder: 'Претражи станице',
    addFavorite: 'Додај у омиљене',
    removeFavorite: 'Уклони из омиљених',
    noMatches: 'Ниједна станица не одговара претрази',
  },
  ja: {
    pinnedLabel: 'お気に入りと最近',
    searchPlaceholder: '局を検索',
    addFavorite: 'お気に入りに追加',
    removeFavorite: 'お気に入りから削除',
    noMatches: '検索に一致する局はありません',
  },
  zh: {
    pinnedLabel: '收藏与最近',
    searchPlaceholder: '搜索电台',
    addFavorite: '加入收藏',
    removeFavorite: '取消收藏',
    noMatches: '没有符合搜索的电台',
  },
  ko: {
    pinnedLabel: '즐겨찾기 및 최근',
    searchPlaceholder: '방송국 검색',
    addFavorite: '즐겨찾기에 추가',
    removeFavorite: '즐겨찾기에서 삭제',
    noMatches: '검색과 일치하는 방송국이 없습니다',
  },
  vi: {
    pinnedLabel: 'Yêu thích & gần đây',
    searchPlaceholder: 'Tìm đài',
    addFavorite: 'Thêm vào yêu thích',
    removeFavorite: 'Xóa khỏi yêu thích',
    noMatches: 'Không có đài nào khớp với tìm kiếm',
  },
  id: {
    pinnedLabel: 'Favorit & terbaru',
    searchPlaceholder: 'Cari stasiun',
    addFavorite: 'Tambahkan ke favorit',
    removeFavorite: 'Hapus dari favorit',
    noMatches: 'Tidak ada stasiun yang cocok',
  },
  hi: {
    pinnedLabel: 'पसंदीदा और हाल के',
    searchPlaceholder: 'स्टेशन खोजें',
    addFavorite: 'पसंदीदा में जोड़ें',
    removeFavorite: 'पसंदीदा से हटाएँ',
    noMatches: 'खोज से कोई स्टेशन मेल नहीं खाता',
  },
  bn: {
    pinnedLabel: 'প্রিয় ও সাম্প্রতিক',
    searchPlaceholder: 'স্টেশন খুঁজুন',
    addFavorite: 'প্রিয়তে যোগ করুন',
    removeFavorite: 'প্রিয় থেকে সরান',
    noMatches: 'অনুসন্ধানের সাথে কোনো স্টেশন মেলেনি',
  },
  ar: {
    pinnedLabel: 'المفضلة والأخيرة',
    searchPlaceholder: 'ابحث عن محطة',
    addFavorite: 'أضف إلى المفضلة',
    removeFavorite: 'أزل من المفضلة',
    noMatches: 'لا توجد محطات مطابقة للبحث',
  },
  he: {
    pinnedLabel: 'מועדפים ואחרונים',
    searchPlaceholder: 'חיפוש תחנות',
    addFavorite: 'הוספה למועדפים',
    removeFavorite: 'הסרה מהמועדפים',
    noMatches: 'אין תחנות שתואמות לחיפוש',
  },
  fa: {
    pinnedLabel: 'برگزیده‌ها و اخیر',
    searchPlaceholder: 'جستجوی ایستگاه',
    addFavorite: 'افزودن به برگزیده‌ها',
    removeFavorite: 'حذف از برگزیده‌ها',
    noMatches: 'هیچ ایستگاهی با جستجو مطابقت ندارد',
  },
};

export function getEmbedStationCopy(locale: string | null | undefined): EmbedStationCopy {
  if (locale && isLocale(locale)) return EMBED_STATION_COPY[locale];
  return EMBED_STATION_COPY[DEFAULT_LOCALE];
}
