import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { color, type } from '../src/theme/tokens';
import { useAppBootstrap } from '../src/hooks/useAppBootstrap';
import { ToastHost } from '../src/components/ToastHost';

export default function RootLayout() {
  const ready = useAppBootstrap();

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(color.bg);
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        {ready ? (
          <>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="scene/[id]" options={{ presentation: 'modal' }} />
              <Stack.Screen name="import" options={{ presentation: 'modal' }} />
            </Stack>
            <ToastHost />
          </>
        ) : (
          <BootSplash />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function BootSplash() {
  return (
    <View style={styles.splash}>
      <Text style={[type.title, { color: color.textPrimary, letterSpacing: 2 }]}>SPACE</Text>
      <ActivityIndicator style={{ marginTop: 24 }} color={color.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center' },
});
