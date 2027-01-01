/**
 * The big "// TSHIRTS" heading on a category page.
 * Plays a glitch-in (corrupted slices of the letters), then a glowing light streak sweeps across it.
 * All motion is CSS (see "Neon title" in globals.css); with reduced motion it just appears.
 */
export default function NeonTitle({ label }: { label: string }) {
  return (
    <div className="neon-wrap">
      <span aria-hidden="true" className="neon-dash neon-dash-l" />

      <div className="neon-stage">
        <h2 id="shop-title" tabIndex={-1} className="neon-title display outline-none">
          <span aria-hidden="true" className="neon-slash">
            {"// "}
          </span>
          {label}
        </h2>

        {/* Light streak that sweeps left to right across the title */}
        <svg aria-hidden="true" focusable="false" className="neon-swoosh" viewBox="0 0 300 60" preserveAspectRatio="none">
          <path
            className="swoosh swoosh-magenta"
            pathLength={1}
            d="M0 30 C40 56 70 4 110 32 S170 52 210 26 S265 10 300 34"
          />
          <path
            className="swoosh swoosh-cyan"
            pathLength={1}
            d="M0 36 C30 8 55 58 95 30 S150 6 190 30 S250 50 300 24"
          />
        </svg>
      </div>

      <span aria-hidden="true" className="neon-dash neon-dash-r" />
    </div>
  );
}
