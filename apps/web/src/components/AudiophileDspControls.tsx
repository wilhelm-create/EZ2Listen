'use client';

import React from 'react';
import { Flame, Headphones, ShieldCheck, Waves } from 'lucide-react';
import {
  CROSSFEED_PRESETS,
  WARMTH_MODES,
  resolveAudiophileDspProfile,
  type CrossfeedPreset,
  type WarmthMode,
} from '@ez2listen/core';
import { ALL_TARGET_LOCALES, type TargetLocale } from '../lib/i18n/locales';

export interface AudiophileDspCopy {
  sectionLabel: string;
  dspActiveBadge: string;
  dspBypassBadge: string;
  dspStandbyBadge: string;
  crossfeedTitle: string;
  crossfeedDesc: string;
  crossfeedPresets: Record<CrossfeedPreset, string>;
  warmthTitle: string;
  warmthDesc: string;
  warmthModes: Record<WarmthMode, string>;
  bypassReadout: string;
  bleedSuffix: string;
  corsNotice: string;
}

const TARGET_LOCALE_SET: ReadonlySet<string> = new Set(ALL_TARGET_LOCALES);

function isTargetLocale(value: string): value is TargetLocale {
  return TARGET_LOCALE_SET.has(value);
}

const AUDIOPHILE_DSP_COPY: Readonly<
  Partial<Record<TargetLocale, AudiophileDspCopy>> & { en: AudiophileDspCopy }
