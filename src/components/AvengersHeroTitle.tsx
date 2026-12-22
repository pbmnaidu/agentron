import React from 'react';

const GENTRON_OUTER_PATH = [
  // G
  'M 224 44 H 290 V 64 H 234 V 128 H 270 V 108 H 250 V 90 H 292 V 134 L 278 148 H 224 L 210 134 V 58 Z',
  // E
  'M 306 44 H 382 V 64 H 330 V 85 H 372 V 105 H 330 V 128 H 382 V 148 H 306 Z',
  // N
  'M 396 44 H 422 L 456 108 V 44 H 480 V 148 H 454 L 420 84 V 148 H 396 Z',
  // T
  'M 494 44 H 574 V 64 H 546 V 148 H 522 V 64 H 494 Z',
  // R
  'M 588 44 H 654 L 668 58 V 92 L 654 104 H 640 L 670 148 H 644 L 616 104 H 612 V 148 H 588 Z M 612 64 V 84 H 644 V 64 Z',
  // N
  'M 794 44 H 820 L 854 108 V 44 H 878 V 148 H 852 L 818 84 V 148 H 794 Z',
].join(' ');

// Iconic oversized Avengers 'A' with extended left leg and right-pointing arrow crossbar
const AVENGERS_A_PATH =
  'M 148 14 H 178 L 166 112 H 176 L 204 126 L 173 142 H 163 L 161 158 H 135 L 138 134 H 95 L 62 186 H 30 L 148 14 Z M 148 52 L 108 114 H 141 L 148 52 Z';

// Broken orbital ring wrapping around the Avengers 'A'
const AVENGERS_RING_OUTER =
  'M 164 46 A 74 74 0 1 0 176 154 L 160 142 A 56 56 0 1 1 152 62 Z';

const SHIELD_CX = 736;
const SHIELD_CY = 96;

const SHIELD_STAR_POINTS = (() => {
  const outerR = 20;
  const innerR = 8.2;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(
      `${(SHIELD_CX + Math.cos(angle) * r).toFixed(2)},${(SHIELD_CY + Math.sin(angle) * r).toFixed(2)}`
    );
  }
  return pts.join(' ');
})();

