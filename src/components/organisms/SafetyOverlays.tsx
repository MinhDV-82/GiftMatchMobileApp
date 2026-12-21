import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  AppText,
  Badge,
  Button,
  Icon,
  Icon2D,
  TextLink,
} from '@/components/atoms';
import {
  Card,
  InlineAlert,
  SelectionTile,
  TextArea,
} from '@/components/molecules';
import { BottomSheet, ConfirmModal } from './Overlays';
import {
  colors,
  icon2dSize,
  radius,
  sizing,
  spacing,
} from '@/theme';
import type { ReportReason } from '@/types';

export interface GiGiConsentModalProps {
  visible: boolean;
  onAgree: () => void;
  onDecline: () => void;
  onOpenPrivacy: () => void;
}

export function GiGiConsentModal({
  visible,
  onAgree,
  onDecline,
  onOpenPrivacy,
}: GiGiConsentModalProps) {
  return (
    <ConfirmModal
      visible={visible}
      title="Trước khi trò chuyện cùng GiGi AI"
      message="Để gợi ý quà tặng đúng dịp và đúng người, GiftMatch gửi tiêu chí chọn quà qua máy chủ tới dịch vụ Google Gemini AI."
      confirmLabel="Đồng ý & Bắt đầu hỏi GiGi"
      cancelLabel="Để sau, tự xem Kho quà"
      stackedActions
      iconSlot={
        <View style={styles.mascotBadge}>
          <Icon2D name="gigiMascot" size="mdPlus" />
        </View>
      }
      onConfirm={onAgree}
      onCancel={onDecline}
    >
      <Card muted elevated={false} padding={spacing[12]} style={styles.bulletBox}>
        <AppText variant="caption" color="textPrimary">
          • Chỉ gửi tiêu chí chọn quà: quan hệ, dịp tặng, sở thích và ngân sách
          dự kiến.
        </AppText>
        <AppText variant="caption" color="textPrimary">
          • Tuyệt đối KHÔNG gửi email, số điện thoại, mật khẩu hay danh bạ cá
          nhân.
        </AppText>
        <AppText variant="caption" color="textPrimary">
          • Bạn có thể từ chối dùng AI mà vẫn xem Kho quà và Lịch nhắc bình
          thường.
        </AppText>
      </Card>

      <View style={styles.linkRow}>
        <TextLink
          label="Đọc chi tiết Chính sách bảo mật dữ liệu AI ›"
          onPress={onOpenPrivacy}
        />
      </View>
    </ConfirmModal>
  );
}

export interface ReportSheetProps {
  visible: boolean;
  targetLabel: string;
  loading?: boolean;
  error?: string | null;
  onSubmit: (reason: ReportReason, description?: string) => void;
  onClose: () => void;
}

interface ReasonOpt {
  key: ReportReason;
  title: string;
  sub: string;
}

const REPORT_REASONS: ReasonOpt[] = [
  {
    key: 'INAPPROPRIATE',
    title: 'Nội dung phản cảm / không phù hợp',
    sub: 'Ngôn từ thô tục, nhạy cảm hoặc vi phạm thuần phong mỹ tục',
  },
  {
    key: 'SPAM_SCAM',
    title: 'Spam, quảng cáo rác hoặc lừa đảo',
    sub: 'Liên kết giả mạo, mạo danh hoặc lôi kéo giao dịch bất thường',
  },
  {
    key: 'AI_MISLEADING',
    title: 'Gợi ý từ AI sai lệch hoặc gây hiểu nhầm',
    sub: 'Thông tin sản phẩm, giá bán hoặc lời khuyên AI không chính xác',
  },
  {
    key: 'HARASSMENT',
    title: 'Quấy rối hoặc vi phạm cộng đồng',
    sub: 'Công kích cá nhân, xâm phạm quyền riêng tư hoặc bản quyền',
  },
];

