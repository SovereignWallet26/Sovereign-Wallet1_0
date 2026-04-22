import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

const rows = [
  ['Supply', 'Deposit supported assets into the Aave module contract.'],
  ['Borrow', 'Borrow against collateral once health factor allows it.'],
  ['Repay', 'Send borrowed funds back to reduce debt.'],
  ['Withdraw', 'Redeem supplied liquidity back to the wallet account.'],
];

export default function LendBorrowScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Lend / Borrow</Text>
        <Text style={styles.subtitle}>This screen is a stable placeholder. The smart contract module exists, but the mobile flow is not wired to live RPC actions yet.</Text>
        {rows.map(([title, body]) => (<View key={title} style={styles.card}><Text style={styles.cardTitle}>{title}</Text><Text style={styles.cardBody}>{body}</Text></View>))}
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
