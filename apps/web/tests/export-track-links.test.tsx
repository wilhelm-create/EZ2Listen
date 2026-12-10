import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  buildCanonicalTrackKey,
  type HistoryTrackEntry,
  type LikedSong,
} from '@ez2listen/core';
import { LikedSongsDrawer } from '../src/components/LikedSongsDrawer';
import { I18nProvider } from '../src/lib/i18n/context';

function readBlobAsText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read Blob'));
    reader.readAsText(blob);
  });
}

const SAMPLE_LIKED_SONGS: LikedSong[] = [
  {
    canonicalKey: buildCanonicalTrackKey('Simon & Garfunkel', 'Mrs. Robinson? "Live"'),
    title: 'Mrs. Robinson? "Live"',
    artist: 'Simon & Garfunkel',
    rawStreamTitle: 'Simon & Garfunkel - Mrs. Robinson? "Live"',
    album: 'Bookends',
    appleMusicUrl: 'https://music.apple.com/us/album/bookends/192688540',
    stationId: 'rp:main',
    stationName: 'Radio Paradise Main Mix',
    providerId: 'radioparadise',
    startedAtIso: '2026-12-10T08:00:00.000Z',
    likedAtIso: '2026-12-10T08:02:00.000Z',
    userTags: [],
  },
  {
    canonicalKey: buildCanonicalTrackKey('Khruangbin', 'Time (You and I)'),
    title: 'Time (You and I)',
    artist: 'Khruangbin',
    rawStreamTitle: 'Khruangbin - Time (You and I)',
    album: 'Mordechai',
    stationId: 'fip:main',
    stationName: 'FIP Radio',
    providerId: 'fip',
    startedAtIso: '2026-12-10T08:10:00.000Z',
    likedAtIso: '2026-12-10T08:11:00.000Z',
    userTags: [],
  },
];