export function ReportSheet({
  visible,
  targetLabel,
  loading = false,
  error,
  onSubmit,
  onClose,
}: ReportSheetProps) {
  const [reason, setReason] = useState<ReportReason>('INAPPROPRIATE');
  const [desc, setDesc] = useState('');

  useEffect(() => {
    if (visible) {
      setReason('INAPPROPRIATE');
      setDesc('');
    }
  }, [visible]);

  if (!visible) {
    return null;
  }

  const handleSend = () => {
    const clean = desc.trim();
    onSubmit(reason, clean.length > 0 ? clean : undefined);
  };

  return (
    <BottomSheet
      visible={visible}
      title="Báo cáo nội dung vi phạm"
      onClose={onClose}
      style={styles.reportSheet}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.reportScroll}
        >
          <View style={styles.badgeRow}>
            <Badge label={`Đối tượng: ${targetLabel}`} tone="coin" />
          </View>

          <AppText variant="bodyCompact" color="textSecondary">
            Chọn lý do phù hợp nhất để đội ngũ GiftMatch kiểm tra và xử lý:
          </AppText>

          <View style={styles.reasonList}>
            {REPORT_REASONS.map(opt => (
              <SelectionTile
                key={opt.key}
                title={opt.title}
                subtitle={opt.sub}
                selected={reason === opt.key}
                leftIcon={
                  <Icon
                    name="flag"
                    size="sm"
                    color={reason === opt.key ? 'iconBrand' : 'iconSecondary'}
                  />
                }
                onPress={() => setReason(opt.key)}
              />
            ))}
          </View>

          <TextArea
            label="Mô tả thêm (không bắt buộc)"
            placeholder="Nhập chi tiết vấn đề bạn gặp phải..."
            value={desc}
            onChangeText={setDesc}
            maxLength={1000}
          />

          <View style={styles.slaRow}>
            <Icon name="clock" size="xs" color="iconBrand" />
            <AppText
              variant="caption"
              color="textSecondary"
              style={styles.flex1}
            >
              Đội ngũ kiểm duyệt GiftMatch cam kết xem xét và phản hồi trong
              vòng 24 giờ.
            </AppText>
          </View>

          {error ? <InlineAlert tone="error" message={error} /> : null}

          <View style={styles.btnStack}>
            <Button
              label="Gửi báo cáo vi phạm"
              variant="primary"
              size="md"
              fullWidth
              loading={loading}
              onPress={handleSend}
            />
            <Button
              label="Hủy"
              variant="ghost"
              size="sm"
              fullWidth
              disabled={loading}
              onPress={onClose}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

export interface BlockUserModalProps {
  visible: boolean;
  userName: string;
  loading?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function BlockUserModal({
  visible,
  userName,
  loading = false,
  error,
  onConfirm,
  onCancel,
}: BlockUserModalProps) {
  return (
    <ConfirmModal
      visible={visible}
      title="Chặn người dùng này?"
      message={`Tài khoản: ${userName}`}
      confirmLabel="Chặn người dùng ngay"
      cancelLabel="Hủy bỏ"
      destructive
      stackedActions
      loading={loading}
      iconSlot={
        <View style={styles.blockIconBox}>
          <Icon name="ban" size="lg" color="textError" />
        </View>
      }
      onConfirm={onConfirm}
      onCancel={onCancel}
    >
      <Card elevated={false} padding={spacing[12]} style={styles.dangerBox}>
        <AppText variant="caption" color="textPrimary">
          • Ẩn toàn bộ Wishlist công khai và nội dung chia sẻ của người dùng
          này ngay lập tức.
        </AppText>
        <AppText variant="caption" color="textPrimary">
          • Ngăn tài khoản này tương tác hoặc hiển thị lại trong ứng dụng của
          bạn.
        </AppText>
        <AppText variant="caption" color="textPrimary">
          • Bạn có thể bỏ chặn bất cứ lúc nào tại Hồ sơ › Người dùng đã chặn.
        </AppText>
      </Card>

      {error ? <InlineAlert tone="error" message={error} /> : null}
    </ConfirmModal>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  mascotBadge: {
    width: sizing.navGigiOrbSize,
    height: sizing.navGigiOrbSize,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockIconBox: {
    width: icon2dSize.mdPlus,
    height: icon2dSize.mdPlus,
    borderRadius: radius.pill,
    backgroundColor: colors.errorSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletBox: {
    gap: spacing[8],
  },
  dangerBox: {
    gap: spacing[8],
    backgroundColor: colors.errorSoft,
    borderColor: colors.borderError,
  },
  linkRow: {
    alignItems: 'center',
  },
  btnStack: {
    gap: spacing[8],
    marginTop: spacing[4],
  },
  reportSheet: {
    maxHeight: '88%',
  },
  reportScroll: {
    gap: spacing[12],
    paddingBottom: spacing[8],
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  reasonList: {
    gap: spacing[8],
  },
  slaRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[8],
    paddingHorizontal: spacing[4],
  },
});
