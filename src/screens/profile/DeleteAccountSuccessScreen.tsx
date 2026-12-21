import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button, Card, Icon, TopAppBar } from '@/components';
import { useAuth } from '@/context';
import { borderWidth, colors, radius, sizing, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'DeleteAccountSuccess'>;

export function DeleteAccountSuccessScreen({ navigation }: Props) {
  const { enterGuest } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleGoGuest = async () => {
    if (loading) {
      return;
    }
    setLoading(true);
    try {
      await enterGuest();
    } finally {
      setLoading(false);
    }
    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs', params: { tab: 'Home' } }],
    });
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <View style={styles.headerWrap}>
        <TopAppBar title="Hoàn tất xóa tài khoản" compact centerTitle />
      </View>

      <ScrollView
        style={styles.flex1}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroWrap}>
          <View style={styles.checkCircle}>
            <Icon name="check" size="lg" color="textSuccess" />
          </View>
          <AppText variant="h1Screen" color="textPrimary" align="center">
            Tài khoản đã được xóa vĩnh viễn
          </AppText>
          <AppText variant="bodyCompact" color="textSecondary" align="center">
            Toàn bộ thông tin cá nhân, hồ sơ người thân, Wishlist, lịch nhắc và
            phiên đăng nhập của bạn trên GiftMatch đã được xóa khỏi hệ thống.
          </AppText>
        </View>

        <Card muted elevated={false} style={styles.infoCard}>
          <AppText variant="titleCard" color="textPrimary">
            Thông tin hỗ trợ & Xóa dữ liệu trực tuyến
          </AppText>
          <AppText variant="bodyCompact" color="textSecondary">
            Trang yêu cầu xóa tài khoản web: https://giftmatch.vn/delete-account
          </AppText>
          <AppText variant="bodyCompact" color="textSecondary">
            Hỗ trợ quyền riêng tư: support@giftmatch.vn
          </AppText>
        </Card>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          label="Về Trang chủ (Chế độ Khách)"
          variant="primary"
          fullWidth
          loading={loading}
          onPress={handleGoGuest}
        />
        <Button
          label="Đăng nhập tài khoản khác"
          variant="ghost"
          size="sm"
          fullWidth
          disabled={loading}
          onPress={() =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  headerWrap: {
    paddingHorizontal: spacing.screenMargin,
  },
  body: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.screenMargin,
    paddingVertical: spacing[24],
    gap: spacing[24],
  },
  heroWrap: {
    alignItems: 'center',
    gap: spacing[12],
    paddingHorizontal: spacing[8],
  },
  checkCircle: {
    width: sizing.navGigiOrbSize,
    height: sizing.navGigiOrbSize,
    borderRadius: radius.pill,
    backgroundColor: colors.successSoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSuccess,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[4],
  },
  infoCard: {
    gap: spacing[8],
  },
  footer: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    paddingBottom: spacing[16],
    gap: spacing[8],
  },
});
