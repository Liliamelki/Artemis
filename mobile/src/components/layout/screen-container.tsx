
import type { ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppTheme } from '@/contexts/theme-context';
import { useResponsive } from '@/hooks/use-responsive';

type ScreenContainerProps = {
  children: ReactNode;
  scrollable?: boolean;
  centerContent?: boolean;
  backgroundColor?: string;
  contentStyle?: ViewStyle;
};

export function ScreenContainer({
  children,
  scrollable = false,
  centerContent = false,
  backgroundColor,
  contentStyle,
}: ScreenContainerProps) {
  const { colors } = useAppTheme();
  const responsive = useResponsive();

  const containerBackground = backgroundColor ?? colors.background;

  const contentStyles: ViewStyle = {
    width: '100%',
    maxWidth: responsive.contentMaxWidth,
    alignSelf: 'center',
    paddingHorizontal: responsive.horizontalPadding,
    paddingVertical: responsive.sectionGap,
    flexGrow: 1,
    ...(centerContent && {
      justifyContent: 'center',
      alignItems: 'center',
    }),
    ...contentStyle,
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: containerBackground },
      ]}
    >
      {scrollable ? (
        <ScrollView
          contentContainerStyle={contentStyles}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={contentStyles}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
