'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { EmbedConfig, EmbedMode, EmbedPreset, Station } from '@ez2listen/core';
import { EMBED_PRESET_META, generateQrMatrix } from '@ez2listen/core';
import {
  History,
  Info,
  Pause,
  Play,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { getStationDisplayName } from '../lib/i18n/display';
import { absoluteSiteUrl, DEFAULT_LOCALE, isLocale, publicPath, type Locale } from '../lib/i18n/locales';
import { getDictionary } from '../lib/i18n/messages';
import { getWebAudioEngine } from '../lib/web-audio-engine';
import {
  EMBED_SEARCH_THRESHOLD,
  buildEmbedStationList,
  buildPinnedEmbedStations,
  filterStationsByQuery,
  findEmbedStation,
  getEmbedStorage,
  parseStationParam,
  pickEmbedStationId,
  pushRecentId,
  readEmbedFavorites,
  readEmbedLastStations,
  readEmbedRecents,
  resolveEmbedStationId,
  resolveFavoriteSet,
  toggleFavoriteForStation,
  withLastStation,
  writeEmbedFavorites,
  writeEmbedLastStations,
  writeEmbedRecents,
  type EmbedLastStationMap,
  type EmbedStationList,
  type EmbedStorage,
} from '../lib/embed-stations';
import { getEmbedStationCopy } from '../lib/embed-stations-copy';
import { BrandLogo } from './BrandLogo';
import {
  parseCountryParam,
  parseWelcomePreset,
  sanitizeAffiliateParam,
  sanitizeStayName,
} from '../lib/stay-params';

export interface EmbedPlayerWidgetProps {
  config: EmbedConfig;
  stations: Station[];
  stayName?: string | null;
  /** Sanitized `?station=<id|slug>`; ignored when not visible for the preset (lobby-safe wins). */
  initialStationId?: string | null;
}

interface KioskCopy {
  proBadge: string;
  proPopoverTitle: string;
  proPopoverBody: string;
  proPopoverClose: string;
  receptionLabel: string;
  qrToggleLabel: string;
  qrCaption: string;
  localBadgePrefix: string;
}

const KIOSK_COPY: Record<Locale, KioskCopy> = {
  en: {
    proBadge: '100% Royalty-Free · PRO-Exempt',
    proPopoverTitle: 'Why Procedural Soundscapes Need No PRO License',
    proPopoverBody:
      'All 8 soundscapes are synthesized mathematically in real time inside your browser via Web Audio API. Zero copyrighted recordings, zero third-party broadcasts, and zero UCMR-ADA / CREDIDAM / UPFR or PRO public-performance repertoire.',
    proPopoverClose: 'Close licensing info',
    receptionLabel: 'Reception & Lobby Kiosk',
    qrToggleLabel: 'Guest QR',
    qrCaption: 'Scan for free sleep & travel audio',
    localBadgePrefix: 'Local',
  },
  ro: {
    proBadge: '100% Fără Taxe UCMR-ADA / Royalty-Free',
    proPopoverTitle: 'De ce sunt scutite de taxe UCMR-ADA / CREDIDAM',
    proPopoverBody:
      'Toate cele 8 peisaje sonore sunt sintetizate matematic în timp real direct în browser prin Web Audio API. Zero înregistrări protejate de drepturi de autor, zero retransmisii radio comerciale și zero repertoriu UCMR-ADA, CREDIDAM sau UPFR.',
    proPopoverClose: 'Închide informațiile legale',
    receptionLabel: 'Kiosk Recepție & Lobby',
    qrToggleLabel: 'QR Oaspeți',
    qrCaption: 'Scanează pentru audio gratuit de somn și călătorie',
    localBadgePrefix: 'Local',
  },
  es: {
    proBadge: '100 % libre de derechos · Sin canon',
    proPopoverTitle: 'Por qué los paisajes sonoros procedurales están exentos',
    proPopoverBody:
      'Los 8 paisajes sonoros se sintetizan matemáticamente en tiempo real en tu navegador mediante Web Audio API. Sin grabaciones protegidas ni emisiones de terceros.',
    proPopoverClose: 'Cerrar información legal',
    receptionLabel: 'Kiosco de Recepción y Lobby',
    qrToggleLabel: 'QR Huéspedes',
    qrCaption: 'Escanea para audio gratuito de descanso y viaje',
    localBadgePrefix: 'Local',
  },
  de: {
    proBadge: '100 % Lizenzfrei · Ohne GEMA-Gebühren',
    proPopoverTitle: 'Warum prozedurale Klangwelten lizenzfrei sind',
    proPopoverBody:
      'Alle 8 Klangwelten werden mathematisch in Echtzeit im Browser über die Web Audio API erzeugt. Keine urheberrechtlich geschützten Aufnahmen, keine Fremdsendungen.',
    proPopoverClose: 'Lizenzinfo schließen',
    receptionLabel: 'Empfangs- & Lobby-Kiosk',
    qrToggleLabel: 'Gäste-QR',
    qrCaption: 'Scannen für kostenloses Schlaf- & Reise-Audio',
    localBadgePrefix: 'Lokal',
  },
  fr: {
    proBadge: '100 % libre de droits · Sans SACEM',
    proPopoverTitle: 'Pourquoi les paysages sonores procéduraux sont sans redevance',
    proPopoverBody:
      'Les 8 paysages sonores sont synthétisés mathématiquement en temps réel dans votre navigateur via la Web Audio API. Aucun enregistrement protégé ni diffusion tierce.',
    proPopoverClose: 'Fermer les infos de licence',
    receptionLabel: 'Borne Réception & Hall',
    qrToggleLabel: 'QR Voyageurs',
    qrCaption: 'Scannez pour l’audio gratuit sommeil et voyage',
    localBadgePrefix: 'Local',
  },
  it: {
    proBadge: '100% senza diritti · Esente SIAE/SCF',
    proPopoverTitle: 'Perché i paesaggi sonori procedurali sono esenti da licenza',
    proPopoverBody:
      'Tutti gli 8 paesaggi sonori sono sintetizzati matematicamente in tempo reale nel browser tramite la Web Audio API. Nessuna registrazione protetta da copyright e nessuna trasmissione di terze parti.',
    proPopoverClose: 'Chiudi informazioni sulla licenza',
    receptionLabel: 'Chiosco Reception & Hall',
    qrToggleLabel: 'QR Ospiti',
    qrCaption: 'Scansiona per audio gratuito per il sonno e il viaggio',
    localBadgePrefix: 'Locale',
  },
  pt: {
    proBadge: '100% livre de direitos · Isento de licenças PRO',
    proPopoverTitle: 'Porque é que as paisagens sonoras procedurais são isentas de licença',
    proPopoverBody:
      'Todas as 8 paisagens sonoras são sintetizadas matematicamente em tempo real no seu navegador através da Web Audio API. Sem gravações protegidas por direitos de autor e sem transmissões de terceiros.',
    proPopoverClose: 'Fechar informações de licenciamento',
    receptionLabel: 'Quiosque de Receção e Átrio',
    qrToggleLabel: 'QR Hóspedes',
    qrCaption: 'Digitalize para áudio gratuito de sono e viagem',
    localBadgePrefix: 'Local',
  },
  pl: {
    proBadge: '100% bez tantiem · Zwolnione z opłat OZZ',
    proPopoverTitle: 'Dlaczego proceduralne pejzaże dźwiękowe nie wymagają licencji',
    proPopoverBody:
      'Każdy z 8 pejzaży dźwiękowych jest syntetyzowany matematycznie w czasie rzeczywistym w przeglądarce przez Web Audio API. Zero nagrań chronionych prawem autorskim, zero transmisji podmiotów trzecich i zero repertuaru ZAiKS / STOART / ZPAV.',
    proPopoverClose: 'Zamknij informacje o licencji',
    receptionLabel: 'Kiosk recepcyjny i lobby',
    qrToggleLabel: 'QR dla gości',
    qrCaption: 'Zeskanuj, aby włączyć darmowe audio do snu i podróży',
    localBadgePrefix: 'Lokalne',
  },
  el: {
    proBadge: '100% ελεύθερο δικαιωμάτων · Χωρίς τέλη PRO',
    proPopoverTitle: 'Γιατί τα διαδικαστικά ηχοτοπία δεν απαιτούν άδεια PRO',
    proPopoverBody:
      'Και τα 8 ηχοτοπία συντίθενται μαθηματικά σε πραγματικό χρόνο μέσα στο πρόγραμμα περιήγησής σας μέσω του Web Audio API. Μηδενικές ηχογραφήσεις με πνευματικά δικαιώματα, μηδενικές αναμεταδόσεις τρίτων και μηδενικό ρεπερτόριο οργανισμών συλλογικής διαχείρισης.',
    proPopoverClose: 'Κλείσιμο πληροφοριών αδειοδότησης',
    receptionLabel: 'Κιόσκι Υποδοχής & Λόμπι',
    qrToggleLabel: 'QR Επισκεπτών',
    qrCaption: 'Σαρώστε για δωρεάν ήχο ύπνου & ταξιδιού',
    localBadgePrefix: 'Τοπικό',
  },
  cs: {
    proBadge: '100% bez licenčních poplatků · Bez OSA/Intergram',
    proPopoverTitle: 'Proč procedurální zvukové kulisy nepotřebují licenci OSA',
    proPopoverBody:
      'Všech 8 zvukových kulis je syntetizováno matematicky v reálném čase přímo ve vašem prohlížeči pomocí Web Audio API. Žádné nahrávky chráněné autorským právem, žádné přenosy třetích stran a žádný repertoár kolektivních správců OSA ani Intergram.',
    proPopoverClose: 'Zavřít informace o licenci',
    receptionLabel: 'Kiosek pro recepci a lobby',
    qrToggleLabel: 'QR pro hosty',
    qrCaption: 'Naskenujte pro bezplatný poslech ke spánku i na cesty',
    localBadgePrefix: 'Místní',
  },
  hr: {
    proBadge: '100 % bez autorskih naknada · Bez ZAMP-a',
    proPopoverTitle: 'Zašto proceduralne zvučne kulise ne zahtijevaju ZAMP licencu',
    proPopoverBody:
      'Svih 8 zvučnih kulisa sintetizira se matematički u stvarnom vremenu izravno u vašem pregledniku putem Web Audio API-ja. Bez zaštićenih snimki, bez prijenosa trećih strana i bez repertoara kolektivnih organizacija (ZAMP, HUZIP, ZAPRAF).',
    proPopoverClose: 'Zatvori informacije o licenciranju',
    receptionLabel: 'Kiosk za recepciju i predvorje',
    qrToggleLabel: 'QR za goste',
    qrCaption: 'Skenirajte za besplatan zvuk za spavanje i putovanja',
    localBadgePrefix: 'Lokalno',
  },
  nl: {
    proBadge: '100% Rechtenvrij · Zonder Buma/Sena',
    proPopoverTitle: 'Waarom procedurele soundscapes geen muzieklicentie vereisen',
    proPopoverBody:
      'Alle 8 soundscapes worden wiskundig in realtime in je browser gesynthetiseerd via de Web Audio API. Nul auteursrechtelijk beschermde opnames, nul uitzendingen van derden en nul repertoire van Buma/Stemra of Sena.',
    proPopoverClose: 'Licentie-info sluiten',
    receptionLabel: 'Receptie- & Lobbykiosk',
    qrToggleLabel: 'QR voor gasten',
    qrCaption: 'Scan voor gratis slaap- en reisaudio',
    localBadgePrefix: 'Lokaal',
  },
  hu: {
    proBadge: '100% Jogdíjmentes · Artisjus-mentes',
    proPopoverTitle: 'Miért mentesek a procedurális hangterek a jogdíjfizetés alól?',
    proPopoverBody:
      'Mind a 8 hangtér valós időben, matematikailag szintetizálódik közvetlenül a böngészőjében a Web Audio API segítségével. Nulla szerzői joggal védett felvétel, nulla harmadik féltől származó rádióadás és nulla Artisjus / EJI / MAHASZ repertoár.',
    proPopoverClose: 'Jogi információk bezárása',
    receptionLabel: 'Recepciós és lobby kioszk',
    qrToggleLabel: 'Vendég QR',
    qrCaption: 'Olvassa be az ingyenes alvási és utazási hangokhoz',
    localBadgePrefix: 'Helyi',
  },
  bg: {
    proBadge: '100% без авторски такси · Без Музикаутор/ПРОФОН',
    proPopoverTitle: 'Защо процедурните звукови пейзажи не изискват лиценз',
    proPopoverBody:
      'Всички 8 звукови пейзажа се синтезират математически в реално време директно във вашия браузър чрез Web Audio API. Нула защитени с авторско право записи, нула излъчвания на трети страни и нулев репертоар на организации за колективно управление (Музикаутор, ПРОФОН).',
    proPopoverClose: 'Затвори лицензионната информация',
    receptionLabel: 'Киоск за рецепция и лоби',
    qrToggleLabel: 'QR за гости',
    qrCaption: 'Сканирайте за безплатно аудио за сън и пътуване',
    localBadgePrefix: 'Местно',
  },
  ru: {
    proBadge: '100% без роялти · Без сборов ОКУП',
    proPopoverTitle: 'Почему процедурные звуковые пейзажи не требуют лицензии',
    proPopoverBody:
      'Все 8 звуковых пейзажей синтезируются математически в реальном времени прямо в вашем браузере через Web Audio API. Ноль записей, защищённых авторским правом, ноль ретрансляций третьих лиц и ноль репертуара организаций по управлению правами (РАО, ВОИС).',
    proPopoverClose: 'Закрыть информацию о лицензии',
    receptionLabel: 'Киоск для ресепшена и лобби',
    qrToggleLabel: 'QR для гостей',
    qrCaption: 'Отсканируйте: бесплатное аудио для сна и поездок',
    localBadgePrefix: 'Местное',
  },
  tr: {
    proBadge: '%100 Telifsiz · Meslek Birliğinden Muaf',
    proPopoverTitle: 'Prosedürel Ses Ortamları Neden Telif Lisansı Gerektirmez?',
    proPopoverBody:
      '8 ses ortamının tümü tarayıcınızda Web Audio API aracılığıyla gerçek zamanlı ve matematiksel olarak sentezlenir. Hiçbir telifli kayıt, üçüncü taraf yayını veya MESAM / MSG / MÜ-YAP gibi meslek birliği repertuvarı içermez.',
    proPopoverClose: 'Lisans bilgisini kapat',
    receptionLabel: 'Resepsiyon ve Lobi Kiosku',
    qrToggleLabel: 'Misafir QR',
    qrCaption: 'Ücretsiz uyku ve seyahat sesi için okutun',
    localBadgePrefix: 'Yerel',
  },
  uk: {
    proBadge: '100% без роялті · Без зборів ОКУ',
    proPopoverTitle: 'Чому процедурні звукові пейзажі не потребують ліцензії',
    proPopoverBody:
      'Усі 8 звукових пейзажів синтезуються математично в реальному часі безпосередньо у вашому браузері через Web Audio API. Жодних записів, захищених авторським правом, жодних сторонніх трансляцій і жодного репертуару організацій колективного управління правами (ОКУ).',
    proPopoverClose: 'Закрити інформацію про ліцензію',
    receptionLabel: 'Кіоск для рецепції та холу',
    qrToggleLabel: 'QR для гостей',
    qrCaption: 'Відскануйте: безкоштовне аудіо для сну та подорожей',
    localBadgePrefix: 'Місцеве',
  },
  sv: {
    proBadge: '100 % royaltyfritt · Utan STIM/SAMI',
    proPopoverTitle: 'Varför procedurella ljudlandskap inte kräver musiklicens',
    proPopoverBody:
      'Alla 8 ljudlandskap syntetiseras matematiskt i realtid direkt i din webbläsare via Web Audio API. Inga upphovsrättsskyddade inspelningar, inga sändningar från tredje part och ingen repertoar från STIM eller SAMI.',
    proPopoverClose: 'Stäng licensinformation',
    receptionLabel: 'Receptions- & lobbykiosk',
    qrToggleLabel: 'Gäst-QR',
    qrCaption: 'Skanna för gratis sömn- och reseljud',
    localBadgePrefix: 'Lokalt',
  },
  da: {
    proBadge: '100 % royaltyfri · Uden KODA/Gramex',
    proPopoverTitle: 'Hvorfor procedurelle lydlandskaber ikke kræver musiklicens',
    proPopoverBody:
      'Alle 8 lydlandskaber syntetiseres matematisk i realtid direkte i din browser via Web Audio API. Ingen ophavsretligt beskyttede optagelser, ingen tredjepartsudsendelser og intet repertoire fra KODA eller Gramex.',
    proPopoverClose: 'Luk licensinfo',
    receptionLabel: 'Receptions- & lobbykiosk',
    qrToggleLabel: 'Gæste-QR',
    qrCaption: 'Scan for gratis søvn- og rejselyd',
    localBadgePrefix: 'Lokalt',
  },
  fi: {
    proBadge: '100 % tekijänoikeusvapaa · Ilman Teosto-/Gramex-maksuja',
    proPopoverTitle: 'Miksi proseduraaliset äänimaisemat eivät vaadi musiikkilupaa',
    proPopoverBody:
      'Kaikki 8 äänimaisemaa syntetisoidaan matemaattisesti reaaliajassa suoraan selaimessasi Web Audio API:n avulla. Ei tekijänoikeudella suojattuja äänitteitä, ei kolmannen osapuolen lähetyksiä eikä Teoston tai Gramexin ohjelmistoa.',
    proPopoverClose: 'Sulje lisenssitiedot',
    receptionLabel: 'Vastaanotto- ja aulakioski',
    qrToggleLabel: 'Vieraiden QR',
    qrCaption: 'Skannaa ilmaista uni- ja matkaääntä varten',
    localBadgePrefix: 'Paikallinen',
  },
  sk: {
    proBadge: '100 % bez licenčných poplatkov · Bez SOZA/SLOVGRAM',
    proPopoverTitle: 'Prečo procedurálne zvukové kulisy nepotrebujú licenciu SOZA',
    proPopoverBody:
      'Všetkých 8 zvukových kulís je syntetizovaných matematicky v reálnom čase priamo vo vašom prehliadači pomocou Web Audio API. Žiadne nahrávky chránené autorským právom, žiadne prenosy tretích strán a žiadny repertoár organizácií kolektívnej správy SOZA ani SLOVGRAM.',
    proPopoverClose: 'Zavrieť informácie o licencii',
    receptionLabel: 'Kiosk pre recepciu a lobby',
    qrToggleLabel: 'QR pre hostí',
    qrCaption: 'Naskenujte pre bezplatné počúvanie na spánok aj na cesty',
    localBadgePrefix: 'Miestne',
  },
  sr: {
    proBadge: '100% без ауторских накнада · Без SOKOJ/OFPS',
    proPopoverTitle: 'Зашто процедурални звучни пејзажи не захтевају лиценцу',
    proPopoverBody:
      'Свих 8 звучних пејзажа синтетизује се математички у реалном времену директно у вашем прегледачу помоћу Web Audio API-ја. Нула заштићених снимака, нула преноса трећих страна и нула репертоара организација за колективно остваривање права (SOKOJ, OFPS, PI).',
    proPopoverClose: 'Затвори информације о лиценци',
    receptionLabel: 'Киоск за рецепцију и лоби',
    qrToggleLabel: 'QR за госте',
    qrCaption: 'Скенирајте за бесплатан звук за спавање и путовање',
    localBadgePrefix: 'Локално',
  },
  ja: {
    proBadge: '100% ロイヤリティフリー · JASRAC 等申請不要',
    proPopoverTitle: 'プロシージャルサウンドスケープに音楽著作権ライセンスが不要な理由',
    proPopoverBody:
      '全 8 種類のサウンドスケープは、Web Audio API を使ってブラウザ内でリアルタイムに数学的合成されています。著作権保護された録音音源や第三者の放送再送信は一切使用せず、JASRAC や NexTone などの著作権管理楽曲も含まれません。',
    proPopoverClose: 'ライセンス情報を閉じる',
    receptionLabel: 'フロント＆ロビー用キオスク',
    qrToggleLabel: '宿泊者用 QR',
    qrCaption: 'スキャンして無料の睡眠・トラベルオーディオを再生',
    localBadgePrefix: 'ローカル',
  },
  zh: {
    proBadge: '100% 免版税 · 无需公播授权',
    proPopoverTitle: '为何程序化声景无需音乐公播版权许可',
    proPopoverBody:
      '所有 8 种声景均通过 Web Audio API 在您的浏览器中实时进行数学合成。不含任何受版权保护的录音制品、不含第三方广播转播，也不涉及任何音乐著作权集体管理组织（如 MCSC / PRO）的曲库。',
    proPopoverClose: '关闭授权信息',
    receptionLabel: '前台与大堂自助终端',
    qrToggleLabel: '住客二维码',
    qrCaption: '扫码收听免费助眠与旅行音频',
    localBadgePrefix: '本地',
  },
  ko: {
    proBadge: '100% 로열티 프리 · 저작권료 면제',
    proPopoverTitle: '프로시저럴 사운드스케이프에 음악 저작권 라이선스가 필요 없는 이유',
    proPopoverBody:
      '8가지 사운드스케이프는 모두 Web Audio API를 통해 브라우저 내부에서 실시간으로 수학적으로 합성됩니다. 저작권 보호 녹음 음원, 제3자 방송 송출, 한국음악저작권협회(KOMCA) 등 신탁관리단체 레퍼토리가 전혀 포함되지 않습니다.',
    proPopoverClose: '라이선스 정보 닫기',
    receptionLabel: '리셉션 & 로비 키오스크',
    qrToggleLabel: '투숙객 QR',
    qrCaption: '스캔하여 무료 수면 및 여행 오디오 듣기',
    localBadgePrefix: '로컬',
  },
  vi: {
    proBadge: '100% Miễn bản quyền · Miễn phí tác quyền PRO',
    proPopoverTitle: 'Vì sao âm thanh tạo sinh không cần giấy phép bản quyền PRO',
    proPopoverBody:
      'Cả 8 không gian âm thanh đều được tổng hợp bằng toán học theo thời gian thực ngay trong trình duyệt của bạn qua Web Audio API. Hoàn toàn không có bản ghi âm có bản quyền, không phát sóng lại từ bên thứ ba và không thuộc danh mục bản quyền của các tổ chức quản lý tập thể (VCPMC / PRO).',
    proPopoverClose: 'Đóng thông tin bản quyền',
    receptionLabel: 'Ki-ốt Lễ tân & Sảnh chờ',
    qrToggleLabel: 'QR cho khách',
    qrCaption: 'Quét để nghe âm thanh ngủ & du lịch miễn phí',
    localBadgePrefix: 'Địa phương',
  },
  id: {
    proBadge: '100% Bebas Royalti · Bebas Lisensi PRO',
    proPopoverTitle: 'Mengapa Suara Latar Prosedural Tidak Memerlukan Lisensi PRO',
    proPopoverBody:
      'Seluruh 8 suara latar disintesis secara matematis dalam waktu nyata di dalam peramban Anda melalui Web Audio API. Nol rekaman berhak cipta, nol siaran ulang pihak ketiga, dan nol repertoar lembaga manajemen kolektif (LMKN / WAMI / PRO).',
    proPopoverClose: 'Tutup info lisensi',
    receptionLabel: 'Kios Resepsionis & Lobi',
    qrToggleLabel: 'QR Tamu',
    qrCaption: 'Pindai untuk audio tidur & perjalanan gratis',
    localBadgePrefix: 'Lokal',
  },
  hi: {
    proBadge: '100% रॉयल्टी-फ़्री · PRO-लाइसेंस मुक्त',
    proPopoverTitle: 'प्रोसीजरल साउंडस्केप्स को PRO लाइसेंस की आवश्यकता क्यों नहीं होती',
    proPopoverBody:
      'सभी 8 साउंडस्केप्स Web Audio API के माध्यम से आपके ब्राउज़र के भीतर वास्तविक समय में गणितीय रूप से संश्लेषित किए जाते हैं। इनमें कोई कॉपीराइट रिकॉर्डिंग नहीं, कोई थर्ड-पार्टी प्रसारण नहीं और कोई IPRS / PPL / PRO सार्वजनिक-प्रदर्शन संग्रह शामिल नहीं है।',
    proPopoverClose: 'लाइसेंस जानकारी बंद करें',
    receptionLabel: 'रिसेप्शन और लॉबी कियोस्क',
    qrToggleLabel: 'अतिथि QR',
    qrCaption: 'मुफ़्त नींद और यात्रा ऑडियो के लिए स्कैन करें',
    localBadgePrefix: 'स्थानीय',
  },
  bn: {
    proBadge: '১০০% রয়্যালটি-মুক্ত · PRO-লাইসেন্সমুক্ত',
    proPopoverTitle: 'প্রসিডিউরাল সাউন্ডস্কেপের জন্য কেন PRO লাইসেন্সের প্রয়োজন হয় না',
    proPopoverBody:
      'সব ৮টি সাউন্ডস্কেপ Web Audio API-এর মাধ্যমে আপনার ব্রাউজারের ভেতরে রিয়েল টাইমে গাণিতিকভাবে সংশ্লেষিত হয়। এতে কোনো কপিরাইটযুক্ত রেকর্ডিং, তৃতীয় পক্ষের সম্প্রচার বা কোনো PRO জনসাধারণের পরিবেশনা স্বত্বভুক্ত সংকলন নেই।',
    proPopoverClose: 'লাইসেন্স তথ্য বন্ধ করুন',
    receptionLabel: 'অভ্যর্থনা ও লবি কিয়স্ক',
    qrToggleLabel: 'অতিথি QR',
    qrCaption: 'বিনামূল্যে ঘুম ও ভ্রমণের অডিওর জন্য স্ক্যান করুন',
    localBadgePrefix: 'স্থানীয়',
  },
  ar: {
    proBadge: '100% خالٍ من حقوق الملكية · معفى من رسوم PRO',
    proPopoverTitle: 'لماذا لا تحتاج المشاهد الصوتية الإجرائية إلى ترخيص PRO',
    proPopoverBody:
      'يتم تركيب جميع المشاهد الصوتية الثمانية رياضياً في الوقت الفعلي داخل متصفحك عبر Web Audio API. لا توجد تسجيلات محمية بحقوق النشر، ولا بثوث لأطراف ثالثة، ولا أي مصنفات خاضعة لهيئات الإدارة الجماعية أو حقوق الأداء العلني (PRO).',
    proPopoverClose: 'إغلاق معلومات الترخيص',
    receptionLabel: 'كشك الاستقبال والردهة',
    qrToggleLabel: 'QR للضيوف',
    qrCaption: 'امسح الرمز لصوت مجاني للنوم والسفر',
    localBadgePrefix: 'محلي',
  },
  he: {
    proBadge: '100% ללא תמלוגים · פטור מתמלוגי PRO',
    proPopoverTitle: 'מדוע נופי צליל פרוצדורליים פטורים מרישיון PRO',
    proPopoverBody:
      'כל 8 נופי הצליל מסונתזים מתמטית בזמן אמת בתוך הדפדפן שלכם באמצעות Web Audio API. אפס הקלטות מוגנות בזכויות יוצרים, אפס שידורים של צד שלישי ואפס רפרטואר של אגודות תמלוגים (אקו״ם / הפי״ל / PRO).',
    proPopoverClose: 'סגירת פרטי הרישוי',
    receptionLabel: 'עמדת קבלה ולובי',
    qrToggleLabel: 'QR לאורחים',
    qrCaption: 'סרקו לשמע חינמי לשינה ולנסיעות',
    localBadgePrefix: 'מקומי',
  },
  fa: {
    proBadge: '100% عاری از حق امتیاز · معاف از مجوز PRO',
    proPopoverTitle: 'چرا صداهای محیطی رویه‌ای نیازی به مجوز PRO ندارند',
    proPopoverBody:
      'هر 8 صدای محیطی به‌صورت ریاضی و زنده درون مرورگر شما از طریق Web Audio API ساخته می‌شوند. هیچ ضبط دارای حق نشر، هیچ پخش مجدد شخص ثالث و هیچ رپرتوار اجرای عمومی PRO در کار نیست.',
    proPopoverClose: 'بستن اطلاعات مجوز',
    receptionLabel: 'کیوسک پذیرش و لابی',
    qrToggleLabel: 'QR مهمانان',
    qrCaption: 'برای صدای رایگان خواب و سفر اسکن کنید',
    localBadgePrefix: 'محلی',
  },
};

export const EMBED_MIN_HEIGHT = 64;
export const EMBED_MAX_HEIGHT = 560;

export function clampEmbedHeight(height: number): number {
  if (!Number.isFinite(height)) return EMBED_MIN_HEIGHT;
  return Math.min(EMBED_MAX_HEIGHT, Math.max(EMBED_MIN_HEIGHT, Math.round(height)));
}

export function isAllowedEmbedOrigin(origin: string): boolean {
  if (!origin || typeof origin !== 'string') return false;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol === 'https:' &&
      (host === 'ez2stay.com' ||
        host.endsWith('.ez2stay.com') ||
        host === 'ez2stay.site' ||
        host.endsWith('.ez2stay.site'))
    ) {
      return true;
    }
    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (host === 'localhost' || host === '127.0.0.1')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function resolveEmbedTargetOrigin(
  referrer?: string,
  ancestorOrigin?: string,
): string | null {
  const candidates = [referrer, ancestorOrigin];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const origin = new URL(candidate).origin;
      if (isAllowedEmbedOrigin(origin)) {
        return origin;
      }
    } catch {
      // Ignore malformed referrer/ancestor strings.
    }
  }
  return null;
}

