import { Link } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const DESTINATIONS = [
    { href: '/', label: 'Home' },
    { href: '/explore', label: 'Explore' },
    { href: '/lab', label: 'Lab' },
    { href: '/modal', label: 'Modal' },
    { href: '/transitions', label: 'Transitions' },
    {href: '/liquid-glass', label: 'Liquid Glass'},
] as const;

export default function RoutesListScreen() {
    return (
        <ThemedView style={styles.container}>
            <ThemedText type="title">Where do you want to go?</ThemedText>
            <ThemedView style={styles.list}>
                {DESTINATIONS.map((item) => (
                    <Link key={item.href} href={item.href} style={styles.link}>
                        <ThemedText type="link">{item.label}</ThemedText>
                    </Link>
                ))}
            </ThemedView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        gap: 16,
    },
    list: {
        gap: 1,
    },
    link: {
        paddingVertical: 2,
    },
});
