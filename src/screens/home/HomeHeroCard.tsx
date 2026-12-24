import React from 'react';
import { Image, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { Defs, LinearGradient, Rect, Stop, Svg } from 'react-native-svg';
import {
  AppText,
  Badge,
  Card,
  Chip,
  GigiMascot,
  Icon,
  SearchBar,
} from '@/components';
import {
  borderWidth,
  colors,
  radius,
  spacing,
  type SeasonalTheme,
} from '@/theme';

export interface HomeHeroCardProps {
  theme: SeasonalTheme;
  isSeasonal: boolean;
  motherRecipientId?: number;
  onOpenGigi: (params: { recipientId?: number; initialPrompt: string }) => void;
  onOpenCatalog: (openFilter?: boolean) => void;
}

export function HomeHeroCard({
  theme,
  isSeasonal,
  motherRecipientId,
  onOpenGigi,
  onOpenCatalog,
}: HomeHeroCardProps) {
  const heroSurfaceStyle: ViewStyle | undefined = isSeasonal
    ? { backgroundColor: theme.heroBg, borderColor: theme.heroBorder }
    : undefined;
  const scrimGradId = `hero-scrim-${theme.id}`;

  if (isSeasonal && theme.banner) {
    return (
      <Card
        padding={0}
        style={[styles.seasonalHeroCard, heroSurfaceStyle]}
      >
        <Image
          source={theme.banner}
          resizeMode="cover"
          style={styles.seasonalHeroBg}
        />
        <View pointerEvents="none" style={styles.seasonalScrim}>
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id={scrimGradId} x1="0" y1="0" x2="1" y2="0">
                <Stop
                  offset="0"
                  stopColor={theme.scrimColor}
                  stopOpacity="0.72"
                />
                <Stop
                  offset="0.52"
                  stopColor={theme.scrimColor}
                  stopOpacity="0.36"
                />
                <Stop
                  offset="1"
                  stopColor={theme.scrimColor}
                  stopOpacity="0"
                />
              </LinearGradient>
            </Defs>
            <Rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill={`url(#${scrimGradId})`}
            />
          </Svg>
        </View>
        <View style={[styles.heroBody, styles.seasonalHeroPad]}>
          <View style={styles.seasonalBadge}>
            <AppText variant="micro" color="textOnPrimary" numberOfLines={1}>
              {theme.badgeText}
            </AppText>
          </View>
          <AppText
            variant="titleCard"
            color="textOnPrimary"
            numberOfLines={1}
          >
            {theme.headline}
          </AppText>
          <View style={styles.promptRow}>
            {theme.chips.map(ch => (
              <Pressable
                key={ch.label}
                accessibilityRole="button"
                onPress={() => onOpenGigi({ initialPrompt: ch.prompt })}
                style={styles.seasonalChip}
              >
                <AppText variant="micro" color={theme.accent}>
                  {ch.label}
                </AppText>
              </Pressable>
            ))}
          </View>
          <SearchBar
            value=""
            onChangeText={() => {}}
            placeholder={theme.searchPlaceholder}
            onPressBox={() => onOpenCatalog(false)}
            onFilterPress={() => onOpenCatalog(true)}
            style={styles.seasonalSearchBar}
          />
        </View>
      </Card>
    );
  }

  return (
    <Card padding={0} style={styles.heroCard}>
      <View pointerEvents="none" style={styles.seasonalScrim}>
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient
              id="defaultHeroGrad"
              x1="0"
              y1="0"
              x2="0.85"
              y2="1"
            >
              <Stop offset="0" stopColor="#FFEAE4" />
              <Stop offset="0.5" stopColor="#FFF7F5" />
              <Stop offset="1" stopColor={colors.surface} />
            </LinearGradient>
          </Defs>
          <Rect
            x="0"
            y="0"
            width="100%"
            height="100%"
            fill="url(#defaultHeroGrad)"
          />
        </Svg>
      </View>
      <View pointerEvents="none" style={styles.heroMascot}>
        <GigiMascot variant="default" size={110} />
      </View>
      <View style={[styles.heroBody, styles.defaultHeroPad]}>
        <Badge label="✦ Trợ lý quà tặng GiGi" tone="brand" />
        <AppText
          variant="titleCard"
          color="textPrimary"
          numberOfLines={1}
          style={styles.heroTitle}
        >
          Hôm nay chọn quà tặng ai?
        </AppText>
        <View style={styles.promptRow}>
          <Chip
            variant="criteria"
            label="Sinh nhật"
            leftIcon={<Icon name="gift" size={12} color="iconBrand" />}
            style={styles.promptChip}
            onPress={() =>
              onOpenGigi({ initialPrompt: 'Gợi ý quà sinh nhật tinh tế' })
            }
          />
          <Chip
            variant="criteria"
            label="Tặng Mẹ"
            leftIcon={<Icon name="heart" size={12} color="iconBrand" />}
            style={styles.promptChip}
            onPress={() =>
              onOpenGigi({
                recipientId: motherRecipientId,
                initialPrompt: 'Gợi ý quà tặng Mẹ ý nghĩa',
              })
            }
          />
          <Chip
            variant="criteria"
            label="Biếu Sếp"
            leftIcon={<Icon name="sparkles" size={12} color="iconBrand" />}
            style={styles.promptChip}
            onPress={() =>
              onOpenGigi({ initialPrompt: 'Gợi ý quà biếu Sếp lịch sự' })
            }
          />
        </View>
        <SearchBar
          value=""
          onChangeText={() => {}}
          placeholder="Tìm quà trong Kho quà..."
          onPressBox={() => onOpenCatalog(false)}
          onFilterPress={() => onOpenCatalog(true)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.surface,
    borderColor: colors.borderBrandSoft,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  defaultHeroPad: {
    padding: spacing[12],
  },
  seasonalHeroCard: {
    borderRadius: radius.card,
    overflow: 'hidden',
    position: 'relative',
  },
  seasonalHeroBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  seasonalHeroPad: {
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[12],
  },
  seasonalScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  seasonalBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[2],
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: borderWidth.hairline,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  seasonalChip: {
    height: 24,
    paddingHorizontal: spacing[10],
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seasonalSearchBar: {
    height: 40,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  heroMascot: {
    position: 'absolute',
    right: 4,
    top: -2,
    width: 110,
    height: 110,
  },
  heroBody: {
    gap: spacing[8],
  },
  heroTitle: {
    maxWidth: '72%',
  },
  promptRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  promptChip: {
    height: 30,
    paddingHorizontal: spacing[8],
    gap: spacing[4],
  },
});
