import { describe, expect, it } from 'vitest';
import {
  exportStationsToM3u,
  parseM3uPlaylist,
  parseOpmlPlaylist,
} from '../src/playlist-parser';
import type { Station } from '../src/types';

describe('parseM3uPlaylist', () => {
  it('parses #EXTM3U metadata, plain URLs, protocol/codec inference, and deduplicates', () => {
    const m3u = [
      '#EXTM3U',
      '#EXTINF:-1 group-title="Jazz;Chill" tvg-logo="https://cdn.example.com/jazz.png" tvg-country="fr",FIP Jazz Radio',
      'https://stream.example.com/live/fip-jazz.m3u8',
      '#EXTINF:-1 group-title="Audiophile, Lossless",Hi-Res FLAC Stream',
      'https://flac.example.org/radio.flac',
      '#EXTINF:-1 group-title="Duplicate",Duplicate Jazz',
      'https://STREAM.EXAMPLE.COM/live/fip-jazz.m3u8',
      '#EXTGRP:Electronic',
      'http://icecast.example.net:8000/nightwave.mp3',
      'https://media.example.io/ambient-session.m4a',
      'https://radio.example.org/opus-feed.ogg',
    ].join('\n');

    const stations = parseM3uPlaylist(m3u);
    expect(stations).toHaveLength(5);

    expect(stations[0]).toMatchObject({
      providerId: 'custom',
      adFreeTier: 'unverified_commercial',
      name: 'FIP Jazz Radio',
      artworkUrl: 'https://cdn.example.com/jazz.png',
      countryCode: 'FR',
      tags: ['Jazz', 'Chill'],
      streams: [
        {
          url: 'https://stream.example.com/live/fip-jazz.m3u8',
          protocol: 'hls',
          codec: 'AAC',
        },
      ],
    });

    expect(stations[1]).toMatchObject({
      name: 'Hi-Res FLAC Stream',
      tags: ['Audiophile', 'Lossless'],
      streams: [
        {
          url: 'https://flac.example.org/radio.flac',
          protocol: 'icecast',
          codec: 'FLAC',
        },
      ],
    });

    expect(stations[2]).toMatchObject({
      name: 'nightwave',
      tags: ['Electronic'],
      streams: [
        {
          url: 'http://icecast.example.net:8000/nightwave.mp3',
          protocol: 'icecast',
          codec: 'MP3',
        },
      ],
    });

    expect(stations[3]).toMatchObject({
      name: 'ambient session',
      streams: [
        {
          url: 'https://media.example.io/ambient-session.m4a',
          protocol: 'direct',
          codec: 'AAC',
        },
      ],
    });

    expect(stations[4]?.streams[0]).toMatchObject({
      protocol: 'icecast',
      codec: 'OGG',
    });
  });

  it('rejects XSS and unsafe URL schemes without leaking metadata to subsequent valid entries', () => {
    const maliciousM3u = [
      '#EXTM3U',
      '#EXTINF:-1 tvg-logo="javascript:alert(1)",XSS Station',
      'javascript:alert(document.cookie)',
      '#EXTINF:-1,Data URI',
      'data:audio/mp3;base64,SUQzAw==',
      '#EXTINF:-1,Local File',
      'file:///etc/passwd',
      '#EXTINF:-1,FTP Stream',
      'ftp://files.example.com/stream.mp3',
      '#EXTINF:-1,Malformed',
      'not a url at all',
      '#EXTINF:-1 tvg-logo="javascript:evil()" group-title="Safe",Clean Radio',
      'https://safe.example.com/live.aac',
    ].join('\n');

    const stations = parseM3uPlaylist(maliciousM3u);
    expect(stations).toHaveLength(1);
    expect(stations[0]).toMatchObject({
      name: 'Clean Radio',
      tags: ['Safe'],
      streams: [
        {
          url: 'https://safe.example.com/live.aac',
          protocol: 'icecast',
          codec: 'AAC',
        },
      ],
    });
    expect(stations[0]?.artworkUrl).toBeUndefined();
  });
});

