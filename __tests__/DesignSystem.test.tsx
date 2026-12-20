import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Accordion,
  AiChatComposer,
  AppText,
  Avatar,
  Badge,
  BottomSheet,
  BottomTabBar,
  BrandLogo,
  BudgetSlider,
  Button,
  Card,
  CenterGiGiFAB,
  ChatBubble,
  Checkbox,
  Chip,
  CoinStreakCard,
  ConfirmModal,
  Divider,
  EventCard,
  FormScreenTemplate,
  GiftTimeline,
  Icon,
  Icon2D,
  IconButton,
  InlineAlert,
  Input,
  ListRow,
  LunarDatePicker,
  NotifRow,
  OtpInput,
  PaginationDots,
  PopoverTip,
  ProductCard,
  Radio,
  RecipientCard,
  ScoreCard,
  ScreenContainer,
  SearchBar,
  SegmentedTabs,
  SelectionTile,
  SkeletonCard,
  SocialAuthButton,
  StatRing,
  SystemState,
  TextArea,
  TextLink,
  ThemeSwatchPicker,
  ToastBar,
  ToggleSwitch,
  TopAppBar,
} from '@/components';
import {
  colors,
  componentTokens,
  icon2dSize,
  iconSize,
  primitives,
  radius,
  shadows,
  spacing,
  typography,
} from '@/theme';
import { icon2dSvgs, uiIcons } from '@/assets/icons/iconSvgs';

const SAFE_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

const noop = () => {};

test('theme tokens match Figma 0:1 values', () => {
  expect(primitives.coral500).toBe('#EF6B5B');
  expect(primitives.cream75).toBe('#FAF8F4');
  expect(colors.surfaceSubtle).toBe('#FAF8F4');
  expect(colors.successSoft).toBe('#EDF7F1');
  expect(colors.textInfo).toBe('#0369A1');
  expect(componentTokens.input.bg).toBe('#FAF8F4');
  expect(componentTokens.input.border).toBe('#ECE6DA');
  expect(typography.bodyLarge.fontSize).toBe(15);
  expect(spacing[40]).toBe(40);
  expect(radius.hero).toBe(24);
  expect(radius.modal).toBe(24);
  expect(iconSize.lg).toBe(24);
  expect(icon2dSize.hero).toBe(108);
  expect(shadows.modal.shadowRadius).toBe(48);
  expect(Object.keys(uiIcons).length).toBe(43);
  expect(Object.keys(icon2dSvgs).length).toBe(19);
});