const SAMPLE_RECENT_TRACKS: HistoryTrackEntry[] = [
  {
    canonicalKey: buildCanonicalTrackKey('Air & Beth Hirsch', 'All I Need?'),
    title: 'All I Need?',
    artist: 'Air & Beth Hirsch',
    album: 'Moon Safari',
    stationId: 'somafm:groovesalad',
    stationName: 'SomaFM Groove Salad',
    providerId: 'somafm',
    playedAtIso: '2026-12-10T09:15:00.000Z',
  },
  {
    canonicalKey: buildCanonicalTrackKey('Nils Frahm', 'Says'),
    title: 'Says',
    artist: 'Nils Frahm',
    album: 'Spaces',
    stationId: 'fip:main',
    stationName: 'FIP Radio',
    providerId: 'fip',
    playedAtIso: '2026-12-10T09:05:00.000Z',
  },
];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('LikedSongsDrawer "Open in..." streaming links & CSV/M3U8 exports', () => {
  it('renders mobile-first "Open in..." external links with 44px touch targets and safe target/_blank rel attributes in both Liked Songs and Recently Played tabs', () => {
    render(
      <I18nProvider locale="en">
        <LikedSongsDrawer
          open={true}
          onClose={() => {}}
          likedSongs={SAMPLE_LIKED_SONGS}
          recentlyPlayed={SAMPLE_RECENT_TRACKS}
          previewingKey={null}
          onPlayPreview={() => {}}
          onStopPreview={() => {}}
          onRemoveSong={() => {}}
          onToggleLikeTrack={() => {}}
          onClearRecentlyPlayed={() => {}}
        />
      </I18nProvider>,
    );

    // 1. Liked Songs tab: toggle "Open in..." on first song
    const openLikedToggle = screen.getByRole('button', {
      name: 'Open Mrs. Robinson? "Live" in streaming services',
    });
    expect(openLikedToggle.className).toContain('min-h-[44px]');
    expect(openLikedToggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(openLikedToggle);
    expect(openLikedToggle.getAttribute('aria-expanded')).toBe('true');

    const encodedLiked = encodeURIComponent('Simon & Garfunkel Mrs. Robinson? "Live"');
    const spotifyLiked = screen.getByRole('link', {
      name: 'Open Mrs. Robinson? "Live" on Spotify',
    });
    const appleLiked = screen.getByRole('link', {
      name: 'Open Mrs. Robinson? "Live" on Apple Music',
    });
    const ytLiked = screen.getByRole('link', {
      name: 'Open Mrs. Robinson? "Live" on YouTube Music',
    });
    const bandcampLiked = screen.getByRole('link', {
      name: 'Open Mrs. Robinson? "Live" on Bandcamp',
    });
    const discogsLiked = screen.getByRole('link', {
      name: 'Open Mrs. Robinson? "Live" on Discogs',
    });

    for (const anchor of [spotifyLiked, appleLiked, ytLiked, bandcampLiked, discogsLiked]) {
      expect(anchor.getAttribute('target')).toBe('_blank');
      expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
      expect(anchor.className).toContain('min-h-[44px]');
    }

    expect(spotifyLiked.getAttribute('href')).toBe(
      `https://open.spotify.com/search/${encodedLiked}`,
    );
    // Direct Apple Music URL preferred
    expect(appleLiked.getAttribute('href')).toBe(
      'https://music.apple.com/us/album/bookends/192688540',
    );
    expect(ytLiked.getAttribute('href')).toBe(
      `https://music.youtube.com/search?q=${encodedLiked}`,
    );
    expect(bandcampLiked.getAttribute('href')).toBe(
      `https://bandcamp.com/search?q=${encodedLiked}`,
    );
    expect(discogsLiked.getAttribute('href')).toBe(
      `https://www.discogs.com/search/?q=${encodedLiked}&type=release`,
    );

    // 2. Switch to Recently Played tab and verify "Open in..." links there too
    fireEvent.click(screen.getByRole('tab', { name: /Recently Played/i }));

    const openRecentToggle = screen.getByRole('button', {
      name: 'Open All I Need? in streaming services',
    });
    expect(openRecentToggle.className).toContain('min-h-[44px]');
    fireEvent.click(openRecentToggle);
    expect(openRecentToggle.getAttribute('aria-expanded')).toBe('true');

    const encodedRecent = encodeURIComponent('Air & Beth Hirsch All I Need?');
    const appleRecent = screen.getByRole('link', {
      name: 'Open All I Need? on Apple Music',
    });
    const spotifyRecent = screen.getByRole('link', {
      name: 'Open All I Need? on Spotify',
    });
    expect(appleRecent.getAttribute('href')).toBe(
      `https://music.apple.com/search?term=${encodedRecent}`,
    );
    expect(spotifyRecent.getAttribute('href')).toBe(
      `https://open.spotify.com/search/${encodedRecent}`,
    );
    expect(appleRecent.getAttribute('rel')).toBe('noopener noreferrer');
    expect(appleRecent.getAttribute('target')).toBe('_blank');
  });

  it('downloads active tab CSV and M3U8 exports (respecting active search filter) for both Liked Songs and Recently Played tabs', async () => {
    const capturedDownloads: Array<{ blob: Blob; downloadName: string }> = [];

    const origCreateObjectUrl = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    const origRevokeObjectUrl = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');

    const createObjectUrlSpy = vi.fn((obj: Blob | MediaSource) => {
      capturedDownloads.push({
        blob: obj as Blob,
        downloadName: '',
      });
      return `blob:ez2listen-test/${capturedDownloads.length}`;
    });
    const revokeObjectUrlSpy = vi.fn();

    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      writable: true,
      value: createObjectUrlSpy,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      writable: true,
      value: revokeObjectUrlSpy,
    });

    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        const last = capturedDownloads[capturedDownloads.length - 1];
        if (last) {
          last.downloadName = this.download;
        }
      });

    try {
      render(
        <I18nProvider locale="en">
          <LikedSongsDrawer
            open={true}
            onClose={() => {}}
            likedSongs={SAMPLE_LIKED_SONGS}
            recentlyPlayed={SAMPLE_RECENT_TRACKS}
            previewingKey={null}
            onPlayPreview={() => {}}
            onStopPreview={() => {}}
            onRemoveSong={() => {}}
            onToggleLikeTrack={() => {}}
            onClearRecentlyPlayed={() => {}}
          />
        </I18nProvider>,
      );

      const csvButton = screen.getByRole('button', { name: 'Download CSV' });
      const m3u8Button = screen.getByRole('button', { name: 'Download M3U8 playlist' });
      expect(csvButton.className).toContain('min-h-[44px]');
      expect(m3u8Button.className).toContain('min-h-[44px]');

      // Export Liked Songs CSV & M3U8
      fireEvent.click(csvButton);
      fireEvent.click(m3u8Button);

      expect(capturedDownloads).toHaveLength(2);
      expect(capturedDownloads[0]?.downloadName).toBe('ez2listen-liked-songs.csv');
      expect(capturedDownloads[1]?.downloadName).toBe('ez2listen-liked-songs.m3u8');

      const likedCsvText = await readBlobAsText(capturedDownloads[0]!.blob);
      expect(likedCsvText).toContain(
        'Title,Artist,Album,Station,Timestamp,SpotifySearch,YouTubeMusicSearch',
      );
      expect(likedCsvText).toContain('"Mrs. Robinson? ""Live"""');
      expect(likedCsvText).toContain('Time (You and I)');

      const likedM3u8Text = await readBlobAsText(capturedDownloads[1]!.blob);
      expect(likedM3u8Text.startsWith('#EXTM3U\n')).toBe(true);
      expect(likedM3u8Text).toContain('#EXTINF:-1,Simon & Garfunkel - Mrs. Robinson? "Live"');
      expect(likedM3u8Text).toContain('#EXTVLCOPT:station=Radio Paradise Main Mix');

      // Switch to Recently Played tab, filter to "Nils", and export CSV & M3U8
      fireEvent.click(screen.getByRole('tab', { name: /Recently Played/i }));
      fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Nils' } });

      fireEvent.click(screen.getByRole('button', { name: 'Download CSV' }));
      fireEvent.click(screen.getByRole('button', { name: 'Download M3U8 playlist' }));

      expect(capturedDownloads).toHaveLength(4);
      expect(capturedDownloads[2]?.downloadName).toBe('ez2listen-recently-played.csv');
      expect(capturedDownloads[3]?.downloadName).toBe('ez2listen-recently-played.m3u8');

      const recentCsvText = await readBlobAsText(capturedDownloads[2]!.blob);
      expect(recentCsvText).toContain('Says,Nils Frahm,Spaces,FIP Radio,2026-12-10T09:05:00.000Z');
      expect(recentCsvText).not.toContain('All I Need?');

      const recentM3u8Text = await readBlobAsText(capturedDownloads[3]!.blob);
      expect(recentM3u8Text).toContain('#EXTINF:-1,Nils Frahm - Says');
      expect(recentM3u8Text).toContain('#EXTVLCOPT:station=FIP Radio');
      expect(recentM3u8Text).not.toContain('All I Need?');

      expect(createObjectUrlSpy).toHaveBeenCalledTimes(4);
      expect(anchorClickSpy).toHaveBeenCalledTimes(4);
      expect(revokeObjectUrlSpy).toHaveBeenCalledTimes(4);
    } finally {
      if (origCreateObjectUrl) {
        Object.defineProperty(URL, 'createObjectURL', origCreateObjectUrl);
      } else {
        Reflect.deleteProperty(URL, 'createObjectURL');
      }
      if (origRevokeObjectUrl) {
        Object.defineProperty(URL, 'revokeObjectURL', origRevokeObjectUrl);
      } else {
        Reflect.deleteProperty(URL, 'revokeObjectURL');
      }
    }
  });
});
