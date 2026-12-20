import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { SystemState } from './Overlays';

export interface AppErrorBoundaryProps {
  children: React.ReactNode;
  onReset?: () => void;
}

interface AppErrorBoundaryState {
  hasErr: boolean;
}

export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    hasErr: false,
  };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasErr: true };
  }

  componentDidCatch() {}

  handleReset = () => {
    this.setState({ hasErr: false });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasErr) {
      return (
        <View style={styles.wrap}>
          <SystemState
            state="error"
            title="Đã xảy ra sự cố hiển thị"
            message="Ứng dụng gặp lỗi không mong muốn. Bạn hãy bấm tải lại để tiếp tục nhé."
            actionLabel="Tải lại"
            onAction={this.handleReset}
          />
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: colors.canvas,
    justifyContent: 'center',
  },
});
