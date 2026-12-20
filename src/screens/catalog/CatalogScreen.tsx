import React from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, ScreenContainer, TopAppBar } from '@/components';
import { spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Catalog'>;

export function CatalogScreen({ navigation }: Props) {
  const onBack = navigation.canGoBack() ? navigation.goBack : undefined;
  return (
    <ScreenContainer withBottomTabClearance={false}>
      <View style={styles.wrap}>
        <TopAppBar title="Danh mục quà" onBack={onBack} />
        <View style={styles.body}>
          <AppText variant="body" color="textSecondary">
            Danh mục quà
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
