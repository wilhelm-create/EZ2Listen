'use client';

import { useI18n } from './i18n/context';

export interface OfflinePacksCopy {
  headerButtonLabel: string;
  headerButtonAria: string;
  offlineBannerCta: string;
  drawerTitle: string;
  drawerSubtitle: string;
  closeAria: string;
  storageUsedLabel: string;
  airplaneModeReady: string;
  onlineReadyToDownload: string;
  downloadedSectionTitle: string;
  downloadedEmptyTitle: string;
  downloadedEmptyHint: string;
  availableSectionTitle: string;
  availableHint: string;
  tracksLabel: string;
  minLabel: string;
  mbEstimatePrefix: string;
  playPack: string;
  pausePack: string;
  playingNow: string;
  playTrackAria: string;
  expandTracks: string;
  collapseTracks: string;
  deletePack: string;
  deletePackAria: string;
  downloadPack: string;
  retryDownload: string;
  cancelDownload: string;
  downloadedBadge: string;
  resolvingTracks: string;
  downloadingTrackTemplate: string;
  downloadCancelled: string;
  downloadErrorPrefix: string;
  offlineDownloadDisabled: string;
  licenseAttributionLabel: string;
  offlinePill: string;
  prevTrackAria: string;
  nextTrackAria: string;
  shuffleOnAria: string;
  shuffleOffAria: string;
  repeatAllAria: string;
  repeatOneAria: string;
  repeatOffAria: string;
  seekAria: string;
  openEqAria: string;
}

const EN_COPY: OfflinePacksCopy = {
  headerButtonLabel: 'Travel Packs',
  headerButtonAria: 'Open Travel Packs for offline listening',
  offlineBannerCta: 'Open Travel Packs',
  drawerTitle: 'Travel Packs',
  drawerSubtitle: 'Creative Commons audio packs cached locally for flights & zero-signal trips.',
  closeAria: 'Close Travel Packs drawer',
  storageUsedLabel: 'Offline vault',
  airplaneModeReady: 'Airplane Mode — Cached packs ready',
  onlineReadyToDownload: 'Online — Ready to cache packs',
  downloadedSectionTitle: 'Downloaded & Ready Offline',
  downloadedEmptyTitle: 'No offline packs cached yet',
  downloadedEmptyHint: 'Download a pack below before your flight to listen with zero signal.',
  availableSectionTitle: 'Available Travel Packs',
  availableHint: 'Archive.org Creative Commons & public-domain collections',
  tracksLabel: 'tracks',
  minLabel: 'min',
  mbEstimatePrefix: '~',
  playPack: 'Play Pack',
  pausePack: 'Pause',
  playingNow: 'Playing',
  playTrackAria: 'Play track',
  expandTracks: 'Show tracks',
  collapseTracks: 'Hide tracks',
  deletePack: 'Delete',
  deletePackAria: 'Delete offline pack',
  downloadPack: 'Download Offline',
  retryDownload: 'Retry Download',
  cancelDownload: 'Cancel',
  downloadedBadge: 'Ready Offline',
  resolvingTracks: 'Resolving tracklist…',
  downloadingTrackTemplate: 'Track {current}/{total}',
  downloadCancelled: 'Download cancelled.',
  downloadErrorPrefix: 'Download failed:',
  offlineDownloadDisabled: 'Reconnect to download new packs',
  licenseAttributionLabel: 'License',
  offlinePill: 'Offline',
  prevTrackAria: 'Previous offline track',
  nextTrackAria: 'Next offline track',
  shuffleOnAria: 'Disable shuffle',
  shuffleOffAria: 'Enable shuffle',
  repeatAllAria: 'Repeat all (click for repeat one)',
  repeatOneAria: 'Repeat one (click to turn repeat off)',
  repeatOffAria: 'Repeat off (click for repeat all)',
  seekAria: 'Seek offline track position',
  openEqAria: 'Open 10-band equalizer',
};

const RO_COPY: OfflinePacksCopy = {
  headerButtonLabel: 'Pachete Offline',
  headerButtonAria: 'Deschide Pachetele Offline pentru călătorii',
  offlineBannerCta: 'Deschide Pachete Offline',
  drawerTitle: 'Pachete Offline',
  drawerSubtitle: 'Colecții audio Creative Commons salvate local pentru zboruri și zone fără semnal.',
  closeAria: 'Închide panoul Pachete Offline',
  storageUsedLabel: 'Stocare offline',
  airplaneModeReady: 'Mod Avion — Pachete gata de redare',
  onlineReadyToDownload: 'Online — Pregătit pentru descărcare',
  downloadedSectionTitle: 'Descărcate & Gata Offline',
  downloadedEmptyTitle: 'Niciun pachet salvat încă',
  downloadedEmptyHint: 'Descarcă un pachet mai jos înainte de zbor pentru audiție fără internet.',
  availableSectionTitle: 'Pachete Disponibile',
  availableHint: 'Colecții Archive.org Creative Commons & domeniu public',
  tracksLabel: 'piese',
  minLabel: 'min',
  mbEstimatePrefix: '~',
  playPack: 'Redă pachetul',
  pausePack: 'Pauză',
  playingNow: 'În redare',
  playTrackAria: 'Redă piesa',
  expandTracks: 'Arată piesele',
  collapseTracks: 'Ascunde piesele',
  deletePack: 'Șterge',
  deletePackAria: 'Șterge pachetul offline',
  downloadPack: 'Descarcă Offline',
  retryDownload: 'Reîncearcă',
  cancelDownload: 'Anulează',
  downloadedBadge: 'Gata Offline',
  resolvingTracks: 'Se încarcă lista de piese…',
  downloadingTrackTemplate: 'Piesa {current}/{total}',
  downloadCancelled: 'Descărcare anulată.',
  downloadErrorPrefix: 'Eroare descărcare:',
  offlineDownloadDisabled: 'Reconectează-te pentru a descărca',
  licenseAttributionLabel: 'Licență',
  offlinePill: 'Offline',
  prevTrackAria: 'Piesa anterioară offline',
  nextTrackAria: 'Piesa următoare offline',
  shuffleOnAria: 'Dezactivează amestecarea',
  shuffleOffAria: 'Activează amestecarea',
  repeatAllAria: 'Repetă tot (apasă pentru repetare piesă)',
  repeatOneAria: 'Repetă o piesă (apasă pentru oprire)',
  repeatOffAria: 'Repetare oprită (apasă pentru repetare tot)',
  seekAria: 'Derulează piesa offline',
  openEqAria: 'Deschide egalizatorul pe 10 benzi',
};

export function getOfflinePacksCopy(locale?: string): OfflinePacksCopy {
  return locale === 'ro' ? RO_COPY : EN_COPY;
}

export function useOfflinePacksCopy(): OfflinePacksCopy {
  const { locale } = useI18n();
  return getOfflinePacksCopy(locale);
}
