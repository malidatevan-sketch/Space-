import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { color, spacing, type } from '../theme/tokens';
import { Icon, IconName } from './Icon';
import { usePerformanceStore } from '../state/usePerformanceStore';

const TAB_ICON: Record<string, IconName> = {
  index: 'perform',
  browse: 'search',
  scenes: 'scene',
  setlist: 'list',
  settings: 'sliders',
};

export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const status = usePerformanceStore((s) => s.status);
  const isPerforming = status !== 'idle';

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = (options.title ?? route.name) as string;
        const focused = state.index === index;
        const icon = TAB_ICON[route.name] ?? 'scene';

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            style={styles.tab}
            hitSlop={4}
          >
            <View>
              <Icon name={icon} size={22} color={focused ? color.accent : color.textTertiary} />
              {route.name === 'index' && isPerforming && !focused ? <View style={styles.liveDot} /> : null}
            </View>
            <Text style={[type.caption, { color: focused ? color.accent : color.textTertiary, marginTop: 4 }]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: color.bgElevated,
    borderTopWidth: 1,
    borderTopColor: color.borderSubtle,
    paddingTop: spacing.sm,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  liveDot: {
    position: 'absolute',
    top: -2,
    right: -6,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: color.accent,
  },
});
