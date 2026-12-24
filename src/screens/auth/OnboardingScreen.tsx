import React, { useState } from 'react';
import {
  Animated,
  StyleSheet,
  useAnimatedValue,
  useWindowDimensions,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SvgXml } from 'react-native-svg';
import {
  AppText,
  Button,
  GigiMascot,
  PaginationDots,
  ScreenContainer,
  type GigiVariant,
} from '@/components';
import { useAuth, useUi } from '@/context';
import { baseStyles, colors, componentTokens, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

interface SlideItem {
  variant: GigiVariant;
  decorSvg: string;
  shiftRight?: boolean;
  title: string;
  desc: string;
}

const SLIDES: readonly SlideItem[] = [
  {
    variant: 'default',
    decorSvg:
      '<svg width="342" height="280" viewBox="0 0 342 280" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="171" cy="236" rx="116" ry="20" fill="#FFF0EB"/><rect x="34" y="42" width="136" height="44" rx="16" fill="#FFFFFF" stroke="#F2D8D2" stroke-width="2"/><rect x="48" y="56" width="84" height="6" rx="3" fill="#EF6B5B" opacity="0.7"/><rect x="48" y="68" width="56" height="5" rx="2.5" fill="#D6CEBF"/><rect x="218" y="54" width="90" height="36" rx="14" fill="#FFF5F3" stroke="#EF6B5B" stroke-width="1.8"/><circle cx="240" cy="72" r="10" fill="#EF6B5B"/><path d="M240 67v7M237 72a3 3 0 0 0 6 0M240 76v2" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round"/><rect x="256" y="69" width="38" height="6" rx="3" fill="#EF6B5B" opacity="0.65"/><circle cx="62" cy="148" r="18" fill="#FEF3C7" stroke="#F2B544" stroke-width="2"/><path d="M62 140l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5z" fill="#F2B544"/><circle cx="288" cy="166" r="14" fill="#FFF5F3" stroke="#F2D8D2" stroke-width="2"/><path d="M288 172c-5-3.5-4.5-8-1.8-8 1.3 0 1.8 1 1.8 1.8 0-.8.5-1.8 1.8-1.8 2.7 0 3.2 4.5-1.8 8z" fill="#EF6B5B"/></svg>',
    title: 'Chọn quà đúng ý trong vài giây',
    desc: 'Nhắn tin hoặc nói trực tiếp, GiGi gợi ý ngay món quà hợp sở thích và ngân sách.',
  },
  {
    variant: 'reminder',
    shiftRight: true,
    decorSvg:
      '<svg width="342" height="280" viewBox="0 0 342 280" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="171" cy="236" rx="118" ry="20" fill="#FFF0EB"/><rect x="40" y="34" width="124" height="106" rx="18" fill="#FFFFFF" stroke="#23272D" stroke-width="2.5"/><path d="M40 52 C40 42 48 34 58 34 H146 C156 34 164 42 164 52 V64 H40 V52Z" fill="#EF6B5B"/><rect x="64" y="24" width="8" height="20" rx="4" fill="#F2B544" stroke="#23272D" stroke-width="2"/><rect x="132" y="24" width="8" height="20" rx="4" fill="#F2B544" stroke="#23272D" stroke-width="2"/><circle cx="68" cy="84" r="7" fill="#F5EFE6"/><circle cx="92" cy="84" r="7" fill="#F5EFE6"/><circle cx="116" cy="84" r="7" fill="#FEF3C7" stroke="#F2B544" stroke-width="1.6"/><circle cx="140" cy="84" r="7" fill="#F5EFE6"/><circle cx="68" cy="112" r="7" fill="#F5EFE6"/><circle cx="92" cy="112" r="8" fill="#EF6B5B"/><circle cx="116" cy="112" r="7" fill="#F5EFE6"/><circle cx="140" cy="112" r="7" fill="#F5EFE6"/><path d="M276 48 A16 16 0 1 0 296 68 A12 12 0 1 1 276 48Z" fill="#F2B544" stroke="#23272D" stroke-width="2.2"/></svg>',
    title: 'Nhớ ngày quan trọng Âm & Dương',
    desc: 'Lưu sinh nhật, kỷ niệm của người nhận để được nhắc sớm trước ngày lễ.',
  },
  {
    variant: 'happy',
    decorSvg:
      '<svg width="342" height="280" viewBox="0 0 342 280" fill="none" xmlns="http://www.w3.org/2000/svg"><ellipse cx="171" cy="236" rx="122" ry="20" fill="#FFF0EB"/><g transform="rotate(-10 74 96)"><rect x="34" y="64" width="84" height="58" rx="12" fill="#FFFDF8" stroke="#23272D" stroke-width="2.5"/><path d="M36 72 L76 98 L116 72" stroke="#23272D" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="M76 101c-6-4-5.5-9-2.2-9 1.6 0 2.2 1.2 2.2 2 0-.8.6-2 2.2-2 3.3 0 3.8 5-2.2 9z" fill="#EF6B5B"/></g><rect x="242" y="122" width="66" height="76" rx="14" fill="#F7B9B2" stroke="#23272D" stroke-width="2.5"/><path d="M258 122 C258 102 292 102 292 122" stroke="#23272D" stroke-width="2.5" fill="none"/><rect x="270" y="122" width="10" height="76" fill="#F2B544"/><circle cx="275" cy="144" r="6" fill="#F2B544" stroke="#23272D" stroke-width="2"/></svg>',
    title: 'Kèm lời chúc hay, mua nơi uy tín',
    desc: 'Gợi ý lời chúc theo từng dịp và mở thẳng gian hàng chính hãng.',
  },
];

export function OnboardingScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const pageSize = { width };
  const scrollX = useAnimatedValue(0);
  const activeIndex = scrollX.interpolate({
    inputRange: [0, width * (SLIDES.length - 1)],
    outputRange: [0, SLIDES.length - 1],
    extrapolate: 'clamp',
  });

  const { completeOnboarding } = useAuth();
  const { showToast } = useUi();

  const [busy, setBusy] = useState(false);

  const handleStart = async () => {
    if (busy) {
      return;
    }

    setBusy(true);

    try {
      await completeOnboarding();
      navigation.navigate('Register');
    } catch (err) {
      showToast(parseApiErr(err).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer style={styles.screen} withBottomTabClearance={false}>
      <View style={styles.carousel}>
        <Animated.FlatList
          style={styles.list}
          data={SLIDES}
          horizontal
          pagingEnabled
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: true },
          )}
          scrollEventThrottle={16}
          showsHorizontalScrollIndicator={false}
          keyExtractor={item => item.title}
          renderItem={({ item }) => (
            <View style={[styles.slide, pageSize]}>
              <View style={styles.sceneBox}>
                <SvgXml
                  xml={item.decorSvg}
                  width="100%"
                  height="100%"
                  style={styles.decorLayer}
                />
                <View
                  style={[
                    styles.mascotWrap,
                    item.shiftRight ? styles.mascotShift : undefined,
                  ]}
                >
                  <GigiMascot variant={item.variant} size={172} />
                </View>
              </View>

              <View style={styles.text}>
                <AppText variant="h1Screen" align="center" style={styles.title}>
                  {item.title}
                </AppText>

                <AppText align="center" color="textSecondary">
                  {item.desc}
                </AppText>
              </View>
            </View>
          )}
        />
        <PaginationDots total={SLIDES.length} activeIndex={activeIndex} />
      </View>

      <View style={styles.footer}>
        <Button
          label="Bắt đầu tạo tài khoản"
          size="lg"
          fullWidth
          disabled={busy}
          onPress={handleStart}
        />
      </View>
    </ScreenContainer>
  );
}

const ui = componentTokens.onboarding;

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.surface,
  },
  carousel: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: spacing[8],
    paddingBottom: spacing[16],
    gap: spacing[24],
  },
  list: {
    flexGrow: 0,
    flexShrink: 1,
  },
  slide: {
    ...baseStyles.center,
    paddingHorizontal: spacing[24],
    gap: spacing[24],
  },
  sceneBox: {
    width: '100%',
    maxWidth: ui.imageWidth,
    height: ui.imageHeight,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: spacing[24],
    position: 'relative',
  },
  decorLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  mascotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  mascotShift: {
    marginLeft: spacing[48],
  },
  text: {
    maxWidth: ui.textWidth,
    gap: spacing[10],
  },
  title: {
    fontSize: ui.titleSize,
    letterSpacing: ui.tracking,
  },
  footer: {
    paddingHorizontal: spacing[20],
    paddingTop: spacing[8],
    paddingBottom: spacing[12],
  },
});
