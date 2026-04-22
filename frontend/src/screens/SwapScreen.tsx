import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

export default function SwapScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Swap</Text>
        <Text style={styles.subtitle}>The original repository had no working swap implementation. This screen keeps the route valid and the app bootable instead of crashing on missing imports.</Text>
        <View style={styles.card}><Text style={styles.cardTitle}>Current state</Text><Text style={styles.cardBody}>Token swap execution is still a UI stub.</Text></View>
        <View style={styles.card}><Text style={styles.cardTitle}>Next real step</Text><Text style={styles.cardBody}>Wire a DEX quote API, slippage handling, token approvals and transaction confirmation state.</Text></View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F23' },
  content: { padding: 24, gap: 14 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '700' },
  subtitle: { color: '#94A3B8', lineHeight: 22 },
  card: { backgroundColor: '#1A1A2E', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: 'rgba(148,163,184,0.15)' },
  cardTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', marginBottom: 6 },
  cardBody: { color: '#CBD5E1', lineHeight: 20 },
});
