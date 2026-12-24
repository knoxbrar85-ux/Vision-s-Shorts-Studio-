import React from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type Scene = {
  headline: string;
  caption: string;
  durationInFrames: number;
  bgImage?: string;
};

const SceneCard: React.FC<{ scene: Scene; isFirst: boolean }> = ({
  scene,
  isFirst,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const bgScale = interpolate(frame, [0, scene.durationInFrames], [1.0, 1.12], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0F19", overflow: "hidden" }}>
      {scene.bgImage && (
        <AbsoluteFill>
          <Img
            src={staticFile(scene.bgImage)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${bgScale})`,
              opacity: 0.45,
            }}
          />
          <AbsoluteFill
            style={{
              background:
                "linear-gradient(180deg, rgba(11,15,25,0.75) 0%, rgba(11,15,25,0.55) 50%, rgba(11,15,25,0.85) 100%)",
            }}
          />
        </AbsoluteFill>
      )}

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: 72,
          fontFamily: "DejaVu Sans, sans-serif",
        }}
      >
        <div
          style={{
            transform: `scale(${isFirst ? 1 : pop})`,
            backgroundColor: "#FACC15",
            color: "#0B0F19",
            fontSize: isFirst ? 64 : 44,
            fontWeight: 900,
            padding: "18px 36px",
            borderRadius: 16,
            textTransform: "uppercase",
            letterSpacing: 2,
            marginBottom: 48,
            textAlign: "center",
            boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
          }}
        >
          {scene.headline}
        </div>

        <div
          style={{
            color: "#FFFFFF",
            fontSize: 56,
            fontWeight: 700,
            lineHeight: 1.35,
            textAlign: "center",
            maxWidth: 920,
            opacity: isFirst ? 1 : pop,
            transform: `translateY(${(1 - pop) * 30}px)`,
            textShadow: "0 4px 20px rgba(0,0,0,0.8)",
          }}
        >
          {scene.caption}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ShortVideo: React.FC<{ scenes: Scene[] }> = ({ scenes }) => {
  let start = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0F19" }}>
      <Audio src={staticFile("voice.mp3")} />
      {scenes.map((scene, idx) => {
        const from = start;
        start += scene.durationInFrames;
        return (
          <Sequence
            key={idx}
            from={from}
            durationInFrames={scene.durationInFrames}
          >
            <SceneCard scene={scene} isFirst={idx === 0} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ViralShort"
      component={ShortVideo}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={300}
      defaultProps={{ scenes: [] as Scene[] }}
      calculateMetadata={({ props }) => {
        const total = props.scenes.reduce((sum, s) => sum + s.durationInFrames, 0);
        return { durationInFrames: Math.max(30, total) };
      }}
    />
  );
};
