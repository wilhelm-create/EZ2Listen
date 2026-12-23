import type { Locale } from './i18n/locales';

export interface ListenTogetherCopy {
  badgeLive: string;
  invitedSubtitle: string;
  playingNowPrefix: string;
  tuningInLabel: string;
  listeningTogetherLive: string;
  autoplayPromptHint: string;
  joinLiveCta: string;
  shareAgainCta: string;
  dismissAria: string;
  loadingStation: string;
  stationNotFound: string;
  modalTitle: string;
  modalSubtitle: string;
  shareLinkNativeCta: string;
  copyDirectLink: string;
  linkCopied: string;
  copyInviteText: string;
  inviteCopied: string;
  shareStationAria: string;
  customStationNote: string;
  cardBadge: string;
  ogTitleTemplate: string;
  ogDescWithTrack: string;
  ogDescStationOnly: string;
  ogImagePill: string;
  ogImageCta: string;
}

const EN_COPY: ListenTogetherCopy = {
  badgeLive: 'Listening to the same music together · LIVE',
  invitedSubtitle: 'You were invited to tune into this live station directly in EZ2Listen.',
  playingNowPrefix: 'Playing now:',
  tuningInLabel: 'Tuning into the live stream…',
  listeningTogetherLive: 'Listening together LIVE',
  autoplayPromptHint: 'Tap to unmute and join the live broadcast right now.',
  joinLiveCta: 'Listen Together Now',
  shareAgainCta: 'Share',
  dismissAria: 'Dismiss shared station banner',
  loadingStation: 'Opening shared radio station…',
  stationNotFound: 'This shared station could not be found or is no longer available.',
  modalTitle: 'Listen to the Same Music Together',
  modalSubtitle: 'Share a direct EZ2Listen link so friends hear what is playing right now.',
  shareLinkNativeCta: 'Share Direct Link',
  copyDirectLink: 'Copy Direct Link',
  linkCopied: 'Link Copied!',
  copyInviteText: 'Copy Message',
  inviteCopied: 'Message Copied!',
  shareStationAria: 'Share station — Listen together',
  customStationNote:
    'Custom stream links stay private on your device. Share EZ2Listen or pick a catalog station to listen together.',
  cardBadge: 'Listen Together · Live Radio',
  ogTitleTemplate: 'Listen together on {station} — EZ2Listen',
  ogDescWithTrack:
    'We are listening to the same music together! Playing now: {track} on {station}. Tap to tune in live on EZ2Listen.',
  ogDescStationOnly:
    'We are listening to the same music together! Tap to open {station} live on EZ2Listen.',
  ogImagePill: 'Listening Together · LIVE',
  ogImageCta: 'Tap to tune in live',
};

const RO_COPY: ListenTogetherCopy = {
  badgeLive: 'Ascultăm împreună aceeași muzică · LIVE',
  invitedSubtitle: 'Ai primit o invitație să asculți această stație radio direct în EZ2Listen.',
  playingNowPrefix: 'Acum se cântă:',
  tuningInLabel: 'Se conectează la transmisiunea live…',
  listeningTogetherLive: 'Ascultăm împreună LIVE',
  autoplayPromptHint: 'Apasă o dată pentru a porni sunetul și a asculta live acum.',
  joinLiveCta: 'Ascultă acum împreună',
  shareAgainCta: 'Distribuie',
  dismissAria: 'Închide invitația pentru stația distribuită',
  loadingStation: 'Se deschide stația radio distribuită…',
  stationNotFound: 'Stația radio distribuită nu a fost găsită sau nu mai este disponibilă.',
  modalTitle: 'Ascultăm împreună aceeași muzică',
  modalSubtitle: 'Trimite un link direct EZ2Listen ca prietenii să audă exact ce se cântă acum.',
  shareLinkNativeCta: 'Distribuie linkul direct',
  copyDirectLink: 'Copiază link direct',
  linkCopied: 'Link copiat!',
  copyInviteText: 'Copiază mesajul',
  inviteCopied: 'Mesaj copiat!',
  shareStationAria: 'Distribuie stația — Ascultăm împreună',
  customStationNote:
    'Stream-urile adăugate manual rămân private pe dispozitivul tău. Alege o stație din catalog pentru a o distribui direct.',
  cardBadge: 'Ascultăm împreună · Radio Live',
  ogTitleTemplate: 'Ascultăm împreună {station} — EZ2Listen',
  ogDescWithTrack:
    'Ascultăm împreună aceeași muzică! Acum se cântă: {track} pe {station}. Deschide direct în EZ2Listen.',
  ogDescStationOnly:
    'Ascultăm împreună aceeași muzică! Deschide live {station} direct în EZ2Listen.',
  ogImagePill: 'Ascultăm împreună · LIVE',
  ogImageCta: 'Deschide și ascultă live',
};

