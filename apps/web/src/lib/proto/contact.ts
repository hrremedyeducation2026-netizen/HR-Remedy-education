import { BRAND } from '@hrri/shared';
import { COMPANY } from './site';

// ── Contact details ────────────────────────────────────────────────────────
export const CONTACT_COPY = {
  phone: COMPANY.phone,
  email: COMPANY.email,
  street: BRAND.address.street as string,
  city: BRAND.address.locality as string,
  postalCode: BRAND.address.postalCode as string,
  mapQuery: COMPANY.mapQuery,
  hours: 'Monday to Saturday',
  hoursConfirmed: false,
  whatsappText: 'Hello, I would like to know about practical training at HR Remedy India.',
};
export type ContactCopy = typeof CONTACT_COPY;
export function contactDetails(c: ContactCopy) {
  const digits = c.phone.replace(/\D/g, '');
  return {
    ...c,
    phoneE164: `+${digits}`,
    phoneHref: `tel:+${digits}`,
    mailHref: `mailto:${c.email}`,
    address: `${c.street}, ${c.city} ${c.postalCode}`,
    whatsappHref: `https://wa.me/${digits}?text=${encodeURIComponent(c.whatsappText)}`,
    mapHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.mapQuery)}`,
  };
}
export type ContactDetails = ReturnType<typeof contactDetails>;
