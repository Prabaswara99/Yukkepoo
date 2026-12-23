import React from "react";
import { Composition, Still, continueRender, delayRender, staticFile } from "remotion";
import { EpisodeV5 } from "./EpisodeV5";
import { ThumbnailV5 } from "./ThumbnailV5";
import { FPS, TOTAL_FRAMES } from "./timeline";

let fontsReady = false;
const ensurePoppinsFonts = () => {
  if (fontsReady || typeof document === "undefined") return;
  fontsReady = true;
  const handle = delayRender("Memuat font Poppins lokal");
  const weights = [500, 600, 700, 800, 900];
  Promise.all(
    weights.map((w) =>
      new FontFace("Poppins", `url(${staticFile(`fonts/poppins-${w}.woff2`)})`, {
        weight: String(w),
        style: "normal",
      })
        .load()
        .then((loaded) => {
          document.fonts.add(loaded);
        }),
    ),
  )
    .then(() => document.fonts.ready)
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error("Gagal memuat font Poppins:", err);
      continueRender(handle);
    });
};

export const RemotionRoot: React.FC = () => {
  ensurePoppinsFonts();
  return (
    <>
      <Composition
        id="EpisodeV5"
        component={EpisodeV5}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
      />
      <Still id="ThumbnailV5" component={ThumbnailV5} width={1080} height={1920} />
    </>
  );
};
