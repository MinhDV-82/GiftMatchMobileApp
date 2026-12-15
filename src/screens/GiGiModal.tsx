import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { AppText, Button, Card } from '../components';
import { colors, spacing } from '../theme';

export interface GiGiModalProps {
  visible: boolean;
  onClose: () => void;
}

export function GiGiModal({ visible, onClose }: GiGiModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Card style={styles.card}>
          <AppText variant="h2Section" color="textPrimary">
            Xin chào - GiGi AI
          </AppText>
          <Button label="Đóng" variant="secondary" onPress={onClose} />
        </Card>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.scrim,
    justifyContent: 'center',
    padding: spacing[20],
  },
  card: {
    gap: spacing[16],
    alignItems: 'center',
  },
});
