import React, { useState } from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  useAnimatedValue,
  useWindowDimensions,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { appImages } from '@/assets/images';
import { AppText, Button, PaginationDots, ScreenContainer } from '@/components';
import { useAuth, useUi } from '@/context';
import { baseStyles, colors, componentTokens, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const slides = [
  {
    image: appImages.onbSlide1,
    title: 'Chọn quà đúng ý trong vài giây',
    desc: 'Nhắn tin hoặc nói trực tiếp, GiGi gợi ý ngay món quà hợp sở thích và ngân sách.',
  },
  {
    image: appImages.onbSlide2,
    title: 'Nhớ ngày quan trọng Âm & Dương',
    desc: 'Lưu sinh nhật, kỷ niệm của người thân để được nhắc sớm trước ngày lễ.',
  },
  {
    image: appImages.onbSlide3,
    title: 'Kèm lời chúc hay, mua nơi uy tín',
    desc: 'Gợi ý lời chúc theo từng dịp và mở thẳng gian hàng chính hãng.',
  },
];

export function OnboardingScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const pageSize = { width };
  const scrollX = useAnimatedValue(0);
  const activeIndex = scrollX.interpolate({
    inputRange: [0, width * (slides.length - 1)],
    outputRange: [0, slides.length - 1],
    extrapolate: 'clamp',
  });

  const { user, enterGuest, completeOnboarding } = useAuth();
  const { openGigi, showToast } = useUi();

  const [busy, setBusy] = useState(false);

  const handleNext = async (target: 'gigi' | 'login') => {
    if (busy) {
      return;
    }

    setBusy(true);

    try {
      if (target === 'gigi' && !user) {
        await enterGuest();
      }

      await completeOnboarding();

      if (target === 'gigi') {
        openGigi();
      } else {
        navigation.navigate('Login');
      }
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
          data={slides}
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
              <Image
                source={item.image}
                style={styles.image}
                resizeMode="contain"
              />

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
        <PaginationDots total={slides.length} activeIndex={activeIndex} />
      </View>

      <View style={styles.footer}>
        <Button
          label="Nhờ GiGi gợi ý quà ngay"
          size="lg"
          fullWidth
          disabled={busy}
          onPress={() => handleNext('gigi')}
        />

        <Button
          label="Tôi đã có tài khoản"
          variant="secondary"
          size="lg"
          style={styles.login}
          fullWidth
          disabled={busy}
          onPress={() => handleNext('login')}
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
  image: {
    width: '100%',
    maxWidth: ui.imageWidth,
    height: ui.imageHeight,
    flexShrink: 1,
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
    gap: spacing[10],
  },
  login: {
    height: spacing[48],
  },
});
