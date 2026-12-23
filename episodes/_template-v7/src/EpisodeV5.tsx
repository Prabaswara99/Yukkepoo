import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile } from "remotion";
import captionsJson from "./captions.json";
import { KEPOO_CAST_V7 } from "./castRegistry";
import { SiKepooMascot } from "./KurzgesagtAssets";
import {
  AmbientMotionLayerV7,
  BrandMarkV5,
  CapPage,
  CinematicSubtitleV5,
  clamp,
  DiegeticCalloutV6,
  HookTitleBurstV7,
  KV5,
  LiveLensDiveV6,
  LivingStageV7,
  MoodGradeOverlayV6,
  QuestionPillV5,
  useMultiShotCamera,
  useSec,
  useSpeakingFromCaptions,
  useVoAmplitude,
  V5_THEMES,
  WipeTransitionV5,
  ZoomDiveTransitionV6,
} from "./KurzgesagtUI";
import { AnimatedCounterV7, BezierFlowV7, LiquidSurfaceV7 } from "./SimPrimitivesV7";
import { BEATS, SEG, VO_ENV } from "./timeline";

const CAPTIONS = captionsJson as CapPage[];
const THEME = V5_THEMES.sunset;

export const EpisodeV5: React.FC = () => {
  const { t, durationInFrames } = useSec();
  const speaking = useSpeakingFromCaptions(CAPTIONS);
  const mouthOpen = useVoAmplitude(CAPTIONS, VO_ENV);

  const cam = useMultiShotCamera(
    [
      { at: 0, x: 10, y: 8, scale: 1.02 },
      { at: SEG.zoom.start, x: -10, y: -12, scale: 1.06 },
      { at: SEG.twist.start, x: 8, y: 0, scale: 1.04, cut: true },
      { at: SEG.loopClose.start, x: 0, y: 0, scale: 1.02 },
    ],
    [{ at: BEATS.twistReveal, duration: 0.24, intensity: 8 }],
    { breathe: true },
  );

  return (
    <AbsoluteFill style={{ fontFamily: "'Poppins', sans-serif", background: THEME.bgTop, overflow: "hidden" }}>
      <Audio src={staticFile("vo.wav")} volume={1} />
      <Audio
        src={staticFile("music-bed.wav")}
        volume={(f) => interpolate(f, [0, 12, durationInFrames - 12, durationInFrames], [0, 0.78, 0.78, 0.6], clamp)}
      />

      {/* BABAK 1: HOOK VEKTOR + MULTI-SHAPE CAST */}
      {t < SEG.zoom.start + 0.45 && (
        <LivingStageV7
          theme={THEME}
          cameraX={cam.cameraX}
          cameraY={cam.cameraY}
          cameraScale={cam.cameraScale}
          overlay={<HookTitleBurstV7 eyebrow="FAKTA SAINS" title="TOPIK EPISODE BARU" />}
        >
          <AmbientMotionLayerV7 kinds={["rays", "air"]} color={THEME.accent} />
          <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
            <LiquidSurfaceV7 x={190} y={320} width={700} height={420} rx={48} level={0.3} />
            <SiKepooMascot {...KEPOO_CAST_V7.diverMint} x={315} y={1200} scale={1.06} mood="curious" action="bounce" />
            <SiKepooMascot {...KEPOO_CAST_V7.hostDetective} x={700} y={1190} scale={1.06} flipX speaking={speaking} mouthOpen={mouthOpen} mood="thinking" />
          </svg>
        </LivingStageV7>
      )}

      {/* BABAK 2: LIVE LENS KE SIMULASI MIKRO */}
      {t >= SEG.zoom.start - 0.8 && t < SEG.twist.start + 0.45 && (
        <LiveLensDiveV6 at={SEG.zoom.start} previewDuration={0.75} originX={540} originY={520} glowColor={KV5.cyan}>
          <LivingStageV7
            theme={V5_THEMES.clinical}
            cameraX={cam.cameraX}
            cameraY={cam.cameraY}
            cameraScale={cam.cameraScale}
            overlay={<DiegeticCalloutV6 at={BEATS.zoomAction} x={540} y={640} dx={-120} dy={-140} value="MEKANISME" label="SIMULASI VEKTOR" color={KV5.cyan} />}
          >
            <AmbientMotionLayerV7 kinds={["water", "rays"]} color={KV5.cyan} />
            <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
              <BezierFlowV7 x1={260} y1={1150} cx={440} cy={700} x2={780} y2={520} count={6} color={KV5.gold} />
            </svg>
          </LivingStageV7>
        </LiveLensDiveV6>
      )}

      {/* BABAK 3: TWIST */}
      {t >= SEG.twist.start - 0.05 && t < SEG.riset.start + 0.22 && (
        <ZoomDiveTransitionV6 at={SEG.twist.start} glowColor={KV5.gold}>
          <LivingStageV7 theme={V5_THEMES.indigo} cameraX={cam.cameraX} cameraY={cam.cameraY} cameraScale={cam.cameraScale}>
            <AmbientMotionLayerV7 kinds={["rays", "air"]} color={KV5.gold} />
            <MoodGradeOverlayV6 color={KV5.gold} opacity={0.18} />
          </LivingStageV7>
        </ZoomDiveTransitionV6>
      )}

      {/* BABAK 4: RISET & ANGKA */}
      {t >= SEG.riset.start - 0.05 && t < SEG.loopClose.start + 0.22 && (
        <WipeTransitionV5 at={SEG.riset.start} direction="right" accent={KV5.cyan}>
          <LivingStageV7 theme={V5_THEMES.teal} cameraX={cam.cameraX} cameraY={cam.cameraY} cameraScale={cam.cameraScale}>
            <AmbientMotionLayerV7 kinds={["rays", "air"]} color={KV5.cyan} />
            <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
              <AnimatedCounterV7 from={0} to={100} at={BEATS.risetStat} suffix="%" x={540} y={560} label="DATA RISET" />
              <SiKepooMascot {...KEPOO_CAST_V7.profViolet} x={245} y={1185} scale={1.02} speaking={speaking} mouthOpen={mouthOpen} mood="proud" />
            </svg>
          </LivingStageV7>
        </WipeTransitionV5>
      )}

      {/* BABAK 5: LOOP PENUTUP */}
      {t >= SEG.loopClose.start - 0.05 && (
        <WipeTransitionV5 at={SEG.loopClose.start} direction="iris" accent={KV5.mint}>
          <LivingStageV7 theme={V5_THEMES.emerald} cameraX={cam.cameraX} cameraY={cam.cameraY} cameraScale={cam.cameraScale}>
            <AmbientMotionLayerV7 kinds={["water", "air", "rays"]} color={KV5.mint} />
            <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
              <SiKepooMascot {...KEPOO_CAST_V7.bocilGold} x={340} y={1225} mood="happy" action="bounce" />
              <SiKepooMascot {...KEPOO_CAST_V7.hostDetective} x={700} y={1190} flipX mood="happy" action="wave" speaking={speaking} mouthOpen={mouthOpen} />
            </svg>
            <QuestionPillV5 at={BEATS.loopQuestion} text="Pernah mengalami hal ini juga?" accent={V5_THEMES.emerald.accent} />
          </LivingStageV7>
        </WipeTransitionV5>
      )}

      <BrandMarkV5 />
      <CinematicSubtitleV5 captions={CAPTIONS} accent={KV5.gold} />
    </AbsoluteFill>
  );
};
