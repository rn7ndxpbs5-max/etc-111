import type { Locale } from '../types/domain';

export const OFFICIAL_OFFICE_ADDRESS = {
  en: '41 Al Batal Ahmed Abdel Aziz Street, El Agouza, Giza, Egypt.',
  ar: '41 شارع البطل أحمد عبد العزيز، العجوزة، الجيزة، مصر.',
} as const;

export function getOfficeAddress(
  locale: Locale,
  settings?: { officeAddressEn?: string; officeAddressAr?: string }
): string {
  const custom =
    locale === 'ar'
      ? settings?.officeAddressAr?.trim()
      : settings?.officeAddressEn?.trim();
  return custom || OFFICIAL_OFFICE_ADDRESS[locale];
}

/**
 * Builds a Google Maps search link for a text street address without relying
 * on unverified geographical coordinates or claiming a verified map pin.
 */
export function toGoogleMapsSearchHref(address: string): string {
  const trimmed = (address || '').trim();
  if (!trimmed) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}`;
}
