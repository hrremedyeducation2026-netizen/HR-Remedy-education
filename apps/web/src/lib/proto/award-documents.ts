// Award panels published on hrremedyindia.com, shown in the certifications gallery.
const img = (src: string, alt = '') => ({ src, alt, decorative: !alt, caption: '', focalX: 50, focalY: 50 });

export const AWARD_DOCUMENTS = [
  {
    title: 'Awards & recognition panel (part 1)',
    image: img('/assets/legacy/awards/award-doc-1.webp', 'Awards and recognitions panel from HR Remedy India’s website, part 1, listing awards with their logos and years.'),
    preview: img('/assets/legacy/awards/award-doc-1-thumb.webp'),
    status: 'Historical awards, 2010–2024, as published on hrremedyindia.com',
  },
  {
    title: 'Awards & recognition panel (part 2)',
    image: img('/assets/legacy/awards/award-doc-2.webp', 'Awards and recognitions panel from HR Remedy India’s website, part 2.'),
    preview: img('/assets/legacy/awards/award-doc-2-thumb.webp'),
    status: 'Historical awards, as published on hrremedyindia.com',
  },
];
