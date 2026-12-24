import { IconSymbols } from './icons/IconSymbols';

/*
 * Shared SVG definitions, mounted once in App (spec 5.2). Not display:none, which breaks pattern references.
 * Shared ids use the np- prefix; per-instance ids come from useSvgId().
 * Owner of this file: the orchestrator (contract). Ask before adding shared patterns; prefer local <defs>.
 */
export function ArtDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute', overflow: 'hidden' }} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="np-hatch-ink" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="1.6" x2="1.6" y2="3.2" stroke="#2B1B12" strokeWidth=".9" />
        </pattern>
        <pattern id="np-hatch-fine" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="1.8" x2="1.8" y2="3.6" stroke="#2B1B12" strokeWidth=".55" />
        </pattern>
        <pattern id="np-hatch-cross" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <line x1="1.6" x2="1.6" y2="3.2" stroke="#2B1B12" strokeWidth=".9" />
        </pattern>
        <pattern id="np-hatch-pine" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="2.5" x2="2.5" y2="5" stroke="#132A1E" strokeWidth="1.3" />
        </pattern>
        <pattern id="np-hatch-ice" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <line x1="3" x2="3" y2="6" stroke="#A8C8D6" strokeWidth="1.4" />
        </pattern>
        <pattern id="np-hatch-gold" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="2" x2="2" y2="4" stroke="#7C5A24" strokeWidth=".9" />
        </pattern>
        <pattern id="np-hatch-snow" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
          <line x1="2" x2="2" y2="4" stroke="#FBF6EA" strokeWidth=".9" />
        </pattern>
        <pattern id="np-fur" width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r=".8" fill="#E6D6B5" />
          <circle cx="4.5" cy="4.2" r=".8" fill="#E6D6B5" />
        </pattern>
        <pattern id="np-hazard" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="12" height="24" fill="#B23A30" />
          <rect x="12" width="12" height="24" fill="#FBF6EA" />
        </pattern>
        <pattern id="np-airmail" width="20" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)">
          <rect width="10" height="10" fill="#B23A30" />
          <rect x="10" width="10" height="10" fill="#A8C8D6" />
        </pattern>
      </defs>
      <IconSymbols />
    </svg>
  );
}