> = {
  en: {
    sectionLabel: 'Audiophile Headphone DSP',
    dspActiveBadge: 'DSP Active',
    dspBypassBadge: 'CORS Safe Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Headphone Crossfeed',
    crossfeedDesc: 'Bauer/Meier interaural delay & low-pass bleed to reduce headphone fatigue.',
    crossfeedPresets: {
      off: 'Off',
      natural: 'Natural',
      studio: 'Studio',
    },
    warmthTitle: 'Analog Warmth DSP',
    warmthDesc: '2x oversampled soft saturation with subtle low/high harmonic shelving.',
    warmthModes: {
      off: 'Off',
      'tube-warmth': 'Tube Warmth',
      'tape-air': 'Tape Air',
    },
    bypassReadout: 'Bit-transparent unity bypass',
    bleedSuffix: 'bleed',
    corsNotice:
      'Active stream does not send CORS audio headers — playing direct without interruption. DSP engages automatically on soundscapes, offline packs & CORS streams.',
  },
  ro: {
    sectionLabel: 'DSP Audiofil pentru Căști',
    dspActiveBadge: 'DSP Activ',
    dspBypassBadge: 'Bypass Sigur CORS',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed pentru Căști',
    crossfeedDesc: 'Întârziere interaurală Bauer/Meier și filtru trece-jos pentru ascultare naturală.',
    crossfeedPresets: {
      off: 'Oprit',
      natural: 'Natural',
      studio: 'Studio',
    },
    warmthTitle: 'Căldură Analogică DSP',
    warmthDesc: 'Saturație armonică 2x oversampled cu egalizare subtilă joase/înalte.',
    warmthModes: {
      off: 'Oprit',
      'tube-warmth': 'Tuburi',
      'tape-air': 'Bandă & Aer',
    },
    bypassReadout: 'Bypass unitar bit-transparent',
    bleedSuffix: 'bleed',
    corsNotice:
      'Streamul curent nu trimite headere CORS — redarea continuă direct fără întreruperi. DSP-ul pornește automat pe soundscape-uri, pachete offline și streamuri CORS.',
  },
  es: {
    sectionLabel: 'DSP Audiófilo para Auriculares',
    dspActiveBadge: 'DSP Activo',
    dspBypassBadge: 'Bypass CORS Seguro',
    dspStandbyBadge: 'Bit-Transparente',
    crossfeedTitle: 'Crossfeed para Auriculares',
    crossfeedDesc: 'Retardo interaural Bauer/Meier y paso bajo para reducir la fatiga auditiva.',
    crossfeedPresets: {
      off: 'Off',
      natural: 'Natural',
      studio: 'Estudio',
    },
    warmthTitle: 'Calidez Analógica DSP',
    warmthDesc: 'Saturación suave 2x oversampling con ecualización armónica sutil.',
    warmthModes: {
      off: 'Off',
      'tube-warmth': 'Válvulas',
      'tape-air': 'Cinta & Aire',
    },
    bypassReadout: 'Bypass unitario bit-transparente',
    bleedSuffix: 'mezcla',
    corsNotice:
      'La emisora actual no envía cabeceras CORS — reproducción directa segura. El DSP se activa automáticamente en paisajes sonoros y emisoras CORS.',
  },
  de: {
    sectionLabel: 'Audiophiler Kopfhörer-DSP',
    dspActiveBadge: 'DSP Aktiv',
    dspBypassBadge: 'CORS-Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Kopfhörer-Crossfeed',
    crossfeedDesc: 'Bauer/Meier-Laufzeit & Tiefpass gegen Ermüdung beim Kopfhörerhören.',
    crossfeedPresets: {
      off: 'Aus',
      natural: 'Natürlich',
      studio: 'Studio',
    },
    warmthTitle: 'Analoge Wärme DSP',
    warmthDesc: '2x-Oversampling-Sättigung mit feiner Tiefen-/Höhen-Anpassung.',
    warmthModes: {
      off: 'Aus',
      'tube-warmth': 'Röhre',
      'tape-air': 'Tape Air',
    },
    bypassReadout: 'Bit-transparenter Bypass',
    bleedSuffix: 'Anteil',
    corsNotice:
      'Aktiver Stream sendet keine CORS-Header — sichere Direktwiedergabe. DSP greift automatisch bei Soundscapes, Offline-Paketen & CORS-Streams.',
  },
  fr: {
    sectionLabel: 'DSP Audiophile Casque',
    dspActiveBadge: 'DSP Actif',
    dspBypassBadge: 'Bypass CORS Sûr',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed Casque',
    crossfeedDesc: 'Délai interaural Bauer/Meier et passe-bas pour une écoute moins fatigante.',
    crossfeedPresets: {
      off: 'Désactivé',
      natural: 'Naturel',
      studio: 'Studio',
    },
    warmthTitle: 'Chaleur Analogique DSP',
    warmthDesc: 'Saturation douce 2x suréchantillonnée avec égalisation harmonique subtile.',
    warmthModes: {
      off: 'Désactivé',
      'tube-warmth': 'Lampes',
      'tape-air': 'Bande & Air',
    },
    bypassReadout: 'Bypass unitaire bit-transparent',
    bleedSuffix: 'croisé',
    corsNotice:
      'Le flux actif ne fournit pas d’en-têtes CORS — lecture directe sans coupure. Le DSP s’active automatiquement sur les ambiances, packs hors ligne et flux CORS.',
  },
  it: {
    sectionLabel: 'DSP Audiofilo per Cuffie',
    dspActiveBadge: 'DSP Attivo',
    dspBypassBadge: 'Bypass CORS Sicuro',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed Cuffie',
    crossfeedDesc: 'Ritardo interaurale Bauer/Meier e passa-basso per un ascolto naturale.',
    crossfeedPresets: {
      off: 'Spento',
      natural: 'Naturale',
      studio: 'Studio',
    },
    warmthTitle: 'Calore Analogico DSP',
    warmthDesc: 'Saturazione armonica 2x oversampling con shelf bassi/alti delicato.',
    warmthModes: {
      off: 'Spento',
      'tube-warmth': 'Valvolare',
      'tape-air': 'Nastro & Aria',
    },
    bypassReadout: 'Bypass unitario bit-transparent',
    bleedSuffix: 'incrocio',
    corsNotice:
      'Lo stream attivo non invia header CORS — riproduzione diretta senza interruzioni. Il DSP si attiva automaticamente su soundscape, pacchetti offline e stream CORS.',
  },
  pt: {
    sectionLabel: 'DSP Audiófilo para Fones',
    dspActiveBadge: 'DSP Ativo',
    dspBypassBadge: 'Bypass CORS Seguro',
    dspStandbyBadge: 'Bit-Transparente',
    crossfeedTitle: 'Crossfeed para Fones',
    crossfeedDesc: 'Atraso interaural Bauer/Meier e passa-baixa para reduzir a fadiga auditiva.',
    crossfeedPresets: {
      off: 'Desligado',
      natural: 'Natural',
      studio: 'Estúdio',
    },
    warmthTitle: 'Calor Analógico DSP',
    warmthDesc: 'Saturação suave 2x oversampled com equalização harmônica sutil.',
    warmthModes: {
      off: 'Desligado',
      'tube-warmth': 'Válvula',
      'tape-air': 'Fita & Ar',
    },
    bypassReadout: 'Bypass unitário bit-transparente',
    bleedSuffix: 'mescla',
    corsNotice:
      'O stream ativo não envia cabeçalhos CORS — reprodução direta sem interrupção. O DSP ativa automaticamente em paisagens sonoras, pacotes offline e streams CORS.',
  },
  pl: {
    sectionLabel: 'Audiofilski DSP Słuchawkowy',
    dspActiveBadge: 'DSP Aktywny',
    dspBypassBadge: 'Bezpieczny Bypass CORS',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed Słuchawkowy',
    crossfeedDesc: 'Opóźnienie międzyuszne Bauer/Meier i filtr dolnoprzepustowy dla mniejszego zmęczenia.',
    crossfeedPresets: {
      off: 'Wył.',
      natural: 'Naturalny',
      studio: 'Studio',
    },
    warmthTitle: 'Analogowe Ciepło DSP',
    warmthDesc: 'Łagodne nasycenie 2x oversampling z subtelną korekcją półkową.',
    warmthModes: {
      off: 'Wył.',
      'tube-warmth': 'Lampa',
      'tape-air': 'Taśma & Powietrze',
    },
    bypassReadout: 'Jednostkowy bypass bit-transparent',
    bleedSuffix: 'przenikanie',
    corsNotice:
      'Aktywny strumień nie wysyła nagłówków CORS — odtwarzanie bezpośrednie bez przerw. DSP włącza się automatycznie dla pejzaży dźwiękowych, paczek offline i strumieni CORS.',
  },
  el: {
    sectionLabel: 'Ακουστικό DSP Ακουστικών',
    dspActiveBadge: 'DSP Ενεργό',
    dspBypassBadge: 'Ασφαλές CORS Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed Ακουστικών',
    crossfeedDesc: 'Διαωτική καθυστέρηση Bauer/Meier και χαμηλοπερατό φίλτρο για ξεκούραστη ακρόαση.',
    crossfeedPresets: {
      off: 'Κλειστό',
      natural: 'Φυσικό',
      studio: 'Στούντιο',
    },
    warmthTitle: 'Αναλογική Θερμότητα DSP',
    warmthDesc: 'Απαλός κορεσμός 2x oversampling με διακριτικό αρμονικό shelving.',
    warmthModes: {
      off: 'Κλειστό',
      'tube-warmth': 'Λάμπα',
      'tape-air': 'Ταινία & Αέρας',
    },
    bypassReadout: 'Μοναδιαίο bypass bit-transparent',
    bleedSuffix: 'μίξη',
    corsNotice:
      'Η ενεργή ροή δεν στέλνει κεφαλίδες CORS — απευθείας αναπαραγωγή χωρίς διακοπή. Το DSP ενεργοποιείται αυτόματα σε ηχοτοπία, πακέτα offline και ροές CORS.',
  },
  cs: {
    sectionLabel: 'Audiofilní Sluchátkový DSP',
    dspActiveBadge: 'DSP Aktivní',
    dspBypassBadge: 'Bezpečný CORS Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Sluchátkový Crossfeed',
    crossfeedDesc: 'Meziušní zpoždění Bauer/Meier a dolní propust pro menší únavu uší.',
    crossfeedPresets: {
      off: 'Vyp.',
      natural: 'Přirozený',
      studio: 'Studio',
    },
    warmthTitle: 'Analogové Teplo DSP',
    warmthDesc: 'Jemná saturace 2x oversampling s decentním basovým a výškovým shelvingem.',
    warmthModes: {
      off: 'Vyp.',
      'tube-warmth': 'Elektronka',
      'tape-air': 'Páska & Vzduch',
    },
    bypassReadout: 'Jednotkový bit-transparent bypass',
    bleedSuffix: 'přeslech',
    corsNotice:
      'Aktivní stream neposílá hlavičky CORS — přehrávání pokračuje přímo bez přerušení. DSP se zapíná automaticky pro zvukové kulisy, offline balíčky a CORS streamy.',
  },
  hr: {
    sectionLabel: 'Audiofilski DSP za Slušalice',
    dspActiveBadge: 'DSP Aktivan',
    dspBypassBadge: 'Sigurni CORS Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed za Slušalice',
    crossfeedDesc: 'Bauer/Meier međuuhno kašnjenje i niskopropusni filtar za prirodnije slušanje.',
    crossfeedPresets: {
      off: 'Isklj.',
      natural: 'Prirodno',
      studio: 'Studio',
    },
    warmthTitle: 'Analogna Toplina DSP',
    warmthDesc: 'Blaga saturacija uz 2x oversampling i suptilni harmonijski shelving.',
    warmthModes: {
      off: 'Isklj.',
      'tube-warmth': 'Cijevi',
      'tape-air': 'Traka & Zrak',
    },
    bypassReadout: 'Jedinični bit-transparent bypass',
    bleedSuffix: 'prijelaz',
    corsNotice:
      'Aktivni stream ne šalje CORS zaglavlja — izravna reprodukcija bez prekida. DSP se automatski uključuje za zvučne kulise, offline pakete i CORS streamove.',
  },
  nl: {
    sectionLabel: 'Audiofiele Koptelefoon-DSP',
    dspActiveBadge: 'DSP Actief',
    dspBypassBadge: 'Veilige CORS-Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Koptelefoon-Crossfeed',
    crossfeedDesc: 'Bauer/Meier-vertraging en laagdoorlaatfilter tegen luistermoeheid.',
    crossfeedPresets: {
      off: 'Uit',
      natural: 'Natuurlijk',
      studio: 'Studio',
    },
    warmthTitle: 'Analoge Warmte DSP',
    warmthDesc: '2x oversampled zachte verzadiging met subtiele laag/hoog-shelving.',
    warmthModes: {
      off: 'Uit',
      'tube-warmth': 'Buizen',
      'tape-air': 'Tape & Lucht',
    },
    bypassReadout: 'Bit-transparente unity bypass',
    bleedSuffix: 'overspraak',
    corsNotice:
      'De actieve stream stuurt geen CORS-headers — directe weergave zonder onderbreking. DSP schakelt automatisch in bij soundscapes, offline pakketten en CORS-streams.',
  },
  hu: {
    sectionLabel: 'Audiofil Fejhallgató DSP',
    dspActiveBadge: 'DSP Aktív',
    dspBypassBadge: 'Biztonságos CORS Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Fejhallgató Crossfeed',
    crossfeedDesc: 'Bauer/Meier fülközi késleltetés és aluláteresztő szűrő a kíméletes hallgatáshoz.',
    crossfeedPresets: {
      off: 'Ki',
      natural: 'Természetes',
      studio: 'Stúdió',
    },
    warmthTitle: 'Analóg Melegség DSP',
    warmthDesc: '2x túlmintavételezett lágy szaturáció finom mély/magas emeléssel.',
    warmthModes: {
      off: 'Ki',
      'tube-warmth': 'Csöves',
      'tape-air': 'Szalag & Levegő',
    },
    bypassReadout: 'Bit-transzparens unity bypass',
    bleedSuffix: 'áthallás',
    corsNotice:
      'Az aktív stream nem küld CORS fejlécet — zavartalan közvetlen lejátszás. A DSP automatikusan aktiválódik hangtájaknál, offline csomagoknál és CORS streameknél.',
  },
  bg: {
    sectionLabel: 'Аудиофилски DSP за Слушалки',
    dspActiveBadge: 'DSP Активен',
    dspBypassBadge: 'Сигурен CORS Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed за Слушалки',
    crossfeedDesc: 'Интераурално закъснение Bauer/Meier и нискочестотен филтър за по-малко умора.',
    crossfeedPresets: {
      off: 'Изкл.',
      natural: 'Естествен',
      studio: 'Студио',
    },
    warmthTitle: 'Аналогова Топлина DSP',
    warmthDesc: 'Меко насищане с 2x oversampling и фина хармонична корекция.',
    warmthModes: {
      off: 'Изкл.',
      'tube-warmth': 'Лампов',
      'tape-air': 'Лента & Въздух',
    },
    bypassReadout: 'Единичен bit-transparent bypass',
    bleedSuffix: 'преливане',
    corsNotice:
      'Активният поток не изпраща CORS хедъри — директно възпроизвеждане без прекъсване. DSP се включва автоматично за звукови пейзажи, офлайн пакети и CORS потоци.',
  },
  ru: {
    sectionLabel: 'Аудиофильский DSP для Наушников',
    dspActiveBadge: 'DSP Активен',
    dspBypassBadge: 'Безопасный CORS-Обход',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed для Наушников',
    crossfeedDesc: 'Межушная задержка Bauer/Meier и ФНЧ для снижения утомляемости.',
    crossfeedPresets: {
      off: 'Выкл.',
      natural: 'Естеств.',
      studio: 'Студия',
    },
    warmthTitle: 'Аналоговая Теплота DSP',
    warmthDesc: 'Мягкое насыщение с 2x оверсэмплингом и деликатным шельфом НЧ/ВЧ.',
    warmthModes: {
      off: 'Выкл.',
      'tube-warmth': 'Лампа',
      'tape-air': 'Лента и Воздух',
    },
    bypassReadout: 'Единичный bit-transparent обход',
    bleedSuffix: 'подмес',
    corsNotice:
      'Текущий поток не передаёт CORS-заголовки — прямое воспроизведение без перерывов. DSP автоматически включается для саундскейпов, офлайн-паков и CORS-потоков.',
  },
  tr: {
    sectionLabel: 'Odyofil Kulaklık DSP',
    dspActiveBadge: 'DSP Aktif',
    dspBypassBadge: 'Güvenli CORS Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Kulaklık Crossfeed',
    crossfeedDesc: 'Kulaklık yorgunluğunu azaltmak için Bauer/Meier gecikme ve alçak geçiren filtre.',
    crossfeedPresets: {
      off: 'Kapalı',
      natural: 'Doğal',
      studio: 'Stüdyo',
    },
    warmthTitle: 'Analog Sıcaklık DSP',
    warmthDesc: 'İnce bas/tiz raf eşitlemeli 2x oversampled yumuşak doygunluk.',
    warmthModes: {
      off: 'Kapalı',
      'tube-warmth': 'Lambalı',
      'tape-air': 'Bant & Hava',
    },
    bypassReadout: 'Bit-transparent birim bypass',
    bleedSuffix: 'karışım',
    corsNotice:
      'Aktif yayın CORS başlıkları göndermiyor — kesintisiz doğrudan oynatma sürüyor. DSP ses ortamları, çevrimdışı paketler ve CORS yayınlarında otomatik devreye girer.',
  },
  uk: {
    sectionLabel: 'Аудіофільський DSP для Навушників',
    dspActiveBadge: 'DSP Активний',
    dspBypassBadge: 'Безпечний CORS-Обхід',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed для Навушників',
    crossfeedDesc: 'Міжвушна затримка Bauer/Meier і ФНЧ для зменшення втоми під час слухання.',
    crossfeedPresets: {
      off: 'Вимк.',
      natural: 'Природний',
      studio: 'Студія',
    },
    warmthTitle: 'Аналогова Теплота DSP',
    warmthDesc: 'М’яке насичення з 2x оверсемплінгом і делікатним шельфом НЧ/ВЧ.',
    warmthModes: {
      off: 'Вимк.',
      'tube-warmth': 'Лампа',
      'tape-air': 'Стрічка й Повітря',
    },
    bypassReadout: 'Одиничний bit-transparent обхід',
    bleedSuffix: 'підміс',
    corsNotice:
      'Активний потік не надсилає CORS-заголовків — пряме відтворення без перерв. DSP автоматично вмикається для саундскейпів, офлайн-пакетів і CORS-потоків.',
  },
  sv: {
    sectionLabel: 'Audiofil Hörlurs-DSP',
    dspActiveBadge: 'DSP Aktiv',
    dspBypassBadge: 'Säker CORS-Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Hörlurs-Crossfeed',
    crossfeedDesc: 'Bauer/Meier-fördröjning och lågpassfilter för minskad lyssningströtthet.',
    crossfeedPresets: {
      off: 'Av',
      natural: 'Naturlig',
      studio: 'Studio',
    },
    warmthTitle: 'Analog Värme DSP',
    warmthDesc: '2x översamplad mjuk mättnad med subtil bas/diskant-shelving.',
    warmthModes: {
      off: 'Av',
      'tube-warmth': 'Rör',
      'tape-air': 'Band & Luft',
    },
    bypassReadout: 'Bit-transparent unity bypass',
    bleedSuffix: 'överhörning',
    corsNotice:
      'Den aktiva strömmen skickar inga CORS-huvuden — direktuppspelning utan avbrott. DSP aktiveras automatiskt för ljudlandskap, offlinepaket och CORS-strömmar.',
  },
  da: {
    sectionLabel: 'Audiofil Hovedtelefon-DSP',
    dspActiveBadge: 'DSP Aktiv',
    dspBypassBadge: 'Sikker CORS-Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Hovedtelefon-Crossfeed',
    crossfeedDesc: 'Bauer/Meier-forsinkelse og lavpasfilter for mere afslappet lytning.',
    crossfeedPresets: {
      off: 'Fra',
      natural: 'Naturlig',
      studio: 'Studie',
    },
    warmthTitle: 'Analog Varme DSP',
    warmthDesc: '2x oversamplet blød mætning med diskret bas/diskant-shelving.',
    warmthModes: {
      off: 'Fra',
      'tube-warmth': 'Rør',
      'tape-air': 'Bånd & Luft',
    },
    bypassReadout: 'Bit-transparent unity bypass',
    bleedSuffix: 'krydstale',
    corsNotice:
      'Den aktive stream sender ikke CORS-headere — direkte afspilning uden afbrydelse. DSP aktiveres automatisk på lydlandskaber, offlinepakker og CORS-streams.',
  },
  fi: {
    sectionLabel: 'Audiofiili Kuuloke-DSP',
    dspActiveBadge: 'DSP Aktiivinen',
    dspBypassBadge: 'Turvallinen CORS-Ohitus',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Kuuloke-Crossfeed',
    crossfeedDesc: 'Bauer/Meier-viive ja alipäästösuodin vähentämään kuulokekuuntelun rasitusta.',
    crossfeedPresets: {
      off: 'Pois',
      natural: 'Luonnollinen',
      studio: 'Studio',
    },
    warmthTitle: 'Analoginen Lämpö DSP',
    warmthDesc: '2x ylinäytteistetty pehmeä saturaatio hienovaraisella hyllykorjauksella.',
    warmthModes: {
      off: 'Pois',
      'tube-warmth': 'Putki',
      'tape-air': 'Nauha & Ilma',
    },
    bypassReadout: 'Bit-transparent ohitus',
    bleedSuffix: 'ristisyöttö',
    corsNotice:
      'Aktiivinen suoratoisto ei lähetä CORS-otsikoita — suora toisto jatkuu keskeytyksettä. DSP kytkeytyy automaattisesti äänimaisemissa, offline-paketeissa ja CORS-virroissa.',
  },
  sk: {
    sectionLabel: 'Audiofilský Slúchadlový DSP',
    dspActiveBadge: 'DSP Aktívny',
    dspBypassBadge: 'Bezpečný CORS Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Slúchadlový Crossfeed',
    crossfeedDesc: 'Medziušné oneskorenie Bauer/Meier a dolnopriepustný filter pre prirodzený zvuk.',
    crossfeedPresets: {
      off: 'Vyp.',
      natural: 'Prirodzený',
      studio: 'Štúdio',
    },
    warmthTitle: 'Analógové Teplo DSP',
    warmthDesc: 'Jemná saturácia 2x oversampling s decentným basovým a výškovým shelvingom.',
    warmthModes: {
      off: 'Vyp.',
      'tube-warmth': 'Elektrónka',
      'tape-air': 'Páska & Vzduch',
    },
    bypassReadout: 'Jednotkový bit-transparent bypass',
    bleedSuffix: 'presluch',
    corsNotice:
      'Aktívny stream neposiela hlavičky CORS — prehrávanie pokračuje priamo bez prerušenia. DSP sa zapína automaticky pre zvukové kulisy, offline balíčky a CORS streamy.',
  },
  sr: {
    sectionLabel: 'Аудиофилски DSP за Слушалице',
    dspActiveBadge: 'DSP Активан',
    dspBypassBadge: 'Сигурни CORS Bypass',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed за Слушалице',
    crossfeedDesc: 'Bauer/Meier међуушно кашњење и нископропусни филтер за природније слушање.',
    crossfeedPresets: {
      off: 'Искљ.',
      natural: 'Природно',
      studio: 'Студио',
    },
    warmthTitle: 'Аналогна Топлина DSP',
    warmthDesc: 'Блага сатурација уз 2x oversampling и суптилни хармонијски shelving.',
    warmthModes: {
      off: 'Искљ.',
      'tube-warmth': 'Цеви',
      'tape-air': 'Трака & Ваздух',
    },
    bypassReadout: 'Јединични bit-transparent bypass',
    bleedSuffix: 'прелаз',
    corsNotice:
      'Активни стрим не шаље CORS заглавља — директна репродукција без прекида. DSP се аутоматски укључује за звучне пејзаже, офлајн пакете и CORS стримове.',
  },
  ja: {
    sectionLabel: 'オーディオファイル ヘッドホンDSP',
    dspActiveBadge: 'DSP 有効',
    dspBypassBadge: 'CORS 安全バイパス',
    dspStandbyBadge: 'ビットトランスペアレント',
    crossfeedTitle: 'ヘッドホン クロスフィード',
    crossfeedDesc: 'Bauer/Meier 両耳間遅延とローパスフィルターで聴き疲れを軽減します。',
    crossfeedPresets: {
      off: 'オフ',
      natural: 'ナチュラル',
      studio: 'スタジオ',
    },
    warmthTitle: 'アナログウォームス DSP',
    warmthDesc: '2倍オーバーサンプリングのソフト飽和と繊細な低高域シェルビング。',
    warmthModes: {
      off: 'オフ',
      'tube-warmth': '真空管',
      'tape-air': 'テープ&エアー',
    },
    bypassReadout: 'ビットトランスペアレント・バイパス',
    bleedSuffix: 'ブリード',
    corsNotice:
      '現在のストリームはCORSヘッダーを返さないため、途切れず直接再生中です。サウンドスケープ、オフラインパック、CORS対応局でDSPが自動適用されます。',
  },
  zh: {
    sectionLabel: '发烧级耳机 DSP',
    dspActiveBadge: 'DSP 已启用',
    dspBypassBadge: 'CORS 安全直通',
    dspStandbyBadge: '无损直通',
    crossfeedTitle: '耳机交叉馈送 (Crossfeed)',
    crossfeedDesc: 'Bauer/Meier 双耳延迟与低通串音，缓解耳机长时间聆听疲劳。',
    crossfeedPresets: {
      off: '关闭',
      natural: '自然',
      studio: '录音室',
    },
    warmthTitle: '模拟温暖度 DSP',
    warmthDesc: '2倍过采样柔和饱和，搭配细腻高低频搁架均衡。',
    warmthModes: {
      off: '关闭',
      'tube-warmth': '电子管',
      'tape-air': '磁带空气感',
    },
    bypassReadout: '无损单位直通',
    bleedSuffix: '串音',
    corsNotice:
      '当前电台流未提供 CORS 音频头，已安全直连播放不中断。DSP 将在离线声景、离线包及支持 CORS 的电台自动启用。',
  },
  ko: {
    sectionLabel: '오디오파일 헤드폰 DSP',
    dspActiveBadge: 'DSP 활성',
    dspBypassBadge: 'CORS 안전 바이패스',
    dspStandbyBadge: '비트 투명',
    crossfeedTitle: '헤드폰 크로스피드',
    crossfeedDesc: 'Bauer/Meier 양이 지연 및 로우패스 블리드로 청취 피로를 줄입니다.',
    crossfeedPresets: {
      off: '끔',
      natural: '내추럴',
      studio: '스튜디오',
    },
    warmthTitle: '아날로그 웜스 DSP',
    warmthDesc: '2배 오버샘플링 소프트 새추레이션과 섬세한 저·고역 쉘빙.',
    warmthModes: {
      off: '끔',
      'tube-warmth': '진공관',
      'tape-air': '테이프 & 에어',
    },
    bypassReadout: '비트 투명 유니티 바이패스',
    bleedSuffix: '블리드',
    corsNotice:
      '현재 스트림에 CORS 헤더가 없어 끊김 없이 직접 재생 중입니다. 사운드스케이프, 오프라인 팩 및 CORS 스트림에서 DSP가 자동 활성화됩니다.',
  },
  vi: {
    sectionLabel: 'DSP Tai Nghe Audiophile',
    dspActiveBadge: 'DSP Đang Bật',
    dspBypassBadge: 'Bypass CORS An Toàn',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed Tai Nghe',
    crossfeedDesc: 'Độ trễ hai tai Bauer/Meier và lọc thông thấp giúp nghe lâu không mỏi.',
    crossfeedPresets: {
      off: 'Tắt',
      natural: 'Tự nhiên',
      studio: 'Phòng thu',
    },
    warmthTitle: 'Độ Ấm Analog DSP',
    warmthDesc: 'Bão hòa mềm 2x oversampling kèm cân bằng âm sắc trầm/bổng tinh tế.',
    warmthModes: {
      off: 'Tắt',
      'tube-warmth': 'Đèn',
      'tape-air': 'Băng & Thoáng',
    },
    bypassReadout: 'Bypass đơn vị bit-transparent',
    bleedSuffix: 'trộn kênh',
    corsNotice:
      'Luồng hiện tại không gửi tiêu đề CORS — phát trực tiếp không gián đoạn. DSP tự kích hoạt trên âm cảnh, gói ngoại tuyến và luồng CORS.',
  },
  id: {
    sectionLabel: 'DSP Headphone Audiofil',
    dspActiveBadge: 'DSP Aktif',
    dspBypassBadge: 'Bypass CORS Aman',
    dspStandbyBadge: 'Bit-Transparent',
    crossfeedTitle: 'Crossfeed Headphone',
    crossfeedDesc: 'Tunda interaural Bauer/Meier dan filter low-pass untuk mengurangi lelah telinga.',
    crossfeedPresets: {
      off: 'Mati',
      natural: 'Natural',
      studio: 'Studio',
    },
    warmthTitle: 'Kehangatan Analog DSP',
    warmthDesc: 'Saturasi lembut 2x oversampling dengan shelving rendah/tinggi yang halus.',
    warmthModes: {
      off: 'Mati',
      'tube-warmth': 'Tabung',
      'tape-air': 'Pita & Udara',
    },
    bypassReadout: 'Bypass unitas bit-transparent',
    bleedSuffix: 'campuran',
    corsNotice:
      'Stream aktif tidak mengirim header CORS — pemutaran langsung tetap berjalan lancar. DSP aktif otomatis di soundscape, paket offline, dan stream CORS.',
  },
  hi: {
    sectionLabel: 'ऑडियोफाइल हेडफ़ोन DSP',
    dspActiveBadge: 'DSP सक्रिय',
    dspBypassBadge: 'सुरक्षित CORS बायपास',
    dspStandbyBadge: 'बिट-ट्रांसपेरेंट',
    crossfeedTitle: 'हेडफ़ोन क्रॉसफ़ीड',
    crossfeedDesc: 'कानों की थकान कम करने के लिए Bauer/Meier डिले और लो-पास फ़िल्टर।',
    crossfeedPresets: {
      off: 'बंद',
      natural: 'नेचुरल',
      studio: 'स्टूडियो',
    },
    warmthTitle: 'एनालॉग वॉर्मथ DSP',
    warmthDesc: 'सूक्ष्म लो/हाई शेल्विंग के साथ 2x ओवरसैंपल्ड सॉफ्ट सैचुरेशन।',
    warmthModes: {
      off: 'बंद',
      'tube-warmth': 'ट्यूब',
      'tape-air': 'टेप और एयर',
    },
    bypassReadout: 'बिट-ट्रांसपेरेंट यूनिटी बायपास',
    bleedSuffix: 'ब्लीड',
    corsNotice:
      'सक्रिय स्ट्रीम CORS हेडर नहीं भेजती — बिना रुकावट सीधा प्लेबैक जारी है। साउंडस्केप, ऑफ़लाइन पैक और CORS स्ट्रीम पर DSP अपने-आप सक्रिय होगा।',
  },
  bn: {
    sectionLabel: 'অডিওফাইল হেডফোন DSP',
    dspActiveBadge: 'DSP সক্রিয়',
    dspBypassBadge: 'নিরাপদ CORS বাইপাস',
    dspStandbyBadge: 'বিট-ট্রান্সপারেন্ট',
    crossfeedTitle: 'হেডফোন ক্রসফিড',
    crossfeedDesc: 'কানের ক্লান্তি কমাতে Bauer/Meier ডিলে ও লো-পাস ফিল্টার।',
    crossfeedPresets: {
      off: 'বন্ধ',
      natural: 'স্বাভাবিক',
      studio: 'স্টুডিও',
    },
    warmthTitle: 'অ্যানালগ ওয়ার্মথ DSP',
    warmthDesc: 'সূক্ষ্ম লো/হাই শেল্ভিংসহ 2x ওভারস্যাম্পলড সফট স্যাচুরেশন।',
    warmthModes: {
      off: 'বন্ধ',
      'tube-warmth': 'টিউব',
      'tape-air': 'টেপ ও এয়ার',
    },
    bypassReadout: 'বিট-ট্রান্সপারেন্ট ইউনিটি বাইপাস',
    bleedSuffix: 'ব্লিড',
    corsNotice:
      'সক্রিয় স্ট্রিমটি CORS হেডার পাঠায় না — নিরবচ্ছিন্ন সরাসরি প্লেব্যাক চলছে। সাউন্ডস্কেপ, অফলাইন প্যাক ও CORS স্ট্রিমে DSP স্বয়ংক্রিয়ভাবে চালু হয়।',
  },
  ar: {
    sectionLabel: 'معالج DSP لسماعات الأوديوفايل',
    dspActiveBadge: 'DSP نشط',
    dspBypassBadge: 'تجاوز CORS آمن',
    dspStandbyBadge: 'شفاف بالبت',
    crossfeedTitle: 'كروسفيد السماعات',
    crossfeedDesc: 'تأخير أذني Bauer/Meier ومرشح تمرير منخفض لتقليل إجهاد السمع.',
    crossfeedPresets: {
      off: 'إيقاف',
      natural: 'طبيعي',
      studio: 'ستوديو',
    },
    warmthTitle: 'دفء تناظري DSP',
    warmthDesc: 'تشبع ناعم 2x oversampling مع معادلة ترددات منخفضة وعالية دقيقة.',
    warmthModes: {
      off: 'إيقاف',
      'tube-warmth': 'أنبوبي',
      'tape-air': 'شريط وهواء',
    },
    bypassReadout: 'تجاوز أحادي شفاف بالبت',
    bleedSuffix: 'مزج',
    corsNotice:
      'البث النشط لا يرسل ترويسات CORS — يستمر التشغيل المباشر دون انقطاع. يعمل DSP تلقائياً مع المشاهد الصوتية والحزم غير المتصلة وبثوث CORS.',
  },
  he: {
    sectionLabel: 'DSP אודיופילי לאוזניות',
    dspActiveBadge: 'DSP פעיל',
    dspBypassBadge: 'מעקף CORS בטוח',
    dspStandbyBadge: 'שקוף-ביטים',
    crossfeedTitle: 'קרוספיד לאוזניות',
    crossfeedDesc: 'השהיית Bauer/Meier ומסנן נמוכים להפחתת עייפות האזנה.',
    crossfeedPresets: {
      off: 'כבוי',
      natural: 'טבעי',
      studio: 'אולפן',
    },
    warmthTitle: 'חמימות אנלוגית DSP',
    warmthDesc: 'רוויה עדינה ב-2x oversampling עם מדפי בס וטרבל מאוזנים.',
    warmthModes: {
      off: 'כבוי',
      'tube-warmth': 'מנורות',
      'tape-air': 'טייפ ואוויר',
    },
    bypassReadout: 'מעקף יחידה שקוף-ביטים',
    bleedSuffix: 'מיזוג',
    corsNotice:
      'השידור הפעיל אינו שולח כותרות CORS — הניגון הישיר נמשך ללא הפרעה. ה-DSP מופעל אוטומטית בנופי קול, חבילות אופליין ושידורי CORS.',
  },
  fa: {
    sectionLabel: 'پردازشگر DSP هدفون آدیوفایل',
    dspActiveBadge: 'DSP فعال',
    dspBypassBadge: 'بای‌پس امن CORS',
    dspStandbyBadge: 'بیت-ترنسپرنت',
    crossfeedTitle: 'کراس‌فید هدفون',
    crossfeedDesc: 'تأخیر دوگوشی Bauer/Meier و فیلتر پایین‌گذر برای کاهش خستگی شنیداری.',
    crossfeedPresets: {
      off: 'خاموش',
      natural: 'طبیعی',
      studio: 'استودیو',
    },
    warmthTitle: 'گرمای آنالوگ DSP',
    warmthDesc: 'اشباع نرم 2x oversampling همراه با اکولایزر ظریف بم و زیر.',
    warmthModes: {
      off: 'خاموش',
      'tube-warmth': 'لامپی',
      'tape-air': 'نوار و هوا',
    },
    bypassReadout: 'بای‌پس واحد بیت-ترنسپرنت',
    bleedSuffix: 'ترکیب',
    corsNotice:
      'جریان فعال هدر CORS ارسال نمی‌کند — پخش مستقیم بدون وقفه ادامه دارد. DSP به‌طور خودکار روی صداهای محیطی، بسته‌های آفلاین و استریم‌های CORS فعال می‌شود.',
  },
};

