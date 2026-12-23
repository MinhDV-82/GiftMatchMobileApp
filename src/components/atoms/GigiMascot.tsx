import React, { useEffect, useId, useRef } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  Path,
  Rect,
} from 'react-native-svg';

export type GigiVariant =
  | 'mark'
  | 'default'
  | 'happy'
  | 'thinking'
  | 'reminder'
  | 'empty';

export interface GigiMascotProps {
  variant?: GigiVariant;
  size?: number;
  animated?: boolean;
  style?: StyleProp<ViewStyle>;
}

function BoxBody({ clipId }: { clipId: string }) {
  return (
    <>
      <Rect x={40} y={88} width={120} height={92} rx={26} fill="#EF6B5B" />
      <G clipPath={`url(#${clipId})`}>
        <Rect
          x={40}
          y={160}
          width={120}
          height={30}
          fill="#D95D4C"
          opacity={0.35}
        />
        <Rect x={40} y={150} width={120} height={13} fill="#F2B544" />
        <Rect
          x={40}
          y={163}
          width={120}
          height={3}
          fill="#23272D"
          opacity={0.25}
        />
      </G>
      <Rect
        x={40}
        y={88}
        width={120}
        height={92}
        rx={26}
        fill="none"
        stroke="#23272D"
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </>
  );
}

function Feet() {
  return (
    <>
      <Rect
        x={70}
        y={174}
        width={20}
        height={14}
        rx={7}
        fill="#D95D4C"
        stroke="#23272D"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Rect
        x={110}
        y={174}
        width={20}
        height={14}
        rx={7}
        fill="#D95D4C"
        stroke="#23272D"
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </>
  );
}

function LidAndBow({ tilt = 0 }: { tilt?: number }) {
  return (
    <G>
      <Rect x={32} y={72} width={136} height={30} rx={14} fill="#F7B9B2" />
      <Rect x={88} y={72} width={24} height={30} fill="#F2B544" />
      <Rect
        x={32}
        y={72}
        width={136}
        height={30}
        rx={14}
        fill="none"
        stroke="#23272D"
        strokeWidth={4}
        strokeLinejoin="round"
      />
      <Rect
        x={44}
        y={78}
        width={30}
        height={5}
        rx={2.5}
        fill="#FFFFFF"
        opacity={0.4}
      />
      <G y={-4} rotation={tilt} origin="100, 70">
        <Path
          d="M100 70 C 84 40 50 40 56 60 C 60 74 86 76 100 70Z"
          fill="#F2B544"
          stroke="#23272D"
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <Path
          d="M100 70 C 116 40 150 40 144 60 C 140 74 114 76 100 70Z"
          fill="#F2B544"
          stroke="#23272D"
          strokeWidth={4}
          strokeLinejoin="round"
        />
        <Path
          d="M70 58 C 76 52 86 56 92 64"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity={0.7}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <Circle
          cx={100}
          cy={68}
          r={10}
          fill="#F2B544"
          stroke="#23272D"
          strokeWidth={4}
        />
      </G>
    </G>
  );
}

