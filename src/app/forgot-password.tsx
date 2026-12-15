import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { apiForgotPassword, apiResetPassword } from '@/services/api';

export default function ForgotPasswordScreen() {
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devCode, setDevCode] = useState('');

  const handleSendCode = async () => {
    setError('');
    if (!email.includes('@')) { setError('Enter a valid email.'); return; }
    setLoading(true);
    try {
      const res: any = await apiForgotPassword(email.trim().toLowerCase());
      if (res.development_verification_code) setDevCode(res.development_verification_code);
      setStep('reset');
    } catch (e: any) {
      setError(e?.message ?? 'Failed to send reset code.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setError('');
    if (code.length !== 6) { setError('Enter the 6-digit code.'); return; }
    if (password.length < 12) { setError('Password must be at least 12 characters.'); return; }
    setLoading(true);
    try {
      await apiResetPassword({ email: email.trim().toLowerCase(), code, password });
      router.replace('/login' as any);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.title}>{step === 'email' ? 'Forgot Password' : 'Reset Password'}</Text>
          <Text style={styles.subtitle}>{step === 'email' ? 'Enter your email to receive a reset code.' : 'Enter the code from your email and new password.'}</Text>

          {devCode ? <View style={styles.devBox}><Text style={styles.devText}>🧪 Dev code: <Text style={{ fontWeight: '800' }}>{devCode}</Text></Text></View> : null}
          {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

          {step === 'email' ? (
            <>
              <Text style={styles.label}>Email</Text>
              <TextInput style={styles.input} placeholder="your@email.com" placeholderTextColor="#9CA3AF" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              <TouchableOpacity style={styles.btn} onPress={handleSendCode} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Send Reset Code</Text>}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.label}>Verification Code</Text>
              <TextInput style={[styles.input, { letterSpacing: 8, textAlign: 'center', fontSize: 22, fontWeight: '700' }]} placeholder="000000" placeholderTextColor="#9CA3AF" value={code} onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} />
              <Text style={styles.label}>New Password</Text>
              <TextInput style={styles.input} placeholder="Min 12 characters" placeholderTextColor="#9CA3AF" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
              <TouchableOpacity style={styles.btn} onPress={handleReset} disabled={loading}>
                {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Reset Password</Text>}
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  container: { padding: 24, paddingTop: 40 },
  backBtn: { marginBottom: 24 },
  backText: { fontSize: 15, color: '#0D6EFD', fontWeight: '600' },
  title: { fontSize: 28, fontWeight: '800', color: '#1A1A2E', marginBottom: 6 },
  subtitle: { fontSize: 15, color: '#6B7280', marginBottom: 24 },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FCA5A5' },
  errorText: { fontSize: 13, color: '#DC2626' },
  devBox: { backgroundColor: '#FEF3C7', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FDE68A' },
  devText: { fontSize: 13, color: '#92400E' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  input: { backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: '#1A1A2E', borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16 },
  btn: { backgroundColor: '#0D6EFD', borderRadius: 14, paddingVertical: 15, alignItems: 'center', elevation: 4 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
