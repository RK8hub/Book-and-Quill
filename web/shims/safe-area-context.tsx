import React from 'react';
import {View, ViewProps} from 'react-native';

export type EdgeInsets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type Rect = {x: number; y: number; width: number; height: number};

const INSETS: EdgeInsets = {top: 0, right: 0, bottom: 0, left: 0};

export const SafeAreaProvider: React.FC<{children?: React.ReactNode}> = ({
  children,
}) => <>{children}</>;

export const SafeAreaView: React.FC<ViewProps> = props => <View {...props} />;

export const useSafeAreaInsets = (): EdgeInsets => INSETS;

export const useSafeAreaFrame = (): Rect => ({
  x: 0,
  y: 0,
  width: typeof window === 'undefined' ? 0 : window.innerWidth,
  height: typeof window === 'undefined' ? 0 : window.innerHeight,
});

export const SafeAreaInsetsContext = React.createContext<EdgeInsets | null>(
  INSETS,
);

export const SafeAreaFrameContext = React.createContext<Rect | null>(null);

export const initialWindowMetrics = null;

export default {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
  useSafeAreaFrame,
  SafeAreaInsetsContext,
  SafeAreaFrameContext,
  initialWindowMetrics,
};
