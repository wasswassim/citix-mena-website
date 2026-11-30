import { logoStyle, trustedBrands } from "@/lib/brands";

/**
 * The "Trusted by" strip: the label and the 35 official logos running in a loop (two copies, the second hidden from
 * screen readers). On the homepage it sits at the bottom of the hero; the Tom page shows it under the opening film.
 */
type Props = { label: string; className?: string };

export default function TrustedMarquee({ label, className = "trusted" }: Props) {
  return (
    <div className={className}>
      <p className="trusted-label">{label}</p>
      <div className="marquee">
        {[0, 1].map((copy) => (
          <ul className="marquee-track" key={copy} aria-hidden={copy === 1 || undefined}>
            {trustedBrands.map((b) => (
              <li key={b.name} className="logo" role="img" aria-label={b.name} style={logoStyle(b.box)} />
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