const DE_COPY: ListenTogetherCopy = {
  badgeLive: 'Zusammen dieselbe Musik hören · LIVE',
  invitedSubtitle: 'Du wurdest eingeladen, diesen Live-Sender direkt in EZ2Listen zu hören.',
  playingNowPrefix: 'Gerade läuft:',
  tuningInLabel: 'Verbinde mit dem Live-Stream…',
  listeningTogetherLive: 'Wir hören LIVE zusammen',
  autoplayPromptHint: 'Tippe einmal, um den Ton zu aktivieren und live mitzuhören.',
  joinLiveCta: 'Jetzt zusammen hören',
  shareAgainCta: 'Teilen',
  dismissAria: 'Geteilten Sender schließen',
  loadingStation: 'Geteilter Radiosender wird geöffnet…',
  stationNotFound: 'Dieser geteilte Sender wurde nicht gefunden oder ist nicht mehr verfügbar.',
  modalTitle: 'Zusammen dieselbe Musik hören',
  modalSubtitle: 'Teile einen direkten EZ2Listen-Link, damit Freunde sofort mithören können.',
  shareLinkNativeCta: 'Direkten Link teilen',
  copyDirectLink: 'Link kopieren',
  linkCopied: 'Link kopiert!',
  copyInviteText: 'Nachricht kopieren',
  inviteCopied: 'Nachricht kopiert!',
  shareStationAria: 'Sender teilen — Zusammen hören',
  customStationNote:
    'Eigene Stream-Links bleiben privat auf deinem Gerät. Wähle einen Katalog-Sender zum gemeinsamen Hören.',
  cardBadge: 'Zusammen hören · Live-Radio',
  ogTitleTemplate: 'Zusammen {station} hören — EZ2Listen',
  ogDescWithTrack:
    'Wir hören zusammen dieselbe Musik! Gerade läuft: {track} auf {station}. Direkt in EZ2Listen öffnen.',
  ogDescStationOnly:
    'Wir hören zusammen dieselbe Musik! Öffne {station} live direkt in EZ2Listen.',
  ogImagePill: 'Zusammen hören · LIVE',
  ogImageCta: 'Tippen zum Live-Hören',
};

const FR_COPY: ListenTogetherCopy = {
  badgeLive: 'Écoutons la même musique ensemble · LIVE',
  invitedSubtitle: 'Tu es invité à écouter cette station en direct dans EZ2Listen.',
  playingNowPrefix: 'En ce moment :',
  tuningInLabel: 'Connexion au flux en direct…',
  listeningTogetherLive: 'Écoute ensemble EN DIRECT',
  autoplayPromptHint: 'Appuie une fois pour activer le son et écouter en direct.',
  joinLiveCta: 'Écouter ensemble maintenant',
  shareAgainCta: 'Partager',
  dismissAria: 'Fermer la station partagée',
  loadingStation: 'Ouverture de la station partagée…',
  stationNotFound: 'Cette station partagée est introuvable ou n’est plus disponible.',
  modalTitle: 'Écoutons la même musique ensemble',
  modalSubtitle: 'Partage un lien direct EZ2Listen pour écouter ce qui passe en ce moment.',
  shareLinkNativeCta: 'Partager le lien direct',
  copyDirectLink: 'Copier le lien direct',
  linkCopied: 'Lien copié !',
  copyInviteText: 'Copier le message',
  inviteCopied: 'Message copié !',
  shareStationAria: 'Partager la station — Écouter ensemble',
  customStationNote:
    'Les flux personnalisés restent privés sur votre appareil. Choisissez une station du catalogue pour la partager.',
  cardBadge: 'Écouter ensemble · Radio Live',
  ogTitleTemplate: 'Écouter {station} ensemble — EZ2Listen',
  ogDescWithTrack:
    'Écoutons la même musique ensemble ! En ce moment : {track} sur {station}. Ouvre directement dans EZ2Listen.',
  ogDescStationOnly:
    'Écoutons la même musique ensemble ! Ouvre {station} en direct dans EZ2Listen.',
  ogImagePill: 'Écouter ensemble · LIVE',
  ogImageCta: 'Ouvrir et écouter en direct',
};