test('renders all atomic design components cleanly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <ScreenContainer scroll>
          <TopAppBar
            variant="homeGreeting"
            title="Chào Minh Anh"
            subtitle="Chọn quà tinh tế cùng GiGi"
            coinBalance={50}
            hasUnreadNotif
            onNotifPress={noop}
          />
          <TopAppBar
            variant="gigiChatProgress"
            title="Tư vấn quà tặng"
            step={2}
            totalSteps={3}
            onBack={noop}
          />
          <AppText variant="bodyLarge">Nội dung mẫu</AppText>
          <BrandLogo variant="horizontal" showTagline />
          <BrandLogo variant="stacked" size="lg" showTagline />
          <Icon name="home" color="iconBrand" />
          <Icon2D name="gigiMascot" size="mdPlus" />
          <Button label="Tìm quà ngay" variant="primary" size="lg" onPress={noop} />
          <IconButton icon="bell" accessibilityLabel="Thông báo" onPress={noop} />
          <TextLink label="Chính sách bảo mật" onPress={noop} />
          <CenterGiGiFAB onPress={noop} />
          <Checkbox checked label="Đồng ý điều khoản" onChange={noop} />
          <Radio selected label="Dương lịch" onPress={noop} />
          <ToggleSwitch value label="Nhắc trước 3 ngày" onChange={noop} />
          <Badge label="Hợp 96%" tone="matchScore" />
          <Chip label="Sinh nhật" selected onPress={noop} />
          <Avatar name="Minh Anh" size="badge" badgeText="★" />
          <Avatar preset="gigi" size="md" />
          <Avatar name="" size="sm" />
          <Divider verticalSpace={8} />
          <PaginationDots total={4} activeIndex={1} />
          <SkeletonCard />

          <Card subtle>
            <Input label="Họ tên" value="Minh Anh" onChangeText={noop} />
            <TextArea label="Ghi chú" value="Thích trà hoa" maxLength={120} onChangeText={noop} />
            <SearchBar value="trà" onChangeText={noop} onFilterPress={noop} />
            <OtpInput value="123" onChange={noop} />
          </Card>

          <SocialAuthButton provider="apple" onPress={noop} />
          <SocialAuthButton provider="google" onPress={noop} />
          <SelectionTile title="Tặng Mẹ" subtitle="Nhân dịp 20/10" selected onPress={noop} />
          <SegmentedTabs
            items={[
              { key: 'a', label: 'Tất cả' },
              { key: 'b', label: 'Đã lưu' },
            ]}
            activeKey="a"
            onChange={noop}
          />
          <Accordion title="Câu hỏi thường gặp" defaultOpen>
            <AppText>Nội dung giải đáp</AppText>
          </Accordion>
          <PopoverTip text="Mẹo chọn quà theo ngân sách" onClose={noop} />
          <ThemeSwatchPicker
            swatches={['#EF6B5B', '#F2B544', '#216E4E']}
            selected="#EF6B5B"
            onSelect={noop}
          />
          <InlineAlert tone="success" title="Thành công" message="Đã lưu người thân" />
          <ToastBar visible message="Đã xóa mục" actionLabel="Hoàn tác" onAction={noop} />
          <ListRow
            title="Xóa tài khoản vĩnh viễn"
            variant="danger"
            leftIcon="trash"
            onPress={noop}
          />
          <ChatBubble
            role="gigi"
            text="Mình gợi ý bộ trà thảo mộc cho mẹ nhé!"
            timestamp="09:41"
            onReport={noop}
          />
          <StatRing percent={75} label="Hồ sơ CRM" sublabel="3/4 thông tin" />
          <CoinStreakCard coins={15} streakDays={4} onPress={noop} />

          <AiChatComposer
            value="Quà tặng mẹ"
            onChangeText={noop}
            onSend={noop}
            quickPrompts={['Sinh nhật', 'Tặng Mẹ']}
          />
          <BudgetSlider minValue={300000} maxValue={500000} onChange={noop} />
          <LunarDatePicker
            value={{ mode: 'lunar', day: 15, month: 8, year: 2026 }}
            onChange={noop}
          />
          <ProductCard
            variant="topMatchHero"
            title="Bộ Trà Hoa Thảo Mộc"
            priceText="460.000đ"
            discountText="-20%"
            matchScore={95}
          />
          <ProductCard
            variant="grid2Col"
            title="Nến Thơm Gốm Bát Tràng"
            priceText="340.000đ"
            saved
            onToggleSave={noop}
          />
          <RecipientCard
            name="Mẹ Lan"
            relation="Gia đình"
            upcomingText="Sinh nhật còn 9 ngày"
            tags={['Trà hoa', 'Sức khỏe']}
          />
          <EventCard
            title="Sinh nhật Mẹ"
            dateText="24/12"
            lunarText="15/11 ÂL"
            daysLeftText="Còn 9 ngày"
            recipientName="Mẹ Lan"
          />
          <ScoreCard
            totalScore={94}
            factors={[
              { label: 'Sở thích', score: 96 },
              { label: 'Ngân sách', score: 92 },
            ]}
            summary="Phù hợp với gu thanh lịch"
          />
          <GiftTimeline
            items={[
              {
                id: '1',
                date: '20/10/2025',
                occasion: '20/10',
                giftName: 'Khăn lụa tơ tằm',
                priceText: '480.000đ',
              },
            ]}
          />
          <NotifRow
            title="Sắp đến sinh nhật Mẹ"
            body="Còn 9 ngày nữa, xem gợi ý quà ngay"
            timeText="2 giờ trước"
            unread
          />
          <SystemState
            state="offline"
            title="Mất kết nối mạng"
            message="Vui lòng kiểm tra Wi-Fi hoặc 4G"
            actionLabel="Thử lại"
            onAction={noop}
          />
          <ConfirmModal
            visible={false}
            title="Xóa tài khoản"
            message="Hành động này không thể hoàn tác"
            destructive
            onConfirm={noop}
            onCancel={noop}
          />
          <BottomSheet visible={false} title="Bộ lọc" onClose={noop}>
            <AppText>Tùy chọn lọc</AppText>
          </BottomSheet>
        </ScreenContainer>
        <BottomTabBar activeTab="Home" onSelectTab={noop} onPressGiGi={noop} />
        <FormScreenTemplate title="Thêm người thân" onBack={noop} footer={<Button label="Lưu" onPress={noop} />}>
          <Input label="Tên" />
        </FormScreenTemplate>
      </SafeAreaProvider>,
    );
  });
});
