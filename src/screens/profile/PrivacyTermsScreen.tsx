import React, { useEffect, useState } from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  Badge,
  Card,
  SegmentedTabs,
  TextLink,
  TopAppBar,
} from '@/components';
import { WEB_BASE_URL } from '@/config';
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
  { key: 'terms', label: 'Điều khoản sử dụng' },
] as const;

const BASE_WEB = (WEB_BASE_URL || 'https://giftmatch.io.vn').replace(/\/+$/, '');
const DISPLAY_HOST = BASE_WEB.replace(/^https?:\/\//i, '');
const PRIVACY_URL = `${BASE_WEB}/privacy`;

const PRIVACY_SECTIONS: readonly SectionItem[] = [
  {
    id: 'p1',
    title: '1. Dữ liệu thu thập & Mục đích',
    body: 'GiftMatch lưu thông tin tài khoản bạn cung cấp khi đăng ký bằng Email hoặc Google (họ tên, email, ảnh đại diện và thông tin hồ sơ tự chọn), hồ sơ người thân, Wishlist, lịch sử trò chuyện GiGi AI và lịch nhắc sự kiện. Dữ liệu chỉ dùng để gợi ý quà tặng và nhắc lịch, tuyệt đối không bán cho bên thứ ba.',
  },
  {
    id: 'p2',
    title: '2. Xử lý dữ liệu với Trợ lý GiGi AI',
    body: 'Khi bạn đồng ý sử dụng GiGi AI, hệ thống chỉ gửi tiêu chí chọn quà (quan hệ, dịp tặng, sở thích, ngân sách và nội dung bạn nhắn) qua máy chủ GiftMatch để tạo gợi ý phù hợp. Tuyệt đối không gửi mật khẩu, email, số điện thoại hay danh bạ cá nhân.',
  },
  {
    id: 'p3',
    title: '3. Thông báo & Quyền truy cập tối thiểu',
    body: 'Ứng dụng chỉ xin quyền Thông báo thiết bị khi bạn chủ động bật nhắc lịch Âm/Dương và hỗ trợ gửi email nhắc trước 7, 3, 1 ngày. Bạn có thể bật hoặc tắt riêng từng kênh tại mục Lịch nhắc. GiftMatch không truy cập Vị trí, Danh bạ, Camera, Micro hay Lịch hệ thống.',
  },
  {
    id: 'p4',
    title: '4. Quyền quản lý dữ liệu cá nhân',
    body: `Bạn có thể xem, chỉnh sửa hồ sơ cá nhân, người thân và bật/tắt chia sẻ Wishlist bất cứ lúc nào trong ứng dụng. Mọi thắc mắc về quyền riêng tư vui lòng xem thêm tại ${PRIVACY_URL}.`,
  },
];

const TERMS_SECTIONS: readonly SectionItem[] = [
  {
    id: 't1',
    title: '1. Tài khoản & Trách nhiệm sử dụng',
    body: 'GiftMatch sử dụng tài khoản đăng nhập để đồng bộ hồ sơ người thân, Wishlist và lịch nhắc sự kiện của bạn. Vui lòng bảo mật mật khẩu và sử dụng ứng dụng đúng mục đích hợp pháp.',
  },
  {
    id: 't2',
    title: '2. Nội dung chia sẻ & Báo cáo vi phạm',
    body: 'Nghiêm cấm nội dung phản cảm, thù ghét, lừa đảo, spam hoặc xâm phạm bản quyền trên Wishlist công khai. Mọi báo cáo vi phạm từ thành viên đều được đội ngũ GiftMatch xem xét và xử lý trong vòng 24 giờ.',
  },
  {
    id: 't3',
    title: '3. Gợi ý quà AI & Liên kết gian hàng đối tác',
    body: 'Gợi ý từ GiGi AI mang tính tham khảo. GiftMatch không trực tiếp bán hàng hay thu tiền; giá bán, giao nhận và bảo hành khi mở liên kết đối tác (Shopee, Lazada, Tiki, TikTok Shop hoặc website hãng) tuân theo đơn vị bán hàng tương ứng.',
  },
];

export function PrivacyTermsScreen({ navigation, route }: Props) {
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

        <View style={styles.footerNote}>
          <AppText variant="caption" color="textMuted" tabularNums>
            Cập nhật lần cuối: 24/12/2026 · Bản công khai: {PRIVACY_URL}
          </AppText>
          <TextLink
            label={`Mở bản công khai tại ${DISPLAY_HOST}/privacy`}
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
  footerNote: {
    paddingTop: spacing[4],
    gap: spacing[6],
  },
});
