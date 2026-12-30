import type { LanguageCode } from '@/i18n/ui';

/**
 * The series an article or a tip can belong to: the key goes in its `series`
 * field, whatever its language, and visitors read the name.
 */
export const seriesNames = {
  'go-for-node-devs': {
    fr: 'Go vu par un dev Node.js',
    en: 'Go Through a Node.js Dev’s Eyes',
  },
} as const satisfies Record<string, Record<LanguageCode, string>>;

export type SeriesId = keyof typeof seriesNames;

export const seriesIds = Object.keys(seriesNames) as Array<SeriesId>;
