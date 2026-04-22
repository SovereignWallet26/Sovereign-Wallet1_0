import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '../navigation/types';
import useStore from '../store/useStore';

type NavigationProp = StackNavigationProp<RootStackParamList, 'Dashboard'>;
const truncateAddress = (value: string) => (value ? `${value.slice(0, 6)}...${value.slice(-4)}` : 'Not connected');

export default function DashboardScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { account, tokens, transactions, disconnectWallet } = useStore();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.subtitle}>Mock wallet shell connected to local Zustand state.</Text>
          </View>
          <TouchableOpacity style={styles.ghostButton} onPress={() => { disconnectWallet(); navigation.replace('Welcome'); }} activeOpacity={0.8}>
            <Text style={styles.ghostButtonText}>Disconnect</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Account</Text>
          <Text style={styles.cardValue}>{truncateAddress(account?.address ?? '')}</Text>
          <Text style={styles.cardMeta}>Owner: {truncateAddress(account?.owner ?? '')}</Text>
          <Text style={styles.cardMeta}>Guardians: {account?.guardians.length ?? 0}</Text>
          <Text style={styles.cardMeta}>Network: {account?.network ?? 'goerli'}</Text>
          <Text style={styles.cardMeta}>Balance: {account?.balance ?? '0'} ETH</Text>
        </View>
        <View style={styles.grid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('LendBorrow')}>
            <Text style={styles.actionTitle}>Lend / Borrow</Text>
            <Text style={styles.actionBody}>Open the Aave module placeholder flow.</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Swap')}>
            <Text style={styles.actionTitle}>Swap</Text>
            <Text style={styles.actionBody}>Review the token swap placeholder flow.</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Settings')}>
            <Text style={styles.actionTitle}>Settings</Text>
            <Text style={styles.actionBody}>Change network and clear local wallet state.</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.card}><Text style={styles.cardLabel}>Tracked tokens</Text><Text style={styles.cardMeta}>{tokens.length} token(s) in local storage.</Text></View>
        <View style={styles.card}>
          <Text style={styles.cardLabel}>Recent transactions</Text>
          {transactions.length === 0 ? <Text style={styles.cardMeta}>No transactions yet.</Text> : transactions.slice(0, 5).map((tx) => (<View key={tx.hash} style={styles.transactionRow}><Text style={styles.txHash}>{truncateAddress(tx.hash)}</Text><Text style={styles.cardMeta}>{tx.status}</Text></View>))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F0F23' },
  content: { padding: 24, gap: 18 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '700' },
  subtitle: { color: '#94A3B8', marginTop: 4, maxWidth: 260, lineHeight: 20 },
  ghostButton: { borderWidth: 1, borderColor: 'rgba(148,163,184,0.25)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  ghostButtonText: { color: '#E2E8F0', fontWeight: '600' },
  card: { backgroundColor: '#1A1A2E', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: 'rgba(148,163,184,0.15)', gap: 8 },
  cardLabel: { color: '#C7D2FE', fontWeight: '700', fontSize: 15 },
  cardValue: { color: '#FFFFFF', fontWeight: '700', fontSize: 24 },
  cardMeta: { color: '#94A3B8', lineHeight: 20 },
  grid: { gap: 14 },
  actionCard: { backgroundColor: '#111827', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: 'rgba(99,102,241,0.22)' },
  actionTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', marginBottom: 4 },
  actionBody: { color: '#94A3B8', lineHeight: 20 },
  transactionRow: { paddingTop: 10, borderTopWidth: 1, borderTopColor: 'rgba(148,163,184,0.12)' },
  txHash: { color: '#FFFFFF', marginBottom: 4 },
});