export function hasAudiophileDspLocaleCopy(locale: string | undefined): boolean {
  const normalized = (locale ?? 'en').toLowerCase().split('-')[0] ?? 'en';
  return isTargetLocale(normalized) && Boolean(AUDIOPHILE_DSP_COPY[normalized]);
}

export function getAudiophileDspCopy(locale: string | undefined): AudiophileDspCopy {
  const normalized = (locale ?? 'en').toLowerCase().split('-')[0] ?? 'en';
  return (isTargetLocale(normalized) ? AUDIOPHILE_DSP_COPY[normalized] : undefined) ?? AUDIOPHILE_DSP_COPY.en;
}

function formatDb(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)} dB`;
}

function formatKhz(hz: number): string {
  return hz >= 1000 ? `${(hz / 1000).toFixed(1)} kHz` : `${Math.round(hz)} Hz`;
}

export interface AudiophileDspControlsProps {
  locale: string;
  dspActive: boolean;
  crossfeedPreset: CrossfeedPreset;
  warmthMode: WarmthMode;
  onSelectCrossfeedPreset: (preset: CrossfeedPreset) => void;
  onSelectWarmthMode: (mode: WarmthMode) => void;
}

export function AudiophileDspControls({
  locale,
  dspActive,
  crossfeedPreset,
  warmthMode,
  onSelectCrossfeedPreset,
  onSelectWarmthMode,
}: AudiophileDspControlsProps) {
  const copy = getAudiophileDspCopy(locale);
  const profile = resolveAudiophileDspProfile(crossfeedPreset, warmthMode);

  const crossfeedReadout = profile.crossfeed.enabled
    ? `${Math.round(profile.crossfeed.delaySec * 1_000_000)} µs · ${Math.round(profile.crossfeed.lpfHz)} Hz LPF · ${Math.round(profile.crossfeed.feedGain * 100)}% ${copy.bleedSuffix}`
    : copy.bypassReadout;

  const warmthReadout = profile.warmth.enabled
    ? `${profile.warmth.oversample} OS · ${formatDb(profile.warmth.lowShelf.gainDb)} @ ${formatKhz(profile.warmth.lowShelf.frequencyHz)} · ${formatDb(profile.warmth.highShelf.gainDb)} @ ${formatKhz(profile.warmth.highShelf.frequencyHz)}`
    : copy.bypassReadout;

  const statusTone =
    dspActive && profile.anyActive
      ? 'border-[#3b6df6]/30 bg-[#3b6df6]/10 text-[#2554d9] dark:border-sky-400/30 dark:bg-sky-400/15 dark:text-sky-300'
      : !dspActive && profile.anyActive
        ? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200'
        : 'border-slate-900/10 bg-slate-900/5 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300';

  const statusLabel =
    dspActive && profile.anyActive
      ? copy.dspActiveBadge
      : !dspActive && profile.anyActive
        ? copy.dspBypassBadge
        : copy.dspStandbyBadge;

  return (
    <div className="space-y-3" data-testid="audiophile-dsp-controls">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
          <Waves className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
          {copy.sectionLabel}
        </span>
        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusTone}`}
          data-testid="audiophile-dsp-status"
        >
          <ShieldCheck className="h-3 w-3 shrink-0" />
          {statusLabel}
        </span>
      </div>

      {/* Headphone Crossfeed Segmented Preset Selector */}
      <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-3 dark:border-white/10 dark:bg-slate-900/50">
        <div className="flex min-w-0 items-start gap-2.5">
          <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-800 dark:text-slate-100">
              {copy.crossfeedTitle}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              {copy.crossfeedDesc}
            </p>
          </div>
        </div>

        <div
          className="mt-2.5 grid grid-cols-3 gap-1.5"
          role="group"
          aria-label={copy.crossfeedTitle}
        >
          {CROSSFEED_PRESETS.map((preset) => {
            const selected = crossfeedPreset === preset;
            return (
              <button
                key={preset}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectCrossfeedPreset(preset)}
                className={`min-h-[44px] min-w-[44px] rounded-xl px-1.5 text-xs leading-tight font-medium break-words transition motion-reduce:transition-none sm:px-2 ${
                  selected
                    ? 'bg-[#3b6df6] text-white shadow-sm shadow-[#3b6df6]/30'
                    : 'border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {copy.crossfeedPresets[preset]}
              </button>
            );
          })}
        </div>

        <p
          className="mt-2 break-words font-mono text-[11px] text-slate-500 dark:text-slate-400"
          data-testid="crossfeed-readout"
        >
          {crossfeedReadout}
        </p>
      </div>

      {/* Analog Warmth DSP Segmented Mode Selector */}
      <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-3 dark:border-white/10 dark:bg-slate-900/50">
        <div className="flex min-w-0 items-start gap-2.5">
          <Flame className="mt-0.5 h-4 w-4 shrink-0 text-amber-500 dark:text-amber-400" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-slate-800 dark:text-slate-100">
              {copy.warmthTitle}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
              {copy.warmthDesc}
            </p>
          </div>
        </div>

        <div
          className="mt-2.5 grid grid-cols-3 gap-1.5"
          role="group"
          aria-label={copy.warmthTitle}
        >
          {WARMTH_MODES.map((mode) => {
            const selected = warmthMode === mode;
            return (
              <button
                key={mode}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectWarmthMode(mode)}
                className={`min-h-[44px] min-w-[44px] rounded-xl px-1.5 text-xs leading-tight font-medium break-words transition motion-reduce:transition-none sm:px-2 ${
                  selected
                    ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/30 dark:bg-amber-400 dark:text-slate-950'
                    : 'border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                {copy.warmthModes[mode]}
              </button>
            );
          })}
        </div>

        <p
          className="mt-2 break-words font-mono text-[11px] text-slate-500 dark:text-slate-400"
          data-testid="warmth-readout"
        >
          {warmthReadout}
        </p>
      </div>

      {!dspActive && profile.anyActive ? (
        <p className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[11px] leading-snug text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
          {copy.corsNotice}
        </p>
      ) : null}
    </div>
  );
}
