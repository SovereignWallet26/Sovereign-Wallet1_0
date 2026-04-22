import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RootStackParamList } from '../navigation/types';
import useStore from '../store/useStore';

type NavigationProp = StackNavigationProp<RootStackParamList, 'CreateAccount'>;

function isAddress(value: string) {
  return /^0x[a-fA-F0-9]{40}$/.test(value.trim());
}

export default function CreateAccountScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { createAccount, loading, error, clearError } = useStore();
  const [owner, setOwner] = useState('');
  const [guardians, setGuardians] = useState(['', '', '']);
  const [localError, setLocalError] = useState<string | null>(null);

  const updateGuardian = (index: number, value: string) => {
    const next = [...guardians];
    next[index] = value;
    setGuardians(next);
  };

  const addGuardianField = () => {
    if (guardians.length < 10) {
      setGuardians((current) => [...current, '']);
    }
  };

  const handleSubmit = async () => {
    clearError();
    setLocalError(null);
    const trimmedOwner = owner.trim();
    const cleanedGuardians = guardians.map((item) => item.trim()).filter(Boolean);

    if (!isAddress(trimmedOwner)) {
      setLocalError('Owner address is invalid. Expected a 42-character 0x wallet address.');
      return;
    }

    if (cleanedGuardians.length < 3) {
      setLocalError('At least 3 guardians are required.');
      return;
    }

    const invalidGuardian = cleanedGuardians.find((item) => !isAddress(item));
    if (invalidGuardian) {
      setLocalError(`Guardian address is invalid: ${invalidGuardian}`);
      return;
    }

    try {
      await createAccount(trimmedOwner, cleanedGuardians);
      navigation.replace('Dashboard');
    } catch {
      return;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Create Sovereign Account</Text>
          <Text style={styles.subtitle}>Use one owner address and at least 3 guardian addresses. This creates a local mock account profile for now.</Text>
          <View style={styles.card}>
            <Text style={styles.label}>Owner address</Text>
            <TextInput value={owner} onChangeText={setOwner} placeholder="0x..." placeholderTextColor="#64748B" autoCapitalize="none" autoCorrect={false} style={styles.input} />
            <Text style={[styles.label, styles.guardianLabel]}>Guardian addresses</Text>
            {guardians.map((guardian, index) => (
              <TextInput key={`guardian-${index}`} value={guardian} onChangeText={(value) => updateGuardian(index, value)} placeholder={`Guardian ${index + 1}`} placeholderTextColor="#64748B" autoCapitalize="none" autoCorrect={false} style={styles.input} />
            ))}
            <TouchableOpacity style={styles.secondaryButton} onPress={addGuardianField} activeOpacity={0.8}>
              <Text style={styles.secondaryButtonText}>Add guardian field</Text>
            </TouchableOpacity>
          </View>
          {(localError || error) && <Text style={styles.errorText}>{localError || error}</Text>}
          <TouchableOpacity style={styles.primaryButton} onPress={handleSubmit} activeOpacity={0.85}>
            <Text style={styles.primaryButtonText}>{loading ? 'Creating...' : 'Create account'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Text style={styles.backLink}>Back</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: '#0F0F23' },
  content: { padding: 24, gap: 16 },
  title: { color: '#FFFFFF', fontSize: 28, fontWeight: '700', marginTop: 8 },
  subtitle: { color: '#94A3B8', fontSize: 15, lineHeight: 22 },
  card: { backgroundColor: '#1A1A2E', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.15)', gap: 12 },
  label: { color: '#E2E8F0', fontSize: 14, fontWeight: '600' },
  guardianLabel: { marginTop: 8 },
  input: { backgroundColor: '#111827', color: '#FFFFFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14, borderWidth: 1, borderColor: 'rgba(148, 163, 184, 0.18)' },
  primaryButton: { backgroundColor: '#6366F1', borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  secondaryButton: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', borderWidth: 1, borderColor: '#4F46E5' },
  secondaryButtonText: { color: '#C7D2FE', fontWeight: '600' },
  errorText: { color: '#FCA5A5', lineHeight: 20 },
  backLink: { textAlign: 'center', color: '#94A3B8', marginTop: 6 },
});
