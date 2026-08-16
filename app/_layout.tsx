import { ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { Colors, NavigationTheme } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
    anchor: '(tabs)',
};

export default function RootLayout() {
    const colorScheme = useColorScheme();

    useEffect(() => {
        SystemUI.setBackgroundColorAsync(Colors[colorScheme ?? 'light'].background);
    }, [colorScheme]);

    return (
        <ThemeProvider value={colorScheme === 'dark' ? NavigationTheme.dark : NavigationTheme.light}>
            <Stack>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="routes-list" options={{ title: 'Routes' }} />
                <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
                <Stack.Screen name="transitions" options={{ title: 'Transitions' }} />
                <Stack.Screen name="liquid-glass" options={{ title: 'Liquid Glass' }} />
            </Stack>
            <StatusBar style="auto" />
        </ThemeProvider>
    );
}
