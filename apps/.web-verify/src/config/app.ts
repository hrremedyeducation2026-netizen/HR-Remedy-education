/**
 * Centralised frontend runtime & demonstration mode configuration.
 *
 * When NEXT_PUBLIC_DEMO_MODE is "true" (or when running without a live backend API URL),
 * the web application operates strictly in Frontend Demonstration Mode using verified
 * @hrri/content records and clearly labelled sample preview data.
 */
export const IS_DEMO_MODE: boolean =
  process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
  (process.env.NEXT_PUBLIC_DEMO_MODE !== 'false' &&
    (!process.env.NEXT_PUBLIC_USE_LIVE_API || process.env.NEXT_PUBLIC_USE_LIVE_API !== 'true'));

export const DEMO_BADGE_TEXT = 'Frontend Demo Preview';
