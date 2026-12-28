/** A tool's own logo. The tool name always stands beside it as text, so the image is decorative. No logo, no image: never a stand-in. */
export function ToolLogo({ src, className = 'tl-img' }: { src?: string; className?: string }) {
  return src ? <img className={className} src={src} alt="" loading="lazy" decoding="async" /> : null;
}