describe('parseOpmlPlaylist', () => {
  it('parses audio outlines, decodes XML entities, skips RSS feeds and unsafe URLs, and deduplicates', () => {
    const opml = `<?xml version="1.0" encoding="UTF-8"?>
      <opml version="2.0">
        <head><title>My Radio Stations</title></head>
        <body>
          <!-- <outline text="Commented Out" url="https://commented.example.com/stream.mp3" /> -->
          <outline text="Radio Folder">
            <outline type="audio" text="Jazz &amp; Blues" title="Jazz &amp; Blues &#8212; Live" url="https://radio.example.com/jazz.mp3" htmlUrl="https://radio.example.com" category="Jazz,Blues" />
            <outline type="link" text="HLS Ambient" xmlUrl="https://hls.example.com/ambient/master.m3u8" />
            <outline type="audio" text="Duplicate Jazz" url="https://RADIO.EXAMPLE.COM/jazz.mp3" />
            <outline type="rss" text="Podcast Feed" xmlUrl="https://podcast.example.com/feed.xml" />
            <outline text="Implicit RSS Feed" xmlUrl="https://news.example.com/rss" />
            <outline text="XSS Payload" url="javascript:alert(1)" />
            <outline text="Data Payload" xmlUrl="data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;" />
            <outline text="Local File" url="file:///C:/Windows/System32/cmd.exe" />
          </outline>
        </body>
      </opml>`;

    const stations = parseOpmlPlaylist(opml);
    expect(stations).toHaveLength(2);

    expect(stations[0]).toMatchObject({
      providerId: 'custom',
      adFreeTier: 'unverified_commercial',
      name: 'Jazz & Blues — Live',
      externalWebUrl: 'https://radio.example.com/',
      tags: ['Jazz', 'Blues'],
      streams: [
        {
          url: 'https://radio.example.com/jazz.mp3',
          protocol: 'icecast',
          codec: 'MP3',
        },
      ],
    });

    expect(stations[1]).toMatchObject({
      name: 'HLS Ambient',
      tags: ['Imported'],
      streams: [
        {
          url: 'https://hls.example.com/ambient/master.m3u8',
          protocol: 'hls',
          codec: 'AAC',
        },
      ],
    });
  });
});

describe('exportStationsToM3u', () => {
  it('exports stations to valid #EXTM3U and roundtrips cleanly with parseM3uPlaylist', () => {
    const stations: Station[] = [
      {
        id: 'rp:0',
        providerId: 'radioparadise',
        remoteId: '0',
        name: 'Radio Paradise — Main Mix',
        artworkUrl: 'https://img.radioparadise.com/channels/chan-0.jpg',
        adFreeTier: 'verified_zero_ads',
        tags: ['Eclectic', 'FLAC'],
        streams: [
          {
            url: 'https://stream.radioparadise.com/flac',
            protocol: 'icecast',
            codec: 'FLAC',
          },
        ],
      },
      {
        id: 'soundscape:soft-rain',
        providerId: 'soundscape',
        remoteId: 'soft-rain',
        name: 'Soft Rain',
        adFreeTier: 'royalty_free_safe',
        tags: ['Nature'],
        streams: [
          {
            url: 'procedural://soft-rain',
            protocol: 'procedural',
            codec: 'WEBAUDIO',
          },
        ],
      },
      {
        id: 'custom:1',
        providerId: 'custom',
        remoteId: 'custom-1',
        name: 'Chill "Lounge"\nFM',
        artworkUrl: 'javascript:alert(1)',
        adFreeTier: 'unverified_commercial',
        tags: ['Chill'],
        streams: [
          {
            url: 'https://stream.example.com/chill.m3u8',
            protocol: 'hls',
            codec: 'AAC',
          },
        ],
      },
    ];

    const m3u = exportStationsToM3u(stations);
    expect(m3u.startsWith('#EXTM3U\n')).toBe(true);
    expect(m3u).not.toContain('procedural://');
    expect(m3u).not.toContain('javascript:');

    const reparsed = parseM3uPlaylist(m3u);
    expect(reparsed).toHaveLength(2);
    expect(reparsed[0]).toMatchObject({
      name: 'Radio Paradise — Main Mix',
      artworkUrl: 'https://img.radioparadise.com/channels/chan-0.jpg',
      tags: ['Eclectic', 'FLAC'],
      streams: [
        {
          url: 'https://stream.radioparadise.com/flac',
          protocol: 'icecast',
          codec: 'FLAC',
        },
      ],
    });
    expect(reparsed[1]).toMatchObject({
      name: 'Chill "Lounge" FM',
      tags: ['Chill'],
      streams: [
        {
          url: 'https://stream.example.com/chill.m3u8',
          protocol: 'hls',
          codec: 'AAC',
        },
      ],
    });
    expect(reparsed[1]?.artworkUrl).toBeUndefined();
  });
});
