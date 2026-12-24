import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import type { ParticleKind } from '@/theme';

export interface SeasonalOverlayProps {
  kind: ParticleKind;
  enabled: boolean;
}

const SLOTS = [
  { left: '7%', size: 10, dur: 5400, delay: 0 },
  { left: '19%', size: 8, dur: 6400, delay: 900 },
  { left: '33%', size: 11, dur: 5800, delay: 1700 },
  { left: '49%', size: 9, dur: 6900, delay: 400 },
  { left: '64%', size: 10, dur: 5600, delay: 1300 },
  { left: '78%', size: 8, dur: 6200, delay: 2100 },
  { left: '89%', size: 11, dur: 6000, delay: 700 },
] as const;

const PARTICLE_SVGS: Record<Exclude<ParticleKind, 'none'>, string> = {
  snow:
    '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="8" cy="8" r="4.5" fill="#FFFFFF" fill-opacity="0.88"/><circle cx="8" cy="8" r="2.2" fill="#E2E8F0" fill-opacity="0.7"/></svg>',
  petal:
    '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="8" cy="8" rx="6" ry="3.2" transform="rotate(-24 8 8)" fill="#FBBF24" fill-opacity="0.85"/></svg>',
  star:
    '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><polygon points="8,1 9.8,5.8 15,6.2 11,9.5 12.2,14.5 8,11.8 3.8,14.5 5,9.5 1,6.2 6.2,5.8" fill="#FACC15" fill-opacity="0.85"/></svg>',
  leaf:
    '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="8" cy="8" rx="6" ry="2.8" transform="rotate(-28 8 8)" fill="#F59E0B" fill-opacity="0.8"/></svg>',
  rose:
    '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="8" cy="8" rx="5.5" ry="3.4" transform="rotate(20 8 8)" fill="#F472B6" fill-opacity="0.82"/></svg>',
};

function FallingDot({
  xml,
  left,
  size,
  dur,
  delay,
}: {
  xml: string;
  left: `${number}%`;
  size: number;
  dur: number;
  delay: number;
}) {
  const prog = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    prog.setValue(0);
    const anim = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(prog, {
          toValue: 1,
          duration: dur,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => {
      anim.stop();
    };
  }, [delay, dur, prog]);

  const translateY = prog.interpolate({
    inputRange: [0, 1],
    outputRange: [-16, 360],
  });
  const opacity = prog.interpolate({
    inputRange: [0, 0.12, 0.78, 1],
    outputRange: [0, 0.85, 0.6, 0],
  });
  const posStyle: ViewStyle = { left };
  const animStyle = { opacity, transform: [{ translateY }] };

  return (
    <Animated.View style={[styles.dot, posStyle, animStyle]}>
      <SvgXml xml={xml} width={size} height={size} />
    </Animated.View>
  );
}

export function SeasonalOverlay({ kind, enabled }: SeasonalOverlayProps) {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then(val => {
        if (alive) {
          setReduceMotion(val);
        }
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  if (!enabled || kind === 'none' || reduceMotion) {
    return null;
  }

  const xml = PARTICLE_SVGS[kind];

  return (
    <View pointerEvents="none" style={styles.layer}>
      {SLOTS.map((slot, idx) => (
        <FallingDot
          key={`${kind}-${idx}`}
          xml={xml}
          left={slot.left}
          size={slot.size}
          dur={slot.dur}
          delay={slot.delay}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 380,
    overflow: 'hidden',
  },
  dot: {
    position: 'absolute',
    top: 0,
  },
});
