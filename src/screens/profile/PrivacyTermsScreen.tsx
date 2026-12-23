import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  Badge,
  Card,
  Divider,
  ListRow,
  SegmentedTabs,
  TextLink,
  TopAppBar,
} from '@/components';
import { useAuth } from '@/context';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'PrivacyTerms'>;
type LegalTab = 'privacy' | 'terms';

interface SectionItem {
  id: string;
  title: string;
  body: string;
}

const TAB_ITEMS = [
  { key: 'privacy', label: 'Chính sách bảo mật' },
  { key: 'terms', label: 'Điều khoản (EULA)' },
] as const;

const PRIVACY_SECTIONS: readonly SectionItem[] = [
  {
    id: 'p1',
    title: '1. Dữ liệu thu thập & Mục đích',
    body: 'GiftMatch thu thập thông tin tài khoản (họ tên, email), hồ sơ người thân do bạn tự nhập, Wishlist và lịch nhắc sự kiện. Dữ liệu chỉ dùng để gợi ý quà tặng và nhắc sự kiện; tuyệt đối không bán dữ liệu cá nhân cho bên thứ ba.',
  },
  {
    id: 'p2',
    title: '2. Xử lý dữ liệu AI (Apple 5.1.2(i))',
    body: 'Khi bạn đồng ý dùng GiGi AI, hệ thống chỉ gửi tiêu chí chọn quà (quan hệ, dịp tặng, sở thích, ngân sách) qua máy chủ GiftMatch đến dịch vụ Google Gemini AI. Tuyệt đối KHÔNG gửi mật khẩu, email, số điện thoại hay danh bạ.',
  },
  {
    id: 'p3',
    title: '3. Quyền truy cập tối thiểu',
    body: 'Ứng dụng chỉ xin quyền Thông báo khi bạn chủ động bật nhắc sự kiện. GiftMatch không truy cập Vị trí, Danh bạ, Camera, Micro hay Lịch hệ thống.',
  },
  {
    id: 'p4',
    title: '4. Quyền của bạn & Xóa tài khoản',
    body: 'Bạn có thể xem, sửa hoặc xóa vĩnh viễn tài khoản và toàn bộ dữ liệu ngay trong ứng dụng (Hồ sơ › Xóa tài khoản) hoặc tại https://giftmatch.vn/delete-account.',
  },
];

const TERMS_SECTIONS: readonly SectionItem[] = [
  {
    id: 't1',
    title: '1. Không dung thứ nội dung vi phạm',
    body: 'Nghiêm cấm nội dung phản cảm, thù ghét, quấy rối, lừa đảo, spam hoặc xâm phạm bản quyền trên Wishlist công khai và mọi nội dung người dùng tạo.',
  },
  {
    id: 't2',
    title: '2. Báo cáo & Xử lý trong 24 giờ',
    body: 'Mọi báo cáo vi phạm (từ khách hoặc thành viên) đều được đội ngũ kiểm duyệt xem xét và gỡ bỏ nội dung hoặc tài khoản vi phạm trong vòng 24 giờ.',
  },
  {
    id: 't3',
    title: '3. Quyền chặn người dùng',
    body: 'Bạn có thể chặn bất kỳ tài khoản nào để ẩn toàn bộ Wishlist công khai và nội dung liên quan ngay lập tức, và quản lý danh sách đã chặn trong ứng dụng.',
  },
  {
    id: 't4',
    title: '4. Lưu ý gợi ý AI & Liên kết mua hàng',
    body: 'Gợi ý từ GiGi AI mang tính tham khảo; giá bán và giao dịch thực tế do sàn thương mại điện tử hoặc nhà bán hàng bên thứ ba cung cấp.',
  },
];

const PRIVACY_URL = 'https://giftmatch.vn/privacy';

export function PrivacyTermsScreen({ navigation, route }: Props) {
  const { user } = useAuth();
  const routeTab = route.params?.tab;
  const [activeTab, setActiveTab] = useState<LegalTab>(
    routeTab === 'terms' ? 'terms' : 'privacy',
  );

  useEffect(() => {
    if (routeTab === 'privacy' || routeTab === 'terms') {
      setActiveTab(routeTab);
    }
  }, [routeTab]);

  const list = activeTab === 'privacy' ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  const handleOpenWeb = () => {
    Linking.openURL(PRIVACY_URL).catch(() => {});
  };

  return (
    <SafeAreaView edges={['top', 'bottom']} style={styles.safe}>
      <View style={styles.headerWrap}>
        <TopAppBar
          title="Chính sách & Điều khoản"
          compact
          centerTitle
          onBack={() => navigation.goBack()}
          rightSlot={<Badge label="v1.0" tone="brand" />}
        />
        <SegmentedTabs
          items={TAB_ITEMS}
          activeKey={activeTab}
          onChange={key => setActiveTab(key === 'terms' ? 'terms' : 'privacy')}
        />
      </View>

      <ScrollView
        style={styles.flex1}
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        {list.map(item => (
          <Card
            key={item.id}
            elevated={false}
            padding={spacing[12]}
            style={styles.sectionCard}
          >
            <AppText variant="titleCard" color="textPrimary">
              {item.title}
            </AppText>
            <AppText variant="bodyCompact" color="textSecondary">
              {item.body}
            </AppText>
          </Card>
        ))}

        {user ? (
          <Card elevated={false} padding={0} style={styles.quickCard}>
            <ListRow
              title="Quản lý người dùng đã chặn"
              leftIcon="ban"
              showChevron
              flush
              onPress={() => navigation.navigate('BlockedUsers')}
            />
            <Divider />
            <ListRow
              title="Xóa tài khoản vĩnh viễn"
              variant="danger"
              leftIcon="trash"
              showChevron
              flush
              onPress={() => navigation.navigate('DeleteAccount')}
            />
          </Card>
        ) : null}

        <View style={styles.footerNote}>
          <AppText variant="caption" color="textMuted" tabularNums>
            Cập nhật lần cuối: 20/12/2026 · Bản công khai: {PRIVACY_URL}
          </AppText>
          <TextLink
            label="Mở bản công khai tại giftmatch.vn/privacy"
            onPress={handleOpenWeb}
          />
        </View>
      </ScrollView>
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
    paddingBottom: spacing[12],
    gap: spacing[10],
  },
  scrollBody: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[4],
    paddingBottom: spacing[40],
    gap: spacing[10],
  },
  sectionCard: {
    gap: spacing[6],
  },
  quickCard: {
    overflow: 'hidden',
  },
  footerNote: {
    paddingTop: spacing[4],
    gap: spacing[6],
  },
});
