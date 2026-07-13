import { Image } from 'expo-image';
import {useRouter} from 'expo-router';
import { Platform, StyleSheet, Button } from 'react-native';

import { HelloWave } from '@/components/hello-wave';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Link } from 'expo-router';

const blockJSThread = (ms = 2000) => {
    const start = Date.now();
    while (Date.now() - start < ms) {
        // spin — nothing async, just burn CPU synchronously
    }
};

export default function HomeScreen() {
    const router = useRouter();
    return (
        <ParallaxScrollView
            headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
            headerImage={
                <Image
                    source={require('@/assets/images/islamic-new-year-bro.svg')}
                    style={styles.reactLogo}
                />
            }>
            <ThemedView style={styles.titleContainer}>
                <ThemedText type="title">Welcome!</ThemedText>
                <HelloWave />
            </ThemedView>

            <Button title="Block JS for 2s" onPress={() => blockJSThread(5000)} />
            
            <Button title="Routes list" onPress={() => router.push("/routes-list")} />
        </ParallaxScrollView>
    );
}

const styles = StyleSheet.create({
    titleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    stepContainer: {
        gap: 8,
        marginBottom: 8,
    },
    reactLogo: {
        height: 250,
        width: 290,
        bottom: 0,
        left: 0,
        position: 'absolute',
    },
});
