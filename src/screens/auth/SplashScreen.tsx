import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Image, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { appImages } from '@/assets/images';
import { AppText, ScreenContainer } from '@/components';
import { useAuth } from '@/context';
import {
  baseStyles,
  borderWidth,
  colors,
  icon2dSize,
  radius,
  shadows,
  spacing,
} from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const greeting = 'Chọn quà đúng ý cùng GiGi';
const typingMs = 50;

function Greeting() {
  const [count, setCount] = useState(1);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const next = 1 + Math.floor((Date.now() - start) / typingMs);
      setCount(next);
      if (next >= greeting.length) {
        clearInterval(timer);
      }
    }, typingMs);

    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => true)
      .then(reduce => {
        if (reduce) {
          clearInterval(timer);
          setCount(greeting.length);
        }
      });

    return () => clearInterval(timer);
  }, []);

  return (
    <AppText
      variant="titleNav"
      color="textOnPrimary"
      align="center"
      accessibilityLabel={greeting}
    >
      {greeting.slice(0, count)}
      <AppText variant="titleNav" color="transparent">
        {greeting.slice(count)}
      </AppText>
    </AppText>
  );
}

export function SplashScreen({ navigation }: Props) {
  const { loading, user, hasSeenOnboarding } = useAuth();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 1400);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready || loading) {
      return;
    }

    if (user || hasSeenOnboarding) {
      navigation.replace('MainTabs');
    } else {
      navigation.replace('Onboarding');
    }
  }, [ready, loading, user, hasSeenOnboarding, navigation]);

  return (
    <ScreenContainer withBottomTabClearance={false} style={styles.screen}>
      <View style={styles.body}>
        <View style={styles.bubble}>
          <Greeting />
          <View style={styles.tip} />
        </View>

        <View style={styles.logo}>
          <Image source={appImages.avatarGigi} style={styles.icon} />
        </View>

        <AppText variant="displayHero">GiftMatch</AppText>

        <AppText color="textSecondary" style={styles.tagline}>
          Gợi ý quà tặng tinh tế
        </AppText>
      </View>

      <AppText variant="caption" color="textSecondary" align="center">
        GiftMatch v1.0
      </AppText>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.primarySoft,
  },
  body: {
    flex: 1,
    ...baseStyles.center,
    paddingHorizontal: spacing.screenMargin,
    paddingBottom: spacing[24],
  },
  bubble: {
    ...shadows.splashBubble,
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    paddingHorizontal: spacing[20],
    paddingVertical: spacing[12],
    marginBottom: spacing[20] + spacing[8],
  },
  tip: {
    position: 'absolute',
    bottom: -spacing[6],
    width: spacing[12],
    height: spacing[12],
    backgroundColor: colors.primary,
    borderRadius: spacing[2],
    transform: [{ rotate: '45deg' }],
  },
  logo: {
    ...baseStyles.center,
    ...shadows.subtle,
    backgroundColor: colors.surface,
    width: icon2dSize.hero,
    height: icon2dSize.hero,
    borderRadius: spacing[32],
    borderColor: colors.borderSubtle,
    borderWidth: borderWidth.hairline,
    marginBottom: spacing[24],
  },
  icon: {
    width: icon2dSize.hero,
    height: icon2dSize.hero,
    borderRadius: radius.pill,
  },
  tagline: {
    marginTop: spacing[6],
  },
});