/** Brushed chrome-silver & steel-blue Avengers-styled AGENTRON / HACKATHON 2K26 title lockup. */
export const AvengersHeroTitle: React.FC = () => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '1040px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
      }}
    >

      <h1
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          padding: 0,
          margin: '-1px',
          overflow: 'hidden',
          clip: 'rect(0, 0, 0, 0)',
          whiteSpace: 'nowrap',
          border: 0,
        }}
      >
        AGENTRON — HACKATHON 2K26
      </h1>

      <svg
        viewBox="0 0 924 206"
        role="img"
        aria-label="AGENTRON HACKATHON 2K26"
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          overflow: 'visible',
        }}
      >
        <defs>
          {/* Brushed Chrome / Ice-Silver & Steel-Blue Letter Fill */}
          <linearGradient id="aouChromeFill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="22%" stopColor="#E6F2FF" />
            <stop offset="47%" stopColor="#8BB4E6" />
            <stop offset="53%" stopColor="#3B6AA3" />
            <stop offset="72%" stopColor="#C8DDF5" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>

          {/* Specular Brushed Diagonal Sheen */}
          <linearGradient id="aouDiagonalSheen" x1="0%" y1="0%" x2="100%" y2="40%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.32)" />
            <stop offset="35%" stopColor="rgba(255, 255, 255, 0.04)" />
            <stop offset="55%" stopColor="rgba(255, 255, 255, 0.22)" />
            <stop offset="100%" stopColor="rgba(15, 23, 42, 0.16)" />
          </linearGradient>

          {/* Crisp Ice-Blue / White Outer Bevel Stroke */}
          <linearGradient id="aouChromeStroke" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#BAE6FD" />
            <stop offset="65%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>

          {/* Metallic Crimson-Red for Captain America Shield Rings & Avengers 'A' */}
          <linearGradient id="aouShieldRed" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="25%" stopColor="#EF4444" />
            <stop offset="55%" stopColor="#B91C1C" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>

          <linearGradient id="aouRedStroke" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="35%" stopColor="#FCA5A5" />
            <stop offset="70%" stopColor="#EF4444" />
            <stop offset="100%" stopColor="#FEE2E2" />
          </linearGradient>

          {/* Metallic Silver Fill (Shield silver ring & HACKATHON 2K26) */}
          <linearGradient id="aouSilverText" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#E2E8F0" />
            <stop offset="55%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#FFFFFF" />
          </linearGradient>

          {/* Deep Navy Subtitle Fill for Bright Sky Contrast */}
          <linearGradient id="aouSubtitleNavy" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="50%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#0369A1" />
          </linearGradient>

          {/* Captain America Shield Blue Core */}
          <radialGradient id="aouShieldBlue" cx="40%" cy="35%" r="68%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="52%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#091330" />
          </radialGradient>

          {/* Metallic Diagonal Specular Sheen Across Shield */}
          <linearGradient id="aouShieldSheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.42)" />
            <stop offset="45%" stopColor="rgba(255, 255, 255, 0.05)" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0.32)" />
          </linearGradient>

          <filter id="aouBlueGlow" x="-8%" y="-15%" width="116%" height="130%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="0 0 0 0 0.22  0 0 0 0 0.74  0 0 0 0 0.98  0 0 0 0.68 0"
              result="glow"
            />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Deep 3D Extrusion Shadow Layer */}
        <g opacity="0.96">
          <path
            d={AVENGERS_RING_OUTER}
            transform="translate(6, 7)"
            fill="#020817"
            stroke="#020817"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <path
            d={AVENGERS_A_PATH}
            transform="translate(6, 7)"
            fill="#020817"
            stroke="#020817"
            strokeWidth="8"
            strokeLinejoin="round"
            fillRule="evenodd"
          />
          <g transform="translate(28, 7) skewX(-11)">
            <path
              d={GENTRON_OUTER_PATH}
              fill="#020817"
              stroke="#020817"
              strokeWidth="8"
              strokeLinejoin="round"
              fillRule="evenodd"
            />
          </g>
          {/* Shield 'O' Drop Shadow */}
          <circle
            cx={SHIELD_CX + 6}
            cy={SHIELD_CY + 7}
            r="54"
            fill="#020817"
            stroke="#020817"
            strokeWidth="4"
          />
        </g>

        {/* Main Brushed Chrome-Silver & Ice-Blue AGENTRON Wordmark */}
        <g filter="url(#aouBlueGlow)">
          {/* Avengers Ring */}
          <path
            d={AVENGERS_RING_OUTER}
            fill="url(#aouChromeFill)"
            stroke="url(#aouChromeStroke)"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />

          {/* GENTR_N Letters */}
          <g transform="translate(22, 0) skewX(-11)">
            <path
              d={GENTRON_OUTER_PATH}
              fill="url(#aouChromeFill)"
              stroke="url(#aouChromeStroke)"
              strokeWidth="3.1"
              strokeLinejoin="round"
              fillRule="evenodd"
            />
            <path
              d={GENTRON_OUTER_PATH}
              fill="url(#aouDiagonalSheen)"
              fillRule="evenodd"
              pointerEvents="none"
            />
          </g>

          {/* Giant Avengers 'A' with Arrow Crossbar (Red) */}
          <path
            d={AVENGERS_A_PATH}
            fill="url(#aouShieldRed)"
            stroke="url(#aouRedStroke)"
            strokeWidth="3.5"
            strokeLinejoin="round"
            fillRule="evenodd"
          />
          <path
            d={AVENGERS_A_PATH}
            fill="url(#aouDiagonalSheen)"
            fillRule="evenodd"
            pointerEvents="none"
          />
        </g>

        {/* Captain America Vibranium Shield in Place of 'O' */}
        <g>
          {/* Outer Red Ring */}
          <circle
            cx={SHIELD_CX}
            cy={SHIELD_CY}
            r="53"
            fill="url(#aouShieldRed)"
            stroke="url(#aouChromeStroke)"
            strokeWidth="3.1"
          />
          {/* Brushed Silver Ring */}
          <circle
            cx={SHIELD_CX}
            cy={SHIELD_CY}
            r="41"
            fill="url(#aouSilverText)"
            stroke="rgba(15, 23, 42, 0.55)"
            strokeWidth="1"
          />
          {/* Inner Red Ring */}
          <circle
            cx={SHIELD_CX}
            cy={SHIELD_CY}
            r="30.5"
            fill="url(#aouShieldRed)"
            stroke="rgba(15, 23, 42, 0.55)"
            strokeWidth="1"
          />
          {/* Blue Center Field */}
          <circle
            cx={SHIELD_CX}
            cy={SHIELD_CY}
            r="21.5"
            fill="url(#aouShieldBlue)"
            stroke="rgba(255, 255, 255, 0.75)"
            strokeWidth="1.1"
          />
          {/* Glowing Chrome Star */}
          <polygon
            points={SHIELD_STAR_POINTS}
            fill="url(#aouSilverText)"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {/* Metallic Brushed Specular Overlay */}
          <circle
            cx={SHIELD_CX}
            cy={SHIELD_CY}
            r="52.5"
            fill="url(#aouShieldSheen)"
            pointerEvents="none"
          />
        </g>

        {/* Subtitle: HACKATHON 2K26 (Compact Height, Full-Width Span) */}
        <g transform="translate(172, 178) scale(1.08, 1) skewX(-11)">
          {/* Shadow */}
          <text
            x="1.5"
            y="2.5"
            textAnchor="start"
            textLength="645"
            lengthAdjust="spacing"
            fontFamily="'Orbitron', system-ui, sans-serif"
            fontWeight="700"
            fontSize="21"
            fill="#071124"
            stroke="#071124"
            strokeWidth="3"
            strokeLinejoin="round"
          >
            HACKATHON 2K26
          </text>
          {/* Silver Metallic Text */}
          <text
            x="0"
            y="0"
            textAnchor="start"
            textLength="645"
            lengthAdjust="spacing"
            fontFamily="'Orbitron', system-ui, sans-serif"
            fontWeight="700"
            fontSize="21"
            fill="url(#aouSilverText)"
            stroke="rgba(186, 230, 253, 0.5)"
            strokeWidth="0.5"
          >
            HACKATHON 2K26
          </text>
        </g>
      </svg>
    </div>
  );
};
