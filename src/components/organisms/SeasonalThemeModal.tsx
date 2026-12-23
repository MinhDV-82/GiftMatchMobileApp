import React from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { AppText, Divider, Icon, ToggleSwitch } from '@/components/atoms';
import {
  SEASONAL_THEMES,
  borderWidth,
  colors,
  radius,
  shadows,
  spacing,
  type SeasonalTheme,
  type SeasonalThemeId,
  type SeasonalThemePref,
} from '@/theme';

export interface SeasonalThemeModalProps {
  visible: boolean;
  pref: SeasonalThemePref;
  activeId: SeasonalThemeId;
  autoTheme: SeasonalTheme;
  fxOn: boolean;
  onSelect: (next: SeasonalThemePref) => void;
  onToggleFx: (next: boolean) => void;
  onClose: () => void;
}

export function SeasonalThemeModal({
  visible,
  pref,
  activeId,
  autoTheme,
  fxOn,
  onSelect,
  onToggleFx,
  onClose,
}: SeasonalThemeModalProps) {
  const isAuto = pref === 'auto';
  const activeTheme =
    SEASONAL_THEMES.find(item => item.id === activeId) ?? SEASONAL_THEMES[0];

  const autoChipStyle: ViewStyle = isAuto
    ? {
        backgroundColor: activeTheme.accentSoft,
        borderColor: activeTheme.accentBorder,
      }
    : {
        backgroundColor: colors.surface,
        borderColor: colors.borderSubtle,
      };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.scrimTap} onPress={onClose} />

        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <AppText variant="titleCard" color="textPrimary">
                Chọn giao diện theo mùa
              </AppText>
              <AppText variant="micro" color="textSecondary">
                Áp dụng cho Trang chủ & điểm nhấn lễ hội
              </AppText>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Đóng chọn giao diện"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <Icon name="close" size={16} color="iconSecondary" />
            </Pressable>
          </View>

          <View style={styles.autoStrip}>
            <AppText
              variant="micro"
              color="textSecondary"
              numberOfLines={1}
              style={styles.flex1}
            >
              ✦ Tự động theo lễ gần nhất ({autoTheme.autoLabel})
            </AppText>
            <Pressable
              accessibilityRole="button"
              onPress={() => onSelect('auto')}
              style={[styles.autoChip, autoChipStyle]}
            >
              <AppText
                variant="micro"
                color={isAuto ? activeTheme.accent : 'textSecondary'}
              >
                {isAuto ? 'Đang bật' : 'Dùng tự động'}
              </AppText>
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.grid}
          >
            {SEASONAL_THEMES.map(item => {
              const selected = activeId === item.id;
              const borderStyle: ViewStyle | undefined = selected
                ? { borderColor: item.accent, borderWidth: borderWidth.focus }
                : undefined;
              const chkStyle: ViewStyle = { backgroundColor: item.accent };

              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => onSelect(item.id)}
                  style={({ pressed }) => [
                    styles.card,
                    borderStyle,
                    pressed ? styles.cardPressed : undefined,
                  ]}
                >
                  <View style={styles.previewBox}>
                    {item.banner ? (
                      <Image
                        source={item.banner}
                        resizeMode="cover"
                        style={styles.previewImg}
                      />
                    ) : (
                      <View style={styles.defaultPreview}>
                        <View style={styles.brandPill}>
                          <AppText variant="micro" color="textBrand">
                            ✦ GiftMatch
                          </AppText>
                        </View>
                      </View>
                    )}

                    {selected ? (
                      <View style={[styles.checkCircle, chkStyle]}>
                        <Icon name="check" size={11} color="iconOnBrand" />
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.cardInfo}>
                    <AppText
                      variant="caption"
                      color={selected ? item.accent : 'textPrimary'}
                      numberOfLines={1}
                    >
                      {item.name}
                    </AppText>
                    <AppText
                      variant="micro"
                      color="textSecondary"
                      numberOfLines={2}
                      style={styles.cardDesc}
                    >
                      {item.desc}
                    </AppText>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          <Divider />

          <View style={styles.footer}>
            <View style={styles.toggleRow}>
              <ToggleSwitch value={fxOn} onChange={onToggleFx} />
              <AppText
                variant="bodyCompactMedium"
                color="textPrimary"
                style={styles.flex1}
              >
                Hiệu ứng tuyết / hoa / sao rơi
              </AppText>
            </View>
            <AppText variant="micro" color="textMuted">
              Lựa chọn được lưu ngay trên thiết bị này.
            </AppText>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.modalScrim,
    justifyContent: 'center',
    paddingHorizontal: spacing[14],
  },
  scrimTap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  flex1: {
    flex: 1,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.modal,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    padding: spacing[16],
    gap: spacing[12],
    maxHeight: '86%',
    ...shadows.modal,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[10],
  },
  headerCopy: {
    flex: 1,
    gap: spacing[2],
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  autoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[8],
  },
  autoChip: {
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[4],
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing[10],
  },
  card: {
    width: '48.2%',
    borderRadius: radius.md,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  cardPressed: {
    opacity: 0.88,
  },
  previewBox: {
    height: 76,
    width: '100%',
    backgroundColor: colors.primarySoft,
    position: 'relative',
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  defaultPreview: {
    flex: 1,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandPill: {
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[4],
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
  checkCircle: {
    position: 'absolute',
    top: spacing[6],
    right: spacing[6],
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    borderWidth: borderWidth.active,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[8],
    gap: spacing[2],
  },
  cardDesc: {
    lineHeight: 14,
  },
  footer: {
    gap: spacing[6],
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
});
