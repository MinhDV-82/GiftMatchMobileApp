import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, ScreenContainer, TopAppBar } from '@/components';
import { spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'WishlistManage'>;

export function WishlistManageScreen({ navigation }: Props) {
  const onBack = navigation.canGoBack() ? navigation.goBack : undefined;
  return (
    <ScreenContainer withBottomTabClearance={false}>
      <View style={styles.wrap}>
        <TopAppBar title="Wishlist của tôi" onBack={onBack} />
        <View style={styles.body}>
          <AppText variant="body" color="textSecondary">
            Wishlist của tôi
          </AppText>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    paddingHorizontal: spacing.screenMargin,
  },
  body: {
    flex: 1,
    paddingTop: spacing[16],
  },
});
