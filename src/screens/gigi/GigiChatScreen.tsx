import React, { useRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AiChatComposer,
  AppText,
  Button,
  Icon,
  Icon2D,
  IconButton,
  InlineAlert,
  ScreenContainer,
} from '@/components';
import { borderWidth, colors, radius, shadows, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';
import { GigiInfoSheet } from './GigiInfoSheet';
import { GigiProfileCard } from './GigiProfileCard';
import { GigiRecipientSheet } from './GigiRecipientSheet';
import { useGigiChat } from './useGigiChat';

type Props = NativeStackScreenProps<RootStackParamList, 'GigiChat'>;

export function GigiChatScreen({ navigation, route }: Props) {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const chat = useGigiChat({
    navigation,
    initialRecipientId: route.params?.recipientId,
    initialPrompt: route.params?.initialPrompt,
    resetKey: route.params?.resetKey,
  });

  return (
    <ScreenContainer withBottomTabClearance={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex1}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {navigation.canGoBack() ? (
              <IconButton
                icon="back"
                size={34}
                accessibilityLabel="Quay lại"
                onPress={navigation.goBack}
              />
            ) : null}
            <Icon2D name="gigiMascot" size={34} />
            <View style={styles.headerText}>
              <AppText variant="titleNav" color="textPrimary" numberOfLines={1}>
                GiGi AI
              </AppText>
              <AppText variant="micro" color="textSecondary" numberOfLines={1}>
                Trợ lý chọn quà
              </AppText>
            </View>
          </View>

          <View style={styles.headerRight}>
            {chat.messages.length > 0 || chat.capturedCount > 0 ? (
              <IconButton
                icon="plus"
                size={34}
                accessibilityLabel="Trò chuyện mới"
                onPress={chat.resetChat}
              />
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Xem thông tin GiGi đã ghi nhận"
              onPress={() => chat.handleOpenInfo(false)}
              style={[
                styles.infoPill,
                chat.capturedCount > 0
                  ? styles.infoPillActive
                  : styles.infoPillIdle,
              ]}
            >
              <Icon
                name="sparklesFilled"
                size={12}
                color={chat.capturedCount > 0 ? 'iconBrand' : 'iconSecondary'}
              />
              <AppText
                variant="caption"
                color={chat.capturedCount > 0 ? 'textBrand' : 'textSecondary'}
                tabularNums
              >
                {chat.capturedCount > 0
                  ? `Ghi nhận (${chat.capturedCount})`
                  : 'Ghi nhận'}
              </AppText>
            </Pressable>

            <IconButton
              icon="clock"
              size={34}
              accessibilityLabel="Lịch sử trò chuyện"
              onPress={() => navigation.navigate('GigiHistory')}
            />
          </View>
        </View>

        <ScrollView
          ref={scrollRef}
          style={styles.flex1}
          contentContainerStyle={styles.chatContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() =>
            scrollRef.current?.scrollToEnd({ animated: true })
          }
        >
          {!chat.user ? (
            <InlineAlert
              tone="info"
              title="Chế độ Khách"
              message="Đăng nhập để GiGi AI ghi nhớ hồ sơ và gợi ý quà thật."
              actionLabel="Đăng nhập"
              onAction={() =>
                chat.requireAuth(
                  'Đăng nhập để bắt đầu trò chuyện cùng GiGi AI.',
                )
              }
            />
          ) : null}

          <View style={styles.gigiBubble}>
            <AppText variant="bodyCompact" color="textPrimary">
              {chat.welcomeText}
            </AppText>
          </View>

          <View style={styles.onboardingActions}>
            <Pressable
              accessibilityRole="button"
              onPress={chat.handleOpenRecipients}
              style={styles.softBrandPill}
            >
              <Icon name="users" size={14} color="iconBrand" />
              <AppText variant="caption" color="textBrand">
                Chọn hồ sơ có sẵn
              </AppText>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={chat.handleCreateRecipient}
              style={styles.softSurfacePill}
            >
              <Icon name="plus" size={14} color="iconSecondary" />
              <AppText variant="caption" color="textPrimary">
                Tạo hồ sơ mới
              </AppText>
            </Pressable>
          </View>

          {chat.messages.map(msg => {
            if (msg.role === 'profile' && msg.profile) {
              return (
                <GigiProfileCard
                  key={msg.id}
                  profile={msg.profile}
                  relLabel={chat.getRelLabel(msg.profile.relationship)}
                  getSlugLabel={chat.getSlugLabel}
                  onChangePress={chat.handleOpenRecipients}
                />
              );
            }
            if (msg.role === 'user') {
              return (
                <View key={msg.id} style={styles.userBubble}>
                  <AppText variant="bodyCompact" color="textPrimary">
                    {msg.text}
                  </AppText>
                </View>
              );
            }
            return (
              <View key={msg.id} style={styles.gigiBubbleWrap}>
                <View style={styles.gigiBubble}>
                  <AppText variant="bodyCompact" color="textPrimary">
                    {msg.text}
                  </AppText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    chat.openReport({
                      targetType: 'GIGI_AI',
                      targetId: msg.id,
                      targetLabel: 'Phản hồi từ GiGi AI',
                    })
                  }
                  style={styles.reportLink}
                >
                  <Icon name="flag" size={11} color="textMuted" />
                  <AppText variant="micro" color="textMuted">
                    Báo cáo
                  </AppText>
                </Pressable>
              </View>
            );
          })}

          {chat.parsing || chat.submitting ? (
            <View style={styles.loadingBubble}>
              <ActivityIndicator size="small" color={colors.primary} />
              <AppText variant="caption" color="textSecondary">
                {chat.submitting
                  ? 'GiGi đang chọn những món quà hợp nhất...'
                  : 'GiGi đang lắng nghe...'}
              </AppText>
            </View>
          ) : null}

          {chat.errMsg ? (
            <InlineAlert tone="error" message={chat.errMsg} />
          ) : null}
        </ScrollView>

        <View style={styles.dock}>
          {!chat.parsing &&
          !chat.submitting &&
          chat.displayedReplies.length > 0 ? (
            <View style={styles.guideBlock}>
              {chat.guideHint ? (
                <AppText variant="micro" color="textSecondary">
                  {chat.guideHint}
                </AppText>
              ) : null}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickRow}
              >
                {chat.displayedReplies.map(chip => {
                  const isAccent = chip.action === 'recommend';
                  return (
                    <Pressable
                      key={`${chip.label}-${chip.action ?? 'send'}`}
                      accessibilityRole="button"
                      disabled={chat.parsing || chat.submitting}
                      onPress={() => chat.handleQuickReply(chip)}
                      style={
                        isAccent
                          ? styles.softBrandPill
                          : styles.softSurfacePill
                      }
                    >
                      <AppText
                        variant="caption"
                        color={isAccent ? 'textBrand' : 'textPrimary'}
                        tabularNums={typeof chip.budgetMax === 'number'}
                      >
                        {chip.label}
                      </AppText>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {chat.showRecommendCta ? (
            <Button
              label="Gợi ý quà ngay"
              variant="primary"
              size="md"
              fullWidth
              loading={chat.submitting}
              disabled={chat.parsing}
              leftIcon={
                <Icon name="sparklesFilled" size={15} color="iconOnBrand" />
              }
              onPress={chat.submitMatching}
              style={styles.ctaShadow}
            />
          ) : null}

          <AiChatComposer
            value={chat.prompt}
            onChangeText={chat.setPrompt}
            onSend={() => chat.handleSend()}
            placeholder={chat.composerPlaceholder}
            disabled={chat.parsing || chat.submitting}
          />
        </View>
      </KeyboardAvoidingView>

      <GigiRecipientSheet
        visible={chat.recipientSheetOpen}
        recipients={chat.recipients}
        selectedId={chat.criteria.recipientId}
        getRelLabel={chat.getRelLabel}
        getSlugLabel={chat.getSlugLabel}
        onSelect={chat.applyRecipient}
        onCreateNew={chat.handleCreateRecipient}
        onClose={() => chat.setRecipientSheetOpen(false)}
      />

      <GigiInfoSheet
        visible={chat.infoSheetOpen}
        editMode={chat.editMode}
        submitting={chat.submitting}
        options={chat.options}
        criteria={chat.criteria}
        targetLabel={chat.targetLabel}
        occasionLabel={chat.occasionLabel}
        budgetLabel={chat.budgetLabel}
        getSlugLabel={chat.getSlugLabel}
        onUpdateCriteria={chat.updateCriteria}
        onToggleSlug={chat.toggleSlug}
        onToggleEditMode={() => chat.setEditMode(prev => !prev)}
        onChangeRecipient={() => {
          chat.setInfoSheetOpen(false);
          chat.handleOpenRecipients();
        }}
        onSubmit={chat.submitMatching}
        onClose={() => chat.setInfoSheetOpen(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenMargin,
    paddingVertical: spacing[10],
    borderBottomWidth: borderWidth.hairline,
    borderBottomColor: colors.borderSubtle,
    gap: spacing[8],
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  headerText: {
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
  },
  infoPillActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  infoPillIdle: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.borderSubtle,
  },
  chatContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingVertical: spacing[16],
    gap: spacing[12],
  },
  gigiBubbleWrap: {
    alignSelf: 'flex-start',
    maxWidth: '88%',
    gap: spacing[4],
  },
  gigiBubble: {
    alignSelf: 'flex-start',
    maxWidth: '88%',
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderTopLeftRadius: radius.xs,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[12],
    ...shadows.card,
  },
  onboardingActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  softBrandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
  softSurfacePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '84%',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.card,
    borderTopRightRadius: radius.xs,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[10],
  },
  reportLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    paddingLeft: spacing[4],
  },
  loadingBubble: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[10],
  },
  dock: {
    backgroundColor: colors.surface,
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.borderSubtle,
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[10],
    paddingBottom: spacing[12],
    gap: spacing[10],
  },
  guideBlock: {
    gap: spacing[6],
  },
  quickRow: {
    gap: spacing[8],
  },
  ctaShadow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 5,
  },
});
