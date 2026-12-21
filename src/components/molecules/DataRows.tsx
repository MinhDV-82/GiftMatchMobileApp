import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { UIconName } from '@/assets/icons/iconSvgs';
import {
  borderWidth,
  colors,
  ColorToken,
  defaultHitSlop,
  radius,
  spacing,
} from '@/theme';
import { AppText, Icon, Icon2D } from '@/components/atoms';

export type ListRowVariant =
  | 'settingsNav'
  | 'coinCredit'
  | 'coinDebit'
  | 'danger';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  valueText?: string;
  variant?: ListRowVariant;
  leftIcon?: UIconName;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  showChevron?: boolean;
  flush?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ListRow({
  title,
  subtitle,
  valueText,
  variant = 'settingsNav',
  leftIcon,
  leftSlot,
  rightSlot,
  showChevron,
  flush = false,
  onPress,
  style,
}: ListRowProps) {
  const isDanger = variant === 'danger';
  const showArrow =
    showChevron !== undefined
      ? showChevron
      : variant === 'settingsNav' || isDanger;

  const valClr: ColorToken =
    variant === 'coinCredit'
      ? 'textSuccess'
      : variant === 'coinDebit' || isDanger
      ? 'textError'
      : 'textSecondary';

  const body = (
    <View style={[styles.rowBox, flush ? styles.rowFlush : undefined, style]}>
      {leftSlot ? (
        leftSlot
      ) : leftIcon ? (
        <View
          style={[
            styles.rowIconWrap,
            isDanger ? styles.rowIconDanger : styles.rowIconNormal,
          ]}
        >
          <Icon
            name={leftIcon}
            size="sm"
            color={isDanger ? 'textError' : 'iconPrimary'}
          />
        </View>
      ) : null}

      <View style={styles.rowText}>
        <AppText
          variant="bodySemibold"
          color={isDanger ? 'textError' : 'textPrimary'}
          numberOfLines={1}
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {valueText ? (
        <AppText variant="bodySemibold" color={valClr} tabularNums>
          {valueText}
        </AppText>
      ) : null}
      {rightSlot}
      {showArrow ? (
        <Icon
          name="chevronRight"
          size="sm"
          color={isDanger ? 'textError' : 'iconSecondary'}
        />
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [pressed ? styles.pressed : undefined]}
      >
        {body}
      </Pressable>
    );
  }

  return body;
}

export type ChatBubbleRole = 'gigi' | 'user';

export interface ChatBubbleProps {
  role: ChatBubbleRole;
  text: string;
  timestamp?: string;
  onReport?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ChatBubble({
  role,
  text,
  timestamp,
  onReport,
  style,
}: ChatBubbleProps) {
  const isAi = role === 'gigi';

  return (
    <View
      style={[
        styles.bubbleWrap,
        isAi ? styles.bubbleLeft : styles.bubbleRight,
        style,
      ]}
    >
      <View style={[styles.bubbleBox, isAi ? styles.bubbleAi : styles.bubbleUser]}>
        <AppText
          variant="body"
          color={isAi ? 'textPrimary' : 'textOnPrimary'}
        >
          {text}
        </AppText>
      </View>

      <View style={styles.bubbleMeta}>
        {timestamp ? (
          <AppText variant="micro" color="textMuted">
            {timestamp}
          </AppText>
        ) : null}
        {isAi && onReport ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Báo cáo nội dung AI"
            hitSlop={defaultHitSlop}
            onPress={onReport}
            style={styles.reportBtn}
          >
            <Icon name="flag" size={12} color="textMuted" />
            <AppText variant="micro" color="textMuted">
              Báo cáo
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export interface StatRingProps {
  percent: number;
  label: string;
  sublabel?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

export function StatRing({
  percent,
  label,
  sublabel,
  size = 48,
  style,
}: StatRingProps) {
  const pct = Math.max(0, Math.min(100, percent));
  const stroke = 5;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <View style={[styles.statCard, style]}>
      <View style={styles.ringWrap}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={colors.borderSubtle}
            strokeWidth={stroke}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={colors.primary}
            strokeWidth={stroke}
            strokeDasharray={`${circ} ${circ}`}
            strokeDashoffset={offset}
            strokeLinecap="round"
            fill="none"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>
        <View style={styles.ringCenter}>
          <AppText variant="micro" color="textPrimary" tabularNums>
            {Math.round(pct)}%
          </AppText>
        </View>
      </View>

      <View style={styles.rowText}>
        <AppText variant="bodySemibold" color="textPrimary" numberOfLines={1}>
          {label}
        </AppText>
        {sublabel ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {sublabel}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

export interface CoinStreakCardProps {
  coins: number;
  streakDays: number;
  checkedIn?: boolean;
  subtitle?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function CoinStreakCard({
  coins,
  streakDays,
  checkedIn = false,
  subtitle,
  onPress,
  style,
}: CoinStreakCardProps) {
  const subText = subtitle ?? `+${coins} Xu · ${streakDays} ngày`;
  const inner = (
    <View style={[styles.streakCard, style]}>
      <View style={styles.rowText}>
        <AppText variant="bodySemibold" color="textPrimary" numberOfLines={1}>
          {checkedIn ? 'Đã điểm danh' : 'Điểm danh'}
        </AppText>
        <AppText
          variant="caption"
          color="textBrand"
          tabularNums
          numberOfLines={1}
        >
          {subText}
        </AppText>
      </View>
      <Icon2D name="diemDanh" size={30} />
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [pressed ? styles.pressed : undefined]}
      >
        {inner}
      </Pressable>
    );
  }

  return inner;
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
  },
  rowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[14],
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  rowFlush: {
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
  },
  rowIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconNormal: {
    backgroundColor: colors.surfaceSubtle,
  },
  rowIconDanger: {
    backgroundColor: colors.errorSoft,
  },
  rowText: {
    flex: 1,
    gap: spacing[2],
  },
  bubbleWrap: {
    maxWidth: '84%',
    gap: spacing[4],
  },
  bubbleLeft: {
    alignSelf: 'flex-start',
  },
  bubbleRight: {
    alignSelf: 'flex-end',
  },
  bubbleBox: {
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[10],
    borderRadius: radius.card,
  },
  bubbleAi: {
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    borderTopLeftRadius: radius.xs,
  },
  bubbleUser: {
    backgroundColor: colors.primary,
    borderTopRightRadius: radius.xs,
  },
  bubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
    paddingHorizontal: spacing[4],
  },
  reportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    padding: spacing[12],
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  ringWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCenter: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingVertical: spacing[10],
    paddingHorizontal: spacing[10],
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
});
