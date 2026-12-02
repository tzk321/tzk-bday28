import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
  Sequence,
  Easing,
  random,
  Audio,
  staticFile,
} from 'remotion';

const W = 1080;
const H = 1920;

const GOLD = '#F6C86B';
const GOLD_D = '#C98A2E';
const PINK = '#FF5F8F';
const CREAM = '#FFF3E0';
const BG = '#080A12';

const SERIF = '"Noto Serif CJK SC","Noto Serif CJK TC","Noto Serif CJK JP",serif';
const SANS = '"Noto Sans CJK SC","Noto Sans CJK JP","Noto Sans CJK HK",sans-serif';

const easeOut = Easing.bezier(0.16, 1, 0.3, 1);

const goldText: React.CSSProperties = {
  backgroundImage: `linear-gradient(180deg, #FFF6DE 0%, ${GOLD} 48%, ${GOLD_D} 100%)`,
  WebkitBackgroundClip: 'text',
  backgroundClip: 'text',
  color: 'transparent',
};

/* ---------- 背景 ---------- */

const Dust: React.FC = () => {
  const frame = useCurrentFrame();
  const {height} = useVideoConfig();
  const items = new Array(88).fill(0).map((_, i) => ({
    x: random('dx' + i) * W,
    y: random('dy' + i) * height,
    r: 1 + random('dr' + i) * 2.4,
    sp: 0.12 + random('ds' + i) * 0.45,
    ph: random('dp' + i) * Math.PI * 2,
    hue: random('dh' + i),
  }));
  return (
    <AbsoluteFill>
      {items.map((d, i) => {
        const y = ((d.y - frame * d.sp) % height + height) % height;
        const tw = 0.35 + 0.35 * Math.sin(frame * 0.05 + d.ph);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: d.x,
              top: y,
              width: d.r * 2,
              height: d.r * 2,
              borderRadius: '50%',
              background: d.hue > 0.82 ? PINK : GOLD,
              opacity: tw * 0.68,
              boxShadow: `0 0 ${d.r * 6}px ${d.hue > 0.82 ? PINK : GOLD}`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Backdrop: React.FC = () => {
  const frame = useCurrentFrame();
  const breath = 0.5 + 0.5 * Math.sin(frame * 0.035);
  return (
    <AbsoluteFill style={{background: BG}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 900px at 50% 34%, rgba(246,200,107,${0.17 + breath * 0.07}) 0%, rgba(246,200,107,0) 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(700px 700px at 78% 72%, rgba(255,95,143,0.14) 0%, rgba(255,95,143,0) 72%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(5,6,10,0.55) 0%, rgba(5,6,10,0) 22%, rgba(5,6,10,0) 78%, rgba(5,6,10,0.7) 100%)`,
        }}
      />
      <Dust />
    </AbsoluteFill>
  );
};

/* ---------- 幕 1：一颗光 ---------- */

const SceneOne: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 16, mass: 1.1, stiffness: 42}});
  const s2 = spring({frame: frame - 16, fps, config: {damping: 20, stiffness: 60}});
  const glow = 0.55 + 0.45 * Math.sin(frame * 0.12);

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      {[0, 1].map((k) => (
        <div
          key={k}
          style={{
            position: 'absolute',
            width: 340 + k * 200,
            height: 340 + k * 200,
            borderRadius: '50%',
            border: `1px solid rgba(246,200,107,${(0.22 - k * 0.08) * s2})`,
            transform: `scale(${interpolate(s2, [0, 1], [0.55, 1])})`,
            opacity: interpolate(s2, [0, 0.5, 1], [0, 0.9, 0.45]),
          }}
        />
      ))}
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: `radial-gradient(circle at 42% 38%, #FFFFFF 0%, ${GOLD} 55%, ${GOLD_D} 100%)`,
          transform: `scale(${s})`,
          boxShadow: `0 0 ${50 + glow * 60}px rgba(246,200,107,${0.55 + glow * 0.35}), 0 0 220px rgba(246,200,107,0.45)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          marginTop: 210,
          fontFamily: SERIF,
          fontSize: 58,
          letterSpacing: 18,
          color: 'rgba(255,243,224,0.72)',
          opacity: interpolate(frame, [34, 62], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          transform: `translateY(${interpolate(frame, [34, 66], [18, 0], {extrapolateRight: 'clamp'})}px)`,
        }}
      >
        11.07
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 幕 2：11.7 ---------- */

const SceneTwo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 15, mass: 1, stiffness: 58}});
  const sub = interpolate(frame, [44, 78], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lineW = interpolate(frame, [54, 96], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 700,
          fontSize: 400,
          lineHeight: 1,
          letterSpacing: -10,
          transform: `scale(${interpolate(s, [0, 1], [0.78, 1])})`,
          opacity: interpolate(s, [0, 0.35], [0, 1], {extrapolateRight: 'clamp'}),
          ...goldText,
          filter: 'drop-shadow(0 0 44px rgba(246,200,107,0.5)) drop-shadow(0 20px 80px rgba(246,200,107,0.35))',
        }}
      >
        11.7
      </div>

      <div style={{height: 46}} />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          opacity: sub,
          transform: `translateY(${(1 - sub) * 22}px)`,
        }}
      >
        <div style={{width: 96 * lineW, height: 1, background: `linear-gradient(90deg, rgba(246,200,107,0), ${GOLD})`}} />
        <div style={{fontFamily: SANS, fontSize: 60, letterSpacing: 12, color: CREAM, opacity: 0.9}}>
          生日快乐
        </div>
        <div style={{width: 96 * lineW, height: 1, background: `linear-gradient(90deg, ${GOLD}, rgba(246,200,107,0))`}} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 幕 3：蛋糕 ---------- */

const Candle: React.FC<{frame: number}> = ({frame}) => {
  const flick = 0.86 + 0.14 * Math.sin(frame * 0.42) + 0.05 * Math.sin(frame * 0.91);
  return (
    <div style={{position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div
        style={{
          width: 30,
          height: 48 * flick,
          borderRadius: '50% 50% 46% 46%',
          background: 'radial-gradient(circle at 50% 68%, #FFFFFF 0%, #FFE9A8 38%, #F6A93B 76%, rgba(246,169,59,0) 100%)',
          boxShadow: `0 0 ${52 + 22 * flick}px rgba(255,196,92,0.95), 0 0 150px rgba(255,150,60,0.6)`,
          marginBottom: 2,
        }}
      />
      <div style={{width: 2, height: 14, background: 'rgba(255,255,255,0.35)'}} />
      <div style={{width: 16, height: 150, borderRadius: 8, background: `linear-gradient(180deg, #FFF4D6, ${GOLD} 40%, ${GOLD_D})`, boxShadow: `0 0 18px rgba(246,200,107,0.45)`}} />
    </div>
  );
};

const SceneThree: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const tiers = [
    {w: 620, h: 132, delay: 0, r: 30},
    {w: 470, h: 112, delay: 12, r: 26},
    {w: 330, h: 96, delay: 22, r: 24},
  ];

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', top: '50%', transform: 'translateY(120px)', display: 'flex', flexDirection: 'column-reverse', alignItems: 'center'}}>
        {tiers.map((t, i) => {
          const s = spring({frame: frame - t.delay, fps, config: {damping: 18, stiffness: 95, mass: 0.85}});
          return (
            <div
              key={i}
              style={{
                width: t.w,
                height: t.h,
                marginBottom: i === 0 ? 0 : 4,
                borderRadius: t.r,
                border: `1.5px solid rgba(255,226,170,${0.55 + i * 0.12})`,
                background: `linear-gradient(180deg, rgba(246,200,107,${0.26 + i * 0.07}) 0%, rgba(246,200,107,${0.08 + i * 0.02}) 100%)`,
                boxShadow: `inset 0 2px 0 rgba(255,246,222,0.4), 0 12px 50px rgba(0,0,0,0.4), 0 0 46px rgba(246,200,107,0.14)`,
                transform: `translateY(${interpolate(s, [0, 1], [90, 0])}px)`,
                opacity: interpolate(s, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'}),
              }}
            />
          );
        })}

        <div
          style={{
            position: 'relative',
            width: 40,
            height: 0,
            transform: `translateY(${spring({frame: frame - 46, fps, config: {damping: 14, stiffness: 90}})}px)`,
          }}
        >
          <div style={{opacity: interpolate(frame, [46, 58], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
            <Candle frame={frame} />
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          top: '50%',
          transform: 'translateY(120px)',
          width: 760,
          height: 380,
          background: 'radial-gradient(ellipse at 50% 40%, rgba(246,200,107,0.16), rgba(246,200,107,0) 70%)',
          opacity: interpolate(frame, [60, 100], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      />
    </AbsoluteFill>
  );
};

/* ---------- 幕 4：文案 ---------- */

const SceneFour: React.FC = () => {
  const frame = useCurrentFrame();
  const chars = ['祝', ' ', 't', 'z', 'k', ' ', '生', '日', '快', '乐'];
  const lineW = interpolate(frame, [96, 138], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'baseline'}}>
        {chars.map((c, i) => {
          const st = frame - i * 3;
          const p = interpolate(st, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOut});
          return (
            <span
              key={i}
              style={{
                fontFamily: SANS,
                fontWeight: 700,
                fontSize: 116,
                color: CREAM,
                opacity: p,
                transform: `translateY(${(1 - p) * 46}px)`,
                filter: `blur(${(1 - p) * 6}px)`,
                display: 'inline-block',
                whiteSpace: 'pre',
                textShadow: '0 8px 40px rgba(246,200,107,0.18)',
              }}
            >
              {c === ' ' ? '\u00A0' : c}
            </span>
          );
        })}
      </div>

      <div style={{marginTop: 54, width: 640 * lineW, height: 1, background: `linear-gradient(90deg, rgba(246,200,107,0), ${GOLD}, rgba(246,200,107,0))`}} />

      <div
        style={{
          marginTop: 42,
          fontFamily: SANS,
          fontSize: 58,
          letterSpacing: 10,
          color: 'rgba(255,243,224,0.62)',
          opacity: interpolate(frame, [110, 146], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        11.07 · 又长一岁
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 幕 5：合影 ---------- */

const OrbitDot: React.FC<{x: number; y: number; from: [number, number]; delay: number; pink?: boolean}> = ({
  x,
  y,
  from,
  delay,
  pink,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - delay, fps, config: {damping: 13, stiffness: 70, mass: 0.9}});
  const color = pink ? PINK : GOLD;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${(1 - s) * from[0]}px, ${(1 - s) * from[1]}px) scale(${interpolate(s, [0, 1], [0.6, 1])})`,
        opacity: interpolate(s, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
      }}
    >
      <div style={{width: 104, height: 104, borderRadius: '50%', border: `1.5px solid ${color}AA`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 26px ${color}33`}}>
        <div style={{width: 20, height: 20, borderRadius: '50%', background: color, boxShadow: `0 0 46px ${color}`}} />
      </div>
    </div>
  );
};

const SceneFive: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 16, stiffness: 62, mass: 1}});
  const sheen = interpolate(frame, [104, 146], [-0.35, 1.35], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fadeOut = interpolate(frame, [150, 180], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <OrbitDot x={128} y={650} from={[-320, -120]} delay={28} />
      <OrbitDot x={868} y={650} from={[320, -120]} delay={38} pink />
      <OrbitDot x={128} y={1240} from={[-320, 120]} delay={48} pink />
      <OrbitDot x={868} y={1240} from={[320, 120]} delay={58} />

      <div
        style={{
          position: 'relative',
          transform: `scale(${interpolate(s, [0, 1], [0.88, 1])})`,
          opacity: interpolate(s, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
          overflow: 'hidden',
          borderRadius: 36,
          padding: '8px 26px',
        }}
      >
        <div
          style={{
            fontFamily: SERIF,
            fontWeight: 700,
            fontSize: 250,
            letterSpacing: 10,
            lineHeight: 1.1,
            ...goldText,
            filter: 'drop-shadow(0 20px 70px rgba(246,200,107,0.25))',
          }}
        >
          TZK
        </div>

        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            width: 220,
            left: `${sheen * 100}%`,
            background: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.55) 50%, rgba(255,255,255,0) 100%)',
            mixBlendMode: 'screen',
            transform: 'skewX(-12deg)',
          }}
        />
      </div>

      <div
        style={{
          marginTop: 54,
          fontFamily: SANS,
          fontSize: 58,
          letterSpacing: 16,
          color: 'rgba(255,243,224,0.72)',
          opacity: interpolate(frame, [46, 84], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        HAPPY BIRTHDAY
      </div>

      <AbsoluteFill style={{background: BG, opacity: fadeOut}} />
    </AbsoluteFill>
  );
};

/* ---------- 转场暗切 ---------- */

const Dip: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const a = interpolate(frame, [0, 4], [1, 0], {extrapolateRight: 'clamp'});
  const b = interpolate(frame, [durationInFrames - 4, durationInFrames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: BG, opacity: Math.max(a, b)}} />;
};

const Cue: React.FC<{from: number; duration: number; children: React.ReactNode}> = ({from, duration, children}) => (
  <Sequence from={from} durationInFrames={duration} name={`cue-${from}`}>
    <AbsoluteFill>
      {children}
      <Dip />
    </AbsoluteFill>
  </Sequence>
);

/* ---------- 主片 ---------- */

export const Birthday: React.FC = () => {
  return (
    <AbsoluteFill style={{background: BG}}>
      <Audio src={staticFile('bgm.wav')} />
      <Backdrop />
      <Cue from={0} duration={120}>
        <SceneOne />
      </Cue>
      <Cue from={120} duration={180}>
        <SceneTwo />
      </Cue>
      <Cue from={300} duration={180}>
        <SceneThree />
      </Cue>
      <Cue from={480} duration={180}>
        <SceneFour />
      </Cue>
      <Cue from={660} duration={180}>
        <SceneFive />
      </Cue>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.55) 100%)`,
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
