import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button, ScreenContainer } from '@/components';
import { useAuth } from '@/context';
import { navRef } from '@/navigation/navRef';
import { spacing } from '@/theme';

export function RecipientsScreen() {
  const { user, signOut } = useAuth();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await signOut();
      if (navRef.isReady()) {
        navRef.reset({ index: 0, routes: [{ name: 'Login' }] });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.center}>
        <AppText variant="h1Screen" color="textPrimary">
          Xin chào - Người thân
        </AppText>
        {user?.email ? (
          <AppText variant="bodyCompact" color="textSecondary">
            {user.email}
          </AppText>
        ) : null}
        <Button
          label="Đăng xuất"
          variant="destructive"
          loading={busy}
          onPress={handleLogout}
          style={styles.logoutBtn}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[12],
    paddingHorizontal: spacing.screenMargin,
  },
  logoutBtn: {
    marginTop: spacing[8],
    minWidth: 180,
  },
});
