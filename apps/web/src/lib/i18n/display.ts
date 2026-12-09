import type { SoundscapeId, Station } from '@ez2listen/core';
import type { CategoryDef, MoreGenreId, PrimaryCategoryId } from '../categories';
import type { SiteDictionary } from './types';

export function getStationDisplayName(station: Station, dict: SiteDictionary): string {
  if (station.providerId === 'soundscape') {
    const entry = dict.categories.soundscapes[station.remoteId as SoundscapeId];
    if (entry?.name) {
      return entry.name;
    }
  }
  return station.name;
}

export function getCategoryDisplayText(
  category: Pick<CategoryDef, 'id' | 'title' | 'subtitle'>,
  dict: SiteDictionary,
): { title: string; subtitle: string } {
  const primary = dict.categories.primary[category.id as PrimaryCategoryId];
  if (primary) {
    return primary;
  }
  const more = dict.categories.moreGenres[category.id as MoreGenreId];
  if (more) {
    return more;
  }
  return {
    title: category.title,
    subtitle: category.subtitle,
  };
}