const ES_COPY: ListenTogetherCopy = {
  badgeLive: 'Escuchemos la misma música juntos · LIVE',
  invitedSubtitle: 'Te invitaron a escuchar esta emisora en vivo directamente en EZ2Listen.',
  playingNowPrefix: 'Sonando ahora:',
  tuningInLabel: 'Sintonizando la transmisión en vivo…',
  listeningTogetherLive: 'Escuchando juntos EN VIVO',
  autoplayPromptHint: 'Toca una vez para activar el sonido y escuchar en vivo ahora.',
  joinLiveCta: 'Escuchar juntos ahora',
  shareAgainCta: 'Compartir',
  dismissAria: 'Cerrar emisora compartida',
  loadingStation: 'Abriendo emisora compartida…',
  stationNotFound: 'No se encontró esta emisora compartida o ya no está disponible.',
  modalTitle: 'Escuchemos la misma música juntos',
  modalSubtitle: 'Comparte un enlace directo de EZ2Listen para que escuchen lo que suena ahora.',
  shareLinkNativeCta: 'Compartir enlace directo',
  copyDirectLink: 'Copiar enlace directo',
  linkCopied: '¡Enlace copiado!',
  copyInviteText: 'Copiar mensaje',
  inviteCopied: '¡Mensaje copiado!',
  shareStationAria: 'Compartir emisora — Escuchar juntos',
  customStationNote:
    'Los enlaces personalizados permanecen privados en tu dispositivo. Elige una emisora del catálogo para compartir.',
  cardBadge: 'Escuchar juntos · Radio en vivo',
  ogTitleTemplate: 'Escuchar {station} juntos — EZ2Listen',
  ogDescWithTrack:
    '¡Escuchemos la misma música juntos! Sonando ahora: {track} en {station}. Abre directo en EZ2Listen.',
  ogDescStationOnly:
    '¡Escuchemos la misma música juntos! Abre {station} en vivo en EZ2Listen.',
  ogImagePill: 'Escuchar juntos · LIVE',
  ogImageCta: 'Toca para escuchar en vivo',
};

const IT_COPY: ListenTogetherCopy = {
  badgeLive: 'Ascoltiamo la stessa musica insieme · LIVE',
  invitedSubtitle: 'Sei stato invitato ad ascoltare questa radio in diretta su EZ2Listen.',
  playingNowPrefix: 'Ora in onda:',
  tuningInLabel: 'Sintonizzazione sullo streaming live…',
  listeningTogetherLive: 'Ascolto insieme IN DIRETTA',
  autoplayPromptHint: 'Tocca una volta per attivare l’audio e ascoltare subito in diretta.',
  joinLiveCta: 'Ascolta insieme ora',
  shareAgainCta: 'Condividi',
  dismissAria: 'Chiudi la radio condivisa',
  loadingStation: 'Apertura della radio condivisa…',
  stationNotFound: 'Questa radio condivisa non è stata trovata o non è più disponibile.',
  modalTitle: 'Ascoltiamo la stessa musica insieme',
  modalSubtitle: 'Condividi un link diretto EZ2Listen per ascoltare insieme ciò che è in onda.',
  shareLinkNativeCta: 'Condividi link diretto',
  copyDirectLink: 'Copia link diretto',
  linkCopied: 'Link copiato!',
  copyInviteText: 'Copia messaggio',
  inviteCopied: 'Messaggio copiato!',
  shareStationAria: 'Condividi radio — Ascolta insieme',
  customStationNote:
    'Gli stream personalizzati restano privati sul dispositivo. Scegli una radio del catalogo da condividere.',
  cardBadge: 'Ascolta insieme · Radio Live',
  ogTitleTemplate: 'Ascolta {station} insieme — EZ2Listen',
  ogDescWithTrack:
    'Ascoltiamo la stessa musica insieme! Ora in onda: {track} su {station}. Apri subito su EZ2Listen.',
  ogDescStationOnly:
    'Ascoltiamo la stessa musica insieme! Apri {station} in diretta su EZ2Listen.',
  ogImagePill: 'Ascolta insieme · LIVE',
  ogImageCta: 'Tocca per ascoltare in diretta',
};

const LISTEN_TOGETHER_COPY_MAP: Partial<Record<Locale, ListenTogetherCopy>> = {
  en: EN_COPY,
  ro: RO_COPY,
  de: DE_COPY,
  fr: FR_COPY,
  es: ES_COPY,
  it: IT_COPY,
};

export function getListenTogetherCopy(locale: Locale | string): ListenTogetherCopy {
  return LISTEN_TOGETHER_COPY_MAP[locale as Locale] ?? EN_COPY;
}
