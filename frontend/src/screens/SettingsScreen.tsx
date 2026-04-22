import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import useStore from '../store/useStore';

export default function SettingsScreen() {
  const { network, tokens, transactions, disconnectWallet } = useStore();
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Minimal safe configuration screen to keep the Expo app running.</Text>
        <View style={styles.card}><Text style={styles.cardTitle}>Current network</Text><Text style={styles.cardBody}>{network}</Text></View>
        <View style={styles.card}><Text style={styles.cardTitle}>Local data snapshot</Text><Text style={styles.cardBody}>Tracked tokens: {tokens.length}</Text><Text style={styles.cardBody}>Stored transactions: {transactions.length}</Text></View>
        <TouchableOpacity style={styles.dangerButton} onPress={disconnectWallet} activeOpacity={0.8}><Text style={styles.dangerButtonText}>Clear local wallet session</Text></TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F23' },
  content: { padding: 24, gap: 14 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '700' },
  subtitle: { color: '#94A3B8', lineHeight: 22 },
  card: { backgroundColor: '#1A1A2E', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: 'rgba(148,163,184,0.15)', gap: 8 },
  cardTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  cardBody: { color: '#CBD5E1', lineHeight: 20 },
  dangerButton: { borderRadius: 14, paddingVertical: 16, alignItems: 'center', backgroundColor: '#7F1D1D' },
  dangerButtonText: { color: '#FEE2E2', fontWeight: '700' },
});