function MarkSvg({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect
        x={5}
        y={23}
        width={54}
        height={37}
        rx={12}
        fill="#EF6B5B"
        stroke="#23272D"
        strokeWidth={3.5}
      />
      <Rect x={28.5} y={24.8} width={7} height={33.4} fill="#F2B544" />
      <Path
        d="M32 22 C 26 8 10 8 12 18 C 13 24 26 25 32 22Z"
        fill="#F2B544"
        stroke="#23272D"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path
        d="M32 22 C 38 8 54 8 52 18 C 51 24 38 25 32 22Z"
        fill="#F2B544"
        stroke="#23272D"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Path
        d="M32 51 C 21 44 22 35 27.5 35 C 30.3 35 32 37 32 38.5 C 32 37 33.7 35 36.5 35 C 42 35 43 44 32 51Z"
        fill="#FFFFFF"
        stroke="#23272D"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function pivotTransform(
  px: number,
  py: number,
  rot: Animated.AnimatedInterpolation<string>,
) {
  return [
    { translateX: px },
    { translateY: py },
    { rotate: rot },
    { translateX: -px },
    { translateY: -py },
  ];
}

export function GigiMascot({
  variant = 'default',
  size = 64,
  animated,
  style,
}: GigiMascotProps) {
  const clipId = useId();
  const isAnim = animated ?? variant !== 'mark';

  const bob = useRef(new Animated.Value(0)).current;
  const wave = useRef(new Animated.Value(0)).current;
  const waveGlow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isAnim || variant === 'mark') {
      bob.setValue(0);
      wave.setValue(0);
      waveGlow.setValue(0);
      return;
    }

    let stopped = false;
    const loops: Animated.CompositeAnimation[] = [];

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then(reduce => {
        if (stopped || reduce) {
          return;
        }

        const ease = Easing.inOut(Easing.sin);
        const bobDur =
          variant === 'happy' ? 560 : variant === 'empty' ? 1400 : 1200;

        const bobLoop = Animated.loop(
          Animated.sequence([
            Animated.timing(bob, {
              toValue: 1,
              duration: bobDur,
              easing: ease,
              useNativeDriver: true,
            }),
            Animated.timing(bob, {
              toValue: 0,
              duration: bobDur,
              easing: ease,
              useNativeDriver: true,
            }),
          ]),
        );

        const swingStep = (toValue: number, duration: number) =>
          Animated.timing(wave, {
            toValue,
            duration,
            easing: ease,
            useNativeDriver: true,
          });

        const waveLoop =
          variant === 'reminder'
            ? Animated.loop(
                Animated.sequence([
                  swingStep(-1, 160),
                  swingStep(1, 180),
                  swingStep(-0.8, 160),
                  swingStep(0.8, 180),
                  swingStep(0, 160),
                  Animated.delay(550),
                ]),
              )
            : Animated.loop(
                Animated.sequence([
                  Animated.parallel([
                    Animated.timing(waveGlow, {
                      toValue: 1,
                      duration: 220,
                      useNativeDriver: true,
                    }),
                    Animated.sequence([
                      swingStep(-1, 220),
                      swingStep(0.75, 240),
                      swingStep(-0.9, 230),
                      swingStep(0.55, 230),
                      swingStep(0, 220),
                    ]),
                  ]),
                  Animated.timing(waveGlow, {
                    toValue: 0,
                    duration: 240,
                    useNativeDriver: true,
                  }),
                  Animated.delay(700),
                ]),
              );

        loops.push(bobLoop, waveLoop);
        bobLoop.start();
        waveLoop.start();
      });

    return () => {
      stopped = true;
      for (const l of loops) {
        l.stop();
      }
    };
  }, [bob, isAnim, variant, wave, waveGlow]);

  const boxStyle: ViewStyle = { width: size, height: size };

  if (variant === 'mark') {
    return (
      <View style={[boxStyle, style]}>
        <MarkSvg size={size} />
      </View>
    );
  }

  const vbW = variant === 'default' || variant === 'reminder' ? 210 : 204;
  const vbH = variant === 'default' || variant === 'reminder' ? 205 : 204;
  const vb = `0 0 ${vbW} ${vbH}`;

  const bodyY = bob.interpolate({
    inputRange: [0, 1],
    outputRange: [
      0,
      variant === 'happy'
        ? -(size * 0.045)
        : variant === 'empty'
        ? -(size * 0.015)
        : -(size * 0.028),
    ],
  });
  const bodyRot = bob.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', variant === 'happy' ? '-2deg' : '-1deg'],
  });
  const shadowScale = bob.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.9],
  });
  const waveArmRot = wave.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-22deg', '0deg', '20deg'],
  });
  const bellRot = wave.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-20deg', '0deg', '20deg'],
  });
  const cheerLeftRot = bob.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-15deg'],
  });
  const cheerRightRot = bob.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '15deg'],
  });
  const sparkOpacity = bob.interpolate({
    inputRange: [0, 1],
    outputRange: [0.45, 1],
  });
  const bubbleY = bob.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -(size * 0.035)],
  });

  const wavePx = (156 / vbW - 0.5) * size;
  const wavePy = (120 / vbH - 0.5) * size;
  const bellPx = (168 / vbW - 0.5) * size;
  const bellPy = (78 / vbH - 0.5) * size;
  const cheerLPx = (38 / vbW - 0.5) * size;
  const cheerLPy = (118 / vbH - 0.5) * size;
  const cheerRPx = (162 / vbW - 0.5) * size;
  const cheerRPy = (118 / vbH - 0.5) * size;

  return (
    <View style={[boxStyle, styles.wrap, style]}>
      <Animated.View
        style={[
          styles.layer,
          { transform: [{ scaleX: shadowScale }] },
        ]}
      >
        <Svg width={size} height={size} viewBox={vb}>
          <Ellipse
            cx={100}
            cy={190}
            rx={50}
            ry={6}
            fill="#23272D"
            opacity={0.12}
          />
        </Svg>
      </Animated.View>

      {variant === 'default' ? (
        <>
          <Animated.View
            style={[
              styles.layer,
              { transform: [{ translateY: bodyY }, { rotate: bodyRot }] },
            ]}
          >
            <Animated.View
              style={[
                styles.layer,
                {
                  transform: pivotTransform(wavePx, wavePy, waveArmRot),
                },
              ]}
            >
              <Svg width={size} height={size} viewBox={vb}>
                <G rotation={-140} origin="166, 108">
                  <Rect
                    x={157}
                    y={92}
                    width={18}
                    height={32}
                    rx={9}
                    fill="#EF6B5B"
                    stroke="#23272D"
                    strokeWidth={4}
                  />
                </G>
              </Svg>
            </Animated.View>

            {isAnim ? (
              <Animated.View style={[styles.layer, { opacity: waveGlow }]}>
                <Svg width={size} height={size} viewBox={vb}>
                  <Path
                    d="M185 83 Q193 90 190 100"
                    fill="none"
                    stroke="#F2B544"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                  <Path
                    d="M193 77 Q203 87 199 101"
                    fill="none"
                    stroke="#EF6B5B"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    opacity={0.75}
                  />
                </Svg>
              </Animated.View>
            ) : null}

            <Svg width={size} height={size} viewBox={vb}>
              <Defs>
                <ClipPath id={clipId}>
                  <Rect x={40} y={88} width={120} height={92} rx={26} />
                </ClipPath>
              </Defs>
              <Feet />
              <G rotation={25} origin="38, 132">
                <Rect
                  x={29}
                  y={116}
                  width={18}
                  height={32}
                  rx={9}
                  fill="#EF6B5B"
                  stroke="#23272D"
                  strokeWidth={4}
                />
              </G>
              <BoxBody clipId={clipId} />
              <LidAndBow />
              <Ellipse cx={76} cy={122} rx={7} ry={9} fill="#23272D" />
              <Circle cx={78.5} cy={118.5} r={2.6} fill="#FFFFFF" />
              <Ellipse cx={124} cy={122} rx={7} ry={9} fill="#23272D" />
              <Circle cx={126.5} cy={118.5} r={2.6} fill="#FFFFFF" />
              <Ellipse
                cx={62}
                cy={138}
                rx={9}
                ry={5.5}
                fill="#FDE8E1"
                opacity={0.85}
              />
              <Ellipse
                cx={138}
                cy={138}
                rx={9}
                ry={5.5}
                fill="#FDE8E1"
                opacity={0.85}
              />
              <Path
                d="M91 134 Q100 143 109 134"
                fill="none"
                stroke="#23272D"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>

          <Animated.View style={[styles.layer, { opacity: sparkOpacity }]}>
            <Svg width={size} height={size} viewBox={vb}>
              <Path
                d="M172 62 Q172 70 180 70 Q172 70 172 78 Q172 70 164 70 Q172 70 172 62Z"
                fill="#F2B544"
              />
              <Path
                d="M26 86 Q26 92 32 92 Q26 92 26 98 Q26 92 20 92 Q26 92 26 86Z"
                fill="#EF6B5B"
              />
            </Svg>
          </Animated.View>
        </>
      ) : null}

      {variant === 'happy' ? (
        <>
          <Animated.View
            style={[
              styles.layer,
              { transform: [{ translateY: bodyY }, { rotate: bodyRot }] },
            ]}
          >
            <Animated.View
              style={[
                styles.layer,
                { transform: pivotTransform(cheerLPx, cheerLPy, cheerLeftRot) },
              ]}
            >
              <Svg width={size} height={size} viewBox={vb}>
                <G rotation={-150} origin="30, 104">
                  <Rect
                    x={21}
                    y={88}
                    width={18}
                    height={32}
                    rx={9}
                    fill="#EF6B5B"
                    stroke="#23272D"
                    strokeWidth={4}
                  />
                </G>
              </Svg>
            </Animated.View>

            <Animated.View
              style={[
                styles.layer,
                {
                  transform: pivotTransform(cheerRPx, cheerRPy, cheerRightRot),
                },
              ]}
            >
              <Svg width={size} height={size} viewBox={vb}>
                <G rotation={150} origin="170, 104">
                  <Rect
                    x={161}
                    y={88}
                    width={18}
                    height={32}
                    rx={9}
                    fill="#EF6B5B"
                    stroke="#23272D"
                    strokeWidth={4}
                  />
                </G>
              </Svg>
            </Animated.View>

            <Svg width={size} height={size} viewBox={vb}>
              <Defs>
                <ClipPath id={clipId}>
                  <Rect x={40} y={88} width={120} height={92} rx={26} />
                </ClipPath>
              </Defs>
              <Feet />
              <BoxBody clipId={clipId} />
              <LidAndBow tilt={-6} />
              <Path
                d="M68 124 Q76 114 84 124"
                fill="none"
                stroke="#23272D"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <Path
                d="M116 124 Q124 114 132 124"
                fill="none"
                stroke="#23272D"
                strokeWidth={4}
                strokeLinecap="round"
              />
              <Ellipse
                cx={62}
                cy={138}
                rx={9}
                ry={5.5}
                fill="#FDE8E1"
                opacity={0.85}
              />
              <Ellipse
                cx={138}
                cy={138}
                rx={9}
                ry={5.5}
                fill="#FDE8E1"
                opacity={0.85}
              />
              <Path d="M88 132 Q100 150 112 132Z" fill="#23272D" />
              <Path d="M93 139 Q100 146 107 139" fill="#EF6B5B" />
            </Svg>
          </Animated.View>

          <Animated.View style={[styles.layer, { opacity: sparkOpacity }]}>
            <Svg width={size} height={size} viewBox={vb}>
              <Path
                d="M24 51 Q24 60 33 60 Q24 60 24 69 Q24 60 15 60 Q24 60 24 51Z"
                fill="#F2B544"
              />
              <Path
                d="M178 49 Q178 58 187 58 Q178 58 178 67 Q178 58 169 58 Q178 58 178 49Z"
                fill="#F2B544"
              />
              <Path
                d="M160 24 Q160 30 166 30 Q160 30 160 36 Q160 30 154 30 Q160 30 160 24Z"
                fill="#EF6B5B"
              />
              <Path
                d="M44 24 Q44 30 50 30 Q44 30 44 36 Q44 30 38 30 Q44 30 44 24Z"
                fill="#F2B544"
              />
            </Svg>
          </Animated.View>
        </>
      ) : null}

      {variant === 'thinking' ? (
        <>
          <Animated.View
            style={[
              styles.layer,
              { transform: [{ translateY: bodyY }, { rotate: bodyRot }] },
            ]}
          >
            <Svg width={size} height={size} viewBox={vb}>
              <Defs>
                <ClipPath id={clipId}>
                  <Rect x={40} y={88} width={120} height={92} rx={26} />
                </ClipPath>
              </Defs>
              <Feet />
              <G rotation={25} origin="38, 132">
                <Rect
                  x={29}
                  y={116}
                  width={18}
                  height={32}
                  rx={9}
                  fill="#EF6B5B"
                  stroke="#23272D"
                  strokeWidth={4}
                />
              </G>
              <G rotation={-35} origin="142, 146">
                <Rect
                  x={133}
                  y={130}
                  width={18}
                  height={32}
                  rx={9}
                  fill="#EF6B5B"
                  stroke="#23272D"
                  strokeWidth={4}
                />
              </G>
              <BoxBody clipId={clipId} />
              <LidAndBow />
              <Ellipse cx={76} cy={122} rx={7} ry={9} fill="#23272D" />
              <Circle cx={79} cy={117} r={2.6} fill="#FFFFFF" />
              <Ellipse cx={124} cy={122} rx={7} ry={9} fill="#23272D" />
              <Circle cx={127} cy={117} r={2.6} fill="#FFFFFF" />
              <Path
                d="M68 106 Q76 102 84 106"
                fill="none"
                stroke="#23272D"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Path
                d="M116 104 Q124 100 132 106"
                fill="none"
                stroke="#23272D"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Ellipse
                cx={62}
                cy={138}
                rx={9}
                ry={5.5}
                fill="#FDE8E1"
                opacity={0.85}
              />
              <Ellipse
                cx={138}
                cy={138}
                rx={9}
                ry={5.5}
                fill="#FDE8E1"
                opacity={0.85}
              />
              <Path
                d="M93 138 Q101 134 108 138"
                fill="none"
                stroke="#23272D"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>

          <Animated.View
            style={[styles.layer, { transform: [{ translateY: bubbleY }] }]}
          >
            <Svg width={size} height={size} viewBox={vb}>
              <Circle
                cx={160}
                cy={34}
                r={18}
                fill="#FFFFFF"
                stroke="#23272D"
                strokeWidth={3}
              />
              <Path
                d="M154 29 C154 24 166 24 166 30 C166 33 160 34 160 38"
                fill="none"
                stroke="#EF6B5B"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              <Circle cx={160} cy={44} r={2.2} fill="#EF6B5B" />
              <Circle
                cx={146}
                cy={60}
                r={4}
                fill="#FFFFFF"
                stroke="#23272D"
                strokeWidth={2.5}
              />
            </Svg>
          </Animated.View>
        </>
      ) : null}

      {variant === 'reminder' ? (
        <Animated.View
          style={[styles.layer, { transform: [{ translateY: bodyY }] }]}
        >
          <Svg width={size} height={size} viewBox={vb}>
            <Defs>
              <ClipPath id={clipId}>
                <Rect x={40} y={88} width={120} height={92} rx={26} />
              </ClipPath>
            </Defs>
            <Feet />
            <G rotation={25} origin="38, 132">
              <Rect
                x={29}
                y={116}
                width={18}
                height={32}
                rx={9}
                fill="#EF6B5B"
                stroke="#23272D"
                strokeWidth={4}
              />
            </G>
            <G rotation={-120} origin="160, 118">
              <Rect
                x={151}
                y={102}
                width={18}
                height={32}
                rx={9}
                fill="#EF6B5B"
                stroke="#23272D"
                strokeWidth={4}
              />
            </G>
            <BoxBody clipId={clipId} />
            <LidAndBow />
            <Ellipse cx={76} cy={122} rx={7} ry={9} fill="#23272D" />
            <Circle cx={78.5} cy={118.5} r={2.6} fill="#FFFFFF" />
            <Ellipse cx={124} cy={122} rx={7} ry={9} fill="#23272D" />
            <Circle cx={126.5} cy={118.5} r={2.6} fill="#FFFFFF" />
            <Ellipse
              cx={62}
              cy={138}
              rx={9}
              ry={5.5}
              fill="#FDE8E1"
              opacity={0.85}
            />
            <Ellipse
              cx={138}
              cy={138}
              rx={9}
              ry={5.5}
              fill="#FDE8E1"
              opacity={0.85}
            />
            <Ellipse cx={100} cy={138} rx={6} ry={7} fill="#23272D" />
          </Svg>

          <Animated.View
            style={[
              styles.layer,
              { transform: pivotTransform(bellPx, bellPy, bellRot) },
            ]}
          >
            <Svg width={size} height={size} viewBox={vb}>
              <G x={168} y={96} rotation={18}>
                <Path
                  d="M-16 10 Q-16 -16 0 -18 Q16 -16 16 10 L20 16 L-20 16Z"
                  fill="#F2B544"
                  stroke="#23272D"
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
                <Circle cy={20} r={5} fill="#23272D" />
                <Circle cy={-20} r={3.5} fill="#23272D" />
              </G>
            </Svg>
          </Animated.View>

          <Animated.View style={[styles.layer, { opacity: sparkOpacity }]}>
            <Svg width={size} height={size} viewBox={vb}>
              <Path
                d="M190 70 q6 8 0 16"
                fill="none"
                stroke="#EF6B5B"
                strokeWidth={3}
                strokeLinecap="round"
              />
              <Path
                d="M146 66 q-6 8 0 16"
                fill="none"
                stroke="#EF6B5B"
                strokeWidth={3}
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>
        </Animated.View>
      ) : null}

      {variant === 'empty' ? (
        <Animated.View
          style={[styles.layer, { transform: [{ translateY: bodyY }] }]}
        >
          <Svg width={size} height={size} viewBox={vb}>
            <Defs>
              <ClipPath id={clipId}>
                <Rect x={40} y={88} width={120} height={92} rx={26} />
              </ClipPath>
            </Defs>
            <Feet />
            <G rotation={15} origin="40, 140">
              <Rect
                x={31}
                y={124}
                width={18}
                height={32}
                rx={9}
                fill="#EF6B5B"
                stroke="#23272D"
                strokeWidth={4}
              />
            </G>
            <G rotation={-15} origin="160, 140">
              <Rect
                x={151}
                y={124}
                width={18}
                height={32}
                rx={9}
                fill="#EF6B5B"
                stroke="#23272D"
                strokeWidth={4}
              />
            </G>
            <BoxBody clipId={clipId} />
            <LidAndBow tilt={12} />
            <Ellipse cx={76} cy={124} rx={6.5} ry={8} fill="#23272D" />
            <Circle cx={78} cy={121} r={2.4} fill="#FFFFFF" />
            <Ellipse cx={124} cy={124} rx={6.5} ry={8} fill="#23272D" />
            <Circle cx={126} cy={121} r={2.4} fill="#FFFFFF" />
            <Path
              d="M66 114 L83 108"
              stroke="#23272D"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <Path
              d="M134 114 L117 108"
              stroke="#23272D"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <Ellipse
              cx={62}
              cy={138}
              rx={9}
              ry={5.5}
              fill="#FDE8E1"
              opacity={0.85}
            />
            <Ellipse
              cx={138}
              cy={138}
              rx={9}
              ry={5.5}
              fill="#FDE8E1"
              opacity={0.85}
            />
            <Path
              d="M92 140 Q100 133 108 140"
              fill="none"
              stroke="#23272D"
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            <Path d="M136 130 Q132 138 136 142 Q140 138 136 130Z" fill="#FDF3D8" />
          </Svg>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
  },
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
