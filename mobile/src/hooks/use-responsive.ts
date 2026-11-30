
import { useWindowDimensions } from 'react-native';

import {
  MaxContentWidth,
  Spacing,
} from '@/constants/theme';

export function useResponsive() {
  const { width, height } = useWindowDimensions();

  const isCompact = width < 360;
  const isWide = width >= 768;
  const isShort = height < 700;

  const horizontalPadding = isCompact
    ? Spacing.three
    : isWide
      ? Spacing.five
      : 22;

  const sectionGap = isCompact
    ? Spacing.four
    : Spacing.five - Spacing.one;

  const cycleCircleMaxSize = isWide ? 360 : 310;

  return {
    width,
    height,

    isCompact,
    isWide,
    isShort,

    horizontalPadding,
    sectionGap,

    contentMaxWidth: MaxContentWidth,
    cycleCircleMaxSize,
  };
}