export function EmbedPlayerWidget({
  config,
  stations,
  stayName,
  initialStationId = null,
}: EmbedPlayerWidgetProps): React.ReactElement {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const measureRef = useRef<HTMLDivElement | null>(null);
  const isLockedLobbySafe = config.preset === 'lobby-safe';
  const [activePreset, setActivePreset] = useState<EmbedPreset>(config.preset);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [proInfoOpen, setProInfoOpen] = useState(false);
  const [showKioskQr, setShowKioskQr] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setActivePreset(config.preset);
  }, [config.preset]);

  const safeStayName = useMemo(() => sanitizeStayName(stayName), [stayName]);
  const safeCountry = useMemo(() => parseCountryParam(config.country), [config.country]);
  const safeRef = useMemo(() => sanitizeAffiliateParam(config.ref), [config.ref]);
  const safeInitialStationId = useMemo(() => parseStationParam(initialStationId), [initialStationId]);
  const soundscapeId = config.soundscape ?? null;
  const soundscapeTarget = soundscapeId ? `soundscape:${soundscapeId}` : null;
  const mode: EmbedMode = config.mode ?? 'card';
  const effectivePreset: EmbedPreset = isLockedLobbySafe ? 'lobby-safe' : activePreset;
  const presetMeta = EMBED_PRESET_META[effectivePreset] ?? EMBED_PRESET_META.sleep;

  const embedLocale: Locale = isLocale(config.lang) ? config.lang : DEFAULT_LOCALE;
  const dict = useMemo(() => getDictionary(embedLocale), [embedLocale]);
  const kioskCopy = KIOSK_COPY[embedLocale];
  const stationCopy = getEmbedStationCopy(embedLocale);
  const getName = useCallback((station: Station): string => getStationDisplayName(station, dict), [dict]);

  // Filter (strict lobby-safe / country / soundscape rules) -> dedupe by display name -> rank.
  const stationList: EmbedStationList = useMemo(
    () =>
      buildEmbedStationList({
        stations,
        preset: effectivePreset,
        lockedLobbySafe: isLockedLobbySafe,
        lobbySafeOnly: presetMeta.lobbySafeOnly,
        preferredStationIds: presetMeta.preferredStationIds,
        country: safeCountry,
        soundscapeId,
        getName,
      }),
    [stations, effectivePreset, isLockedLobbySafe, presetMeta, safeCountry, soundscapeId, getName],
  );
  const visibleStations = stationList.stations;

  // Initial station: `?station=` (if visible) > soundscape param > first. The guest's remembered
  // station for the preset is applied after mount (storage is client-only) when no param matched.
  const [activeStationId, setActiveStationId] = useState<string | null>(() =>
    pickEmbedStationId(stationList, [safeInitialStationId, soundscapeTarget]),
  );

  // Refs mirror state so parent commands landing in the same tick (setStation + togglePlay)
  // always act on the latest selection and list.
  const listRef = useRef<EmbedStationList>(stationList);
  listRef.current = stationList;
  const presetRef = useRef<EmbedPreset>(effectivePreset);
  presetRef.current = effectivePreset;
  const activeIdRef = useRef<string | null>(activeStationId);
  const isPlayingRef = useRef(false);
  const storageRef = useRef<EmbedStorage | null>(null);
  const favoritesRef = useRef<string[]>([]);
  const recentsRef = useRef<string[]>([]);
  const lastStationsRef = useRef<EmbedLastStationMap>({});
  const userChoseRef = useRef(false);

  const selectStationId = useCallback((id: string | null): void => {
    activeIdRef.current = id;
    setActiveStationId(id);
  }, []);

  const currentStation = useCallback(
    (): Station | null =>
      findEmbedStation(listRef.current, activeIdRef.current) ?? listRef.current.stations[0] ?? null,
    [],
  );

  // Load favorites / recents / last station per preset (guarded: may be unavailable in iframes).
  useEffect(() => {
    const storage = getEmbedStorage();
    storageRef.current = storage;
    favoritesRef.current = readEmbedFavorites(storage);
    recentsRef.current = readEmbedRecents(storage);
    lastStationsRef.current = readEmbedLastStations(storage);
    setFavorites(favoritesRef.current);
    setRecents(recentsRef.current);
    if (userChoseRef.current) return;
    const list = listRef.current;
    if (resolveEmbedStationId(list, safeInitialStationId)) return;
    const remembered = resolveEmbedStationId(list, lastStationsRef.current[presetRef.current]);
    if (remembered) selectStationId(remembered);
  }, [safeInitialStationId, selectStationId]);

  const activeStation = useMemo(
    () => findEmbedStation(stationList, activeStationId) ?? visibleStations[0] ?? null,
    [stationList, visibleStations, activeStationId],
  );

  const activeStationDisplayName = activeStation ? getName(activeStation) : '';

  const rememberPlayed = useCallback((stationId: string): void => {
    const nextRecents = pushRecentId(recentsRef.current, stationId);
    recentsRef.current = nextRecents;
    setRecents(nextRecents);
    writeEmbedRecents(storageRef.current, nextRecents);
    lastStationsRef.current = withLastStation(lastStationsRef.current, presetRef.current, stationId);
    writeEmbedLastStations(storageRef.current, lastStationsRef.current);
  }, []);

  const pausePlayback = useCallback((): void => {
    getWebAudioEngine().pause();
    isPlayingRef.current = false;
    setIsPlaying(false);
  }, []);

  // CRITICAL: Audio is ONLY started on explicit user click (or explicit parent command) — never on mount!
  const startStation = useCallback(
    async (station: Station): Promise<void> => {
      if ((isLockedLobbySafe || presetRef.current === 'lobby-safe') && station.lobbySafe !== true) {
        return;
      }
      const visible = findEmbedStation(listRef.current, station.id);
      if (!visible) return;

      userChoseRef.current = true;
      selectStationId(visible.id);
      rememberPlayed(visible.id);
      try {
        await getWebAudioEngine().playStation(visible);
      } catch {
        isPlayingRef.current = false;
        setIsPlaying(false);
        return;
      }
      isPlayingRef.current = true;
      setIsPlaying(true);
    },
    [isLockedLobbySafe, selectStationId, rememberPlayed],
  );

  const handleSelectAndPlay = useCallback(
    async (station: Station): Promise<void> => {
      const current = currentStation();
      if (current?.id === station.id && isPlayingRef.current) {
        pausePlayback();
        return;
      }
      await startStation(station);
    },
    [currentStation, pausePlayback, startStation],
  );

  const handleTogglePlay = useCallback(async (): Promise<void> => {
    const station = currentStation();
    if (!station) return;
    await handleSelectAndPlay(station);
  }, [currentStation, handleSelectAndPlay]);

  /** Host `setStation`: selects a visible station; switches audio only if already playing. */
  const handleSetStation = useCallback(
    (raw: unknown): void => {
      const station = findEmbedStation(listRef.current, parseStationParam(raw));
      if (!station) return;
      userChoseRef.current = true;
      if (isPlayingRef.current) {
        if (currentStation()?.id !== station.id) void startStation(station);
        return;
      }
      selectStationId(station.id);
    },
    [currentStation, selectStationId, startStation],
  );

  const handleToggleFavorite = useCallback((stationId: string): void => {
    const next = toggleFavoriteForStation(listRef.current, favoritesRef.current, stationId);
    favoritesRef.current = next;
    setFavorites(next);
    writeEmbedFavorites(storageRef.current, next);
  }, []);

  // Preset switch (host chips): resume the guest's last station of that preset.
  const previousPresetRef = useRef<EmbedPreset>(effectivePreset);
  useEffect(() => {
    if (previousPresetRef.current === effectivePreset) return;
    previousPresetRef.current = effectivePreset;
    setQuery('');
    const list = listRef.current;
    if (isPlayingRef.current && resolveEmbedStationId(list, activeIdRef.current)) return;
    const nextId = pickEmbedStationId(list, [lastStationsRef.current[effectivePreset], soundscapeTarget]);
    selectStationId(nextId);
    if (isPlayingRef.current) {
      const next = findEmbedStation(list, nextId);
      if (next) {
        void startStation(next);
      } else {
        pausePlayback();
      }
    }
  }, [effectivePreset, soundscapeTarget, selectStationId, startStation, pausePlayback]);

  const handleToggleMute = useCallback((): void => {
    const engine = getWebAudioEngine();
    setMuted((prev) => {
      const next = !prev;
      engine.setMuted(next);
      return next;
    });
  }, []);

  const getTargetOrigin = useCallback((): string | null => {
    if (typeof window === 'undefined') return null;
    const ancestor = window.location?.ancestorOrigins?.[0];
    return resolveEmbedTargetOrigin(
      typeof document !== 'undefined' ? document.referrer : '',
      ancestor,
    );
  }, []);

  // Outbound playback state postMessage
  useEffect(() => {
    if (typeof window === 'undefined' || window.parent === window) return;
    const targetOrigin = getTargetOrigin();
    if (!targetOrigin) return;

    window.parent.postMessage(
      {
        type: 'ez2listen:state',
        isPlaying,
        muted,
        preset: effectivePreset,
        stationId: activeStation?.id ?? null,
        stationName: activeStationDisplayName || null,
      },
      targetOrigin,
    );
  }, [isPlaying, muted, effectivePreset, activeStation?.id, activeStationDisplayName, getTargetOrigin]);

  // Outbound ResizeObserver postMessage (border-box height of the content, clamped 64..560).
  // Card mode measures the inner content wrapper, so the iframe can shrink as well as grow
  // (the root fills the iframe viewport with `min-h-screen`).
  useEffect(() => {
    if (typeof window === 'undefined' || window.parent === window) return;
    if (typeof ResizeObserver !== 'function') return;
    const node = measureRef.current ?? rootRef.current;
    if (!node) return;

    const postHeight = (measured: number): void => {
      const targetOrigin = getTargetOrigin();
      if (!targetOrigin) return;
      window.parent.postMessage(
        {
          type: 'ez2listen:resize',
          height: clampEmbedHeight(Math.ceil(measured)),
        },
        targetOrigin,
      );
    };

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      const borderBox = entry?.borderBoxSize?.[0]?.blockSize;
      postHeight(typeof borderBox === 'number' ? borderBox : node.getBoundingClientRect().height);
    });
    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [getTargetOrigin]);

  // Inbound parent command listener with strict origin check
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleMessage = (event: MessageEvent): void => {
      if (!isAllowedEmbedOrigin(event.origin)) return;
      if (window.parent !== window && event.source && event.source !== window.parent) return;

      const data = event.data as
        | { type?: unknown; action?: unknown; preset?: unknown; stationId?: unknown }
        | null
        | undefined;
      if (!data || typeof data !== 'object' || data.type !== 'ez2listen:command') return;

      switch (data.action) {
        case 'togglePlay':
          void handleTogglePlay();
          break;
        case 'pause':
          pausePlayback();
          break;
        case 'toggleMute':
          handleToggleMute();
          break;
        case 'setStation':
          handleSetStation(data.stationId);
          break;
        case 'setPreset': {
          if (isLockedLobbySafe) return;
          const nextPreset =
            typeof data.preset === 'string' ? parseWelcomePreset(data.preset) : null;
          if (nextPreset && nextPreset !== 'lobby-safe') {
            setActivePreset(nextPreset);
          }
          break;
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [handleTogglePlay, handleToggleMute, handleSetStation, pausePlayback, isLockedLobbySafe]);

  const favoriteSet = useMemo(() => resolveFavoriteSet(stationList, favorites), [stationList, favorites]);
  const pinnedStations = useMemo(
    () => buildPinnedEmbedStations(stationList, favorites, recents),
    [stationList, favorites, recents],
  );
  const showSearch = visibleStations.length > EMBED_SEARCH_THRESHOLD;
  const listedStations = useMemo(
    () => (showSearch ? filterStationsByQuery(visibleStations, query, getName) : visibleStations),
    [showSearch, visibleStations, query, getName],
  );

  // Keep the active station visible inside the scrollable list (scrolls the list only, never
  // the page / host document — so no scrollIntoView).
  const listContainerRef = useRef<HTMLDivElement | null>(null);
  const activeStationIdForScroll = activeStation?.id ?? null;
  useEffect(() => {
    const container = listContainerRef.current;
    if (!container || !activeStationIdForScroll) return;
    const row = Array.from(container.children).find(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.getAttribute('data-station-id') === activeStationIdForScroll,
    );
    if (!row) return;
    const rowTop = row.offsetTop;
    const rowBottom = rowTop + row.offsetHeight;
    if (rowTop < container.scrollTop) {
      container.scrollTop = rowTop;
    } else if (rowBottom > container.scrollTop + container.clientHeight) {
      container.scrollTop = rowBottom - container.clientHeight;
    }
  }, [activeStationIdForScroll, effectivePreset]);

  const isKioskLobbySafe = mode === 'kiosk' && effectivePreset === 'lobby-safe';
  const isMini = mode === 'mini';
  const isGuide2026 = config.theme === 'guide2026' && !isKioskLobbySafe;
  const isLight = config.theme === 'light' && !isKioskLobbySafe;

  const presetText = dict.embed.presets[effectivePreset] ?? dict.embed.presets.sleep;
  const heading = presetText.label;
  const subtitle = presetText.description;
  const tapToPlayLabel = dict.embed.tapToPlay;
  const playingLabel = dict.embed.playing;
  const zeroAdsBadge =
    effectivePreset === 'lobby-safe' ? dict.embed.lobbySafeBadge : dict.embed.zeroAdsBadge;

  const fullAppHref = useMemo(() => {
    const params = new URLSearchParams();
    if (safeStayName) params.set('stay', safeStayName);
    if (effectivePreset !== 'lobby-safe') params.set('preset', effectivePreset);
    if (safeRef) params.set('ref', safeRef);
    const qs = params.toString();
    const basePath = publicPath(embedLocale, '');
    const baseUrl = `https://ez2listen.com${basePath === '/' ? '' : basePath}`;
    if (!qs) return absoluteSiteUrl(embedLocale, '');
    return `${baseUrl}${basePath === '/' ? '/' : ''}?${qs}`;
  }, [safeStayName, effectivePreset, safeRef, embedLocale]);

  const kioskQrHref = useMemo(() => {
    const params = new URLSearchParams();
    if (safeStayName) params.set('stay', safeStayName);
    const qs = params.toString();
    return qs ? `https://ez2listen.com/?${qs}` : 'https://ez2listen.com/';
  }, [safeStayName]);

  const kioskQrMatrix = useMemo(() => {
    if (!isKioskLobbySafe) return null;
    try {
      return generateQrMatrix(kioskQrHref, { ecc: 'M' });
    } catch {
      return null;
    }
  }, [isKioskLobbySafe, kioskQrHref]);

  if (isMini) {
    return (
      <div
        ref={rootRef}
        className={
          isGuide2026
            ? 'theme-guide2026 w-full px-3 py-2'
            : isLight
              ? 'w-full bg-slate-50 px-3 py-2 text-slate-900'
              : 'ez-mesh-bg w-full px-3 py-2 text-slate-100'
        }
        data-theme={config.theme}
        data-preset={effectivePreset}
        data-mode="mini"
      >
        <div
          className={`mx-auto flex max-w-xl items-center justify-between gap-2.5 rounded-2xl px-3 py-2 ${
            isGuide2026
              ? 'g26-glass shadow-sm'
              : isLight
                ? 'border border-slate-200 bg-white shadow-sm'
                : 'ez-glass shadow-lg'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                void handleTogglePlay();
              }}
              aria-label={isPlaying ? dict.embed.pauseAudioAria : dict.embed.playAudioAria}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full shadow-sm transition ${
                isGuide2026 ? 'g26-pill hover:opacity-90' : 'bg-blue-600 text-white hover:bg-blue-500'
              }`}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
            </button>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">
                {activeStationDisplayName || heading}
              </p>
              <p
                className={`truncate text-[11px] ${
                  isGuide2026 ? 'text-slate-600' : isLight ? 'text-slate-500' : 'text-slate-400'
                }`}
              >
                {isPlaying ? playingLabel : tapToPlayLabel} · {zeroAdsBadge}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? dict.embed.unmuteAria : dict.embed.muteAria}
              className={`rounded-full p-2 transition ${
                isGuide2026 || isLight
                  ? 'border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white'
                  : 'border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white'
              }`}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isKioskLobbySafe) {
    return (
      <div
        ref={rootRef}
        className="relative flex min-h-screen w-full flex-col justify-between bg-slate-950 p-5 text-slate-100 sm:p-8"
        data-theme="dark"
        data-preset="lobby-safe"
        data-mode="kiosk"
      >
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between gap-6">
          <header className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setProInfoOpen((prev) => !prev)}
                aria-expanded={proInfoOpen}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-300" />
                <span>{kioskCopy.proBadge}</span>
                <Info className="h-3.5 w-3.5 opacity-80" />
              </button>
              <span className="text-xs font-medium text-slate-400">
                {kioskCopy.receptionLabel}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowKioskQr((prev) => !prev)}
                aria-pressed={showKioskQr}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500"
              >
                <QrCode className="h-3.5 w-3.5" />
                <span>{kioskCopy.qrToggleLabel}</span>
              </button>
            </div>
          </header>

          {proInfoOpen ? (
            <div
              role="dialog"
              aria-label={kioskCopy.proPopoverTitle}
              className="rounded-2xl border border-emerald-400/30 bg-slate-900/95 p-4 text-xs leading-relaxed text-slate-200 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-emerald-300">
                    {kioskCopy.proPopoverTitle}
                  </h2>
                  <p className="mt-1.5 text-slate-300">{kioskCopy.proPopoverBody}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setProInfoOpen(false)}
                  aria-label={kioskCopy.proPopoverClose}
                  className="rounded-full p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : null}

          {safeStayName ? (
            <div
              role="status"
              className="rounded-2xl border border-sky-400/25 bg-slate-900/80 px-4 py-3 text-sm text-sky-100"
            >
              {dict.embed.welcomePrefix} <strong className="font-semibold">{safeStayName}</strong>{' '}
              {dict.embed.welcomeSuffix}
            </div>
          ) : null}

          <div className="rounded-3xl border border-white/10 bg-slate-900/75 p-6 shadow-2xl backdrop-blur-xl">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {heading}
                </h1>
                <p className="mt-1.5 text-sm text-slate-300">{subtitle}</p>
                <p className="mt-3 text-xs font-medium text-sky-300">
                  {isPlaying && activeStation
                    ? `${playingLabel}: ${activeStationDisplayName}`
                    : tapToPlayLabel}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={muted ? dict.embed.unmuteAria : dict.embed.muteAria}
                  className="flex h-14 w-14 items-center justify-center rounded-full border border-slate-700 bg-slate-800 text-slate-200 transition hover:border-slate-500 hover:text-white"
                >
                  {muted ? <VolumeX className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void handleTogglePlay();
                  }}
                  aria-label={isPlaying ? dict.embed.pauseAudioAria : dict.embed.playAudioAria}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
                >
                  {isPlaying ? (
                    <Pause className="h-7 w-7" />
                  ) : (
                    <Play className="h-7 w-7 translate-x-0.5" />
                  )}
                </button>
              </div>
            </div>

            <div
              className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
              role="list"
              aria-label={dict.embed.presetStationsAria}
            >
              {visibleStations.map((station) => {
                const isSelected = activeStation?.id === station.id;
                const isActivePlaying = isSelected && isPlaying;
                const displayName = getStationDisplayName(station, dict);
                return (
                  <button
                    key={station.id}
                    type="button"
                    role="listitem"
                    onClick={() => {
                      void handleSelectAndPlay(station);
                    }}
                    className={`flex items-center gap-2.5 rounded-2xl px-4 py-3.5 text-left text-sm font-semibold transition ${
                      isActivePlaying
                        ? 'bg-blue-600 text-white shadow-md'
                        : isSelected
                          ? 'border border-blue-400/60 bg-blue-500/20 text-blue-100'
                          : 'border border-slate-800 bg-slate-950/70 text-slate-200 hover:border-blue-500/50 hover:text-white'
                    }`}
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span className="truncate">{displayName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <footer className="flex flex-wrap items-end justify-between gap-4">
            <div className="inline-flex items-center gap-2 text-xs text-slate-400">
              <BrandLogo size="xs" showWordmark={false} />
              <span className="font-semibold text-slate-200">EZ2Listen</span> ·{' '}
              <a
                href={kioskQrHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sky-400 hover:underline"
              >
                ez2listen.com
              </a>
            </div>

            {showKioskQr && kioskQrMatrix ? (
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/90 p-2.5">
                <div className="rounded-xl bg-white p-1.5">
                  <svg
                    width={64}
                    height={64}
                    viewBox={`0 0 ${kioskQrMatrix.length} ${kioskQrMatrix.length}`}
                    shapeRendering="crispEdges"
                    aria-label={kioskCopy.qrCaption}
                    role="img"
                  >
                    <rect
                      x={0}
                      y={0}
                      width={kioskQrMatrix.length}
                      height={kioskQrMatrix.length}
                      fill="#FFFFFF"
                    />
                    {kioskQrMatrix.map((row, r) =>
                      row.map((dark, c) =>
                        dark ? (
                          <rect
                            key={`${r}-${c}`}
                            x={c}
                            y={r}
                            width={1}
                            height={1}
                            fill="#0F172A"
                          />
                        ) : null,
                      ),
                    )}
                  </svg>
                </div>
                <div className="max-w-[140px] text-[11px] leading-snug text-slate-300">
                  {kioskCopy.qrCaption}
                </div>
              </div>
            ) : null}
          </footer>
        </div>
      </div>
    );
  }

  const containerClass = isGuide2026
    ? 'theme-guide2026 min-h-screen w-full'
    : isLight
      ? 'ez-pastel-canvas min-h-screen w-full text-slate-900'
      : 'ez-mesh-bg min-h-screen w-full text-slate-100';

  const stationToneClass = (isSelected: boolean, isActivePlaying: boolean): string =>
    isActivePlaying
      ? 'bg-blue-600 text-white shadow-sm'
      : isSelected
        ? isGuide2026
          ? 'g26-pill'
          : isLight
            ? 'bg-slate-900 text-white'
            : 'border border-blue-500/60 bg-blue-500/20 text-blue-200'
        : isGuide2026
          ? 'border border-slate-900/10 bg-white/75 text-slate-800 hover:bg-white'
          : isLight
            ? 'border border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
            : 'border border-slate-800 bg-slate-900/80 text-slate-300 hover:border-blue-500/50 hover:text-white';

  const searchInputClass =
    isGuide2026 || isLight
      ? 'border border-slate-900/10 bg-white/85 text-slate-900 placeholder:text-slate-500 focus:border-blue-500/60'
      : 'border border-slate-700 bg-slate-900/80 text-slate-100 placeholder:text-slate-500 focus:border-blue-500/60';

  const cardClass = isGuide2026
    ? 'g26-glass rounded-3xl p-4 shadow-sm'
    : isLight
      ? 'ez-glass-card rounded-3xl p-4 shadow-sm'
      : 'ez-glass rounded-3xl p-4 shadow-xl';

  const mutedTextClass = isGuide2026
    ? 'text-slate-600'
    : isLight
      ? 'text-slate-500'
      : 'text-slate-400';

  const welcomeBannerClass =
    isGuide2026 || isLight
      ? 'mb-3 rounded-2xl border border-blue-500/20 bg-blue-50/85 px-3 py-2 text-xs text-slate-800'
      : 'mb-3 rounded-2xl border border-sky-400/30 bg-blue-950/45 px-3 py-2 text-xs text-sky-100';

  return (
    <div
      ref={rootRef}
      className={containerClass}
      data-theme={config.theme}
      data-preset={effectivePreset}
      data-mode={mode}
    >
      <div ref={measureRef} className="p-3 sm:p-4">
      <div className={`mx-auto max-w-xl ${cardClass}`}>
        {safeStayName ? (
          <div role="status" className={welcomeBannerClass}>
            {dict.embed.welcomePrefix} <strong className="font-semibold">{safeStayName}</strong>{' '}
            {dict.embed.welcomeSuffix}
          </div>
        ) : null}

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isGuide2026
                    ? 'g26-pill'
                    : isLight
                      ? 'bg-slate-900 text-white'
                      : 'bg-blue-500/20 text-blue-300'
                }`}
              >
                <ShieldCheck className="h-3 w-3" />
                <span>{zeroAdsBadge}</span>
              </span>
              {safeCountry && !isLockedLobbySafe ? (
                <span className={`text-[11px] font-medium ${mutedTextClass}`}>
                  {kioskCopy.localBadgePrefix} · {safeCountry}
                </span>
              ) : null}
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${mutedTextClass}`}>
                <BrandLogo size="xs" showWordmark={false} />
                <span>EZ2Listen</span>
              </span>
            </div>

            <h1 className="mt-2 text-base font-bold tracking-tight sm:text-lg">{heading}</h1>
            {!config.compact ? (
              <p className={`mt-1 text-xs leading-relaxed ${mutedTextClass}`}>{subtitle}</p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? dict.embed.unmuteAria : dict.embed.muteAria}
              className={`rounded-full p-2 transition ${
                isGuide2026 || isLight
                  ? 'border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white'
                  : 'border border-slate-700 bg-slate-900/80 text-slate-300 hover:text-white'
              }`}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => {
                void handleTogglePlay();
              }}
              aria-label={isPlaying ? dict.embed.pauseAudioAria : dict.embed.playAudioAria}
              className={`flex h-10 w-10 items-center justify-center rounded-full shadow-md transition ${
                isGuide2026 ? 'g26-pill hover:opacity-90' : 'bg-blue-600 text-white hover:bg-blue-500'
              }`}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
            </button>
          </div>
        </div>

        {pinnedStations.length > 0 ? (
          <div className="mt-3" role="group" aria-label={stationCopy.pinnedLabel}>
            <p className={`mb-1 text-[10px] font-semibold uppercase tracking-wide ${mutedTextClass}`}>
              {stationCopy.pinnedLabel}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {pinnedStations.map(({ station, kind }) => {
                const isSelected = activeStation?.id === station.id;
                const isActivePlaying = isSelected && isPlaying;
                return (
                  <button
                    key={`pinned-${station.id}`}
                    type="button"
                    data-pinned-station-id={station.id}
                    data-pinned-kind={kind}
                    aria-pressed={isActivePlaying}
                    onClick={() => {
                      void handleSelectAndPlay(station);
                    }}
                    className={`inline-flex min-w-0 max-w-[calc(50%-0.1875rem)] items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${stationToneClass(
                      isSelected,
                      isActivePlaying,
                    )}`}
                  >
                    {kind === 'favorite' ? (
                      <Star className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                    ) : (
                      <History className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{getName(station)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {showSearch ? (
          <label className="relative mt-2.5 block">
            <span className="sr-only">{stationCopy.searchPlaceholder}</span>
            <Search
              className={`pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 ${mutedTextClass}`}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={stationCopy.searchPlaceholder}
              autoComplete="off"
              enterKeyHint="search"
              maxLength={60}
              className={`w-full rounded-full py-1 pl-8 pr-3 text-[16px] leading-6 outline-none transition sm:text-xs ${searchInputClass}`}
            />
          </label>
        ) : null}

        <div
          ref={listContainerRef}
          className={`relative mt-2 grid grid-cols-1 gap-1 overflow-y-auto overscroll-contain pr-0.5 sm:grid-cols-2 ${
            pinnedStations.length > 2 ? 'max-h-[8rem]' : 'max-h-[9.5rem]'
          }`}
          role="list"
          aria-label={dict.embed.presetStationsAria}
        >
          {listedStations.map((station) => {
            const isSelected = activeStation?.id === station.id;
            const isActivePlaying = isSelected && isPlaying;
            const isFavorite = favoriteSet.has(station.id);
            const displayName = getName(station);
            return (
              <div
                key={station.id}
                data-station-id={station.id}
                className={`flex min-w-0 items-center rounded-xl transition ${stationToneClass(
                  isSelected,
                  isActivePlaying,
                )}`}
              >
                <button
                  type="button"
                  role="listitem"
                  onClick={() => {
                    void handleSelectAndPlay(station);
                  }}
                  aria-pressed={isActivePlaying}
                  className="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 pl-2.5 pr-1 text-left text-xs font-semibold"
                >
                  {station.providerId === 'soundscape' ? (
                    <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <Play className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                  <span className="truncate">{displayName}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleFavorite(station.id)}
                  aria-pressed={isFavorite}
                  aria-label={`${isFavorite ? stationCopy.removeFavorite : stationCopy.addFavorite}: ${displayName}`}
                  title={isFavorite ? stationCopy.removeFavorite : stationCopy.addFavorite}
                  className={`mr-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition ${
                    isFavorite ? 'opacity-100' : 'opacity-45 hover:opacity-100'
                  }`}
                >
                  <Star className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
        {showSearch && listedStations.length === 0 ? (
          <p role="status" className={`mt-1.5 text-[11px] ${mutedTextClass}`}>
            {stationCopy.noMatches}
          </p>
        ) : null}

        <div className={`mt-3 flex items-center justify-between gap-2 text-[11px] ${mutedTextClass}`}>
          <span className="min-w-0 truncate">
            {isPlaying && activeStation
              ? `${playingLabel}: ${activeStationDisplayName}`
              : tapToPlayLabel}
          </span>
          <a
            href={fullAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            ez2listen.com
          </a>
        </div>
      </div>
      </div>
    </div>
  );
}
