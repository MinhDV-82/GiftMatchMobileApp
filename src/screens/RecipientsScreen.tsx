import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, ScreenContainer } from '../components';

export function RecipientsScreen() {
  return (
    <ScreenContainer>
      <View style={styles.center}>
        <AppText variant="h1Screen" color="textPrimary">
          Xin chào - Người thân
        </AppText>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
