import React from "react";
import { AbsoluteFill } from "remotion";
import { KEPOO_CAST_V7 } from "./castRegistry";
import { SiKepooMascot } from "./KurzgesagtAssets";
import { AmbientParticles, BrandMarkV5, KV5, V5_THEMES } from "./KurzgesagtUI";

const THEME = V5_THEMES.sunset;

export const ThumbnailV5: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        fontFamily: "'Poppins', sans-serif",
        background: `radial-gradient(circle at 50% 34%, ${THEME.bgMid} 0%, ${THEME.bgTop} 64%, ${THEME.floor} 100%)`,
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <AmbientParticles opacity={0.72} variant="sparkles" theme={THEME} />
        <SiKepooMascot {...KEPOO_CAST_V7.diverMint} x={290} y={1240} scale={1.2} mood="shocked" action="panic" />
        <SiKepooMascot {...KEPOO_CAST_V7.hostDetective} x={710} y={1225} scale={1.2} flipX mood="proud" action="pointUp" />
      </svg>

      <div style={{ position: "absolute", top: 245, left: 70, right: 70, textAlign: "center" }}>
        <div
          style={{
            display: "inline-block",
            background: "rgba(11, 19, 43, 0.8)",
            border: `2px solid ${THEME.accent}`,
            color: THEME.accent,
            fontWeight: 800,
            fontSize: 26,
            letterSpacing: 3,
            padding: "10px 28px",
            borderRadius: 999,
          }}
        >
          FAKTA SAINS
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: 80,
            fontWeight: 900,
            lineHeight: 1.08,
            color: KV5.white,
            textShadow: "0 10px 30px rgba(0,0,0,0.55)",
          }}
        >
          JUDUL HOOK <span style={{ color: THEME.accent }}>PENASARAN!</span>
        </div>
      </div>

      <BrandMarkV5 />
    </AbsoluteFill>
  );
};
