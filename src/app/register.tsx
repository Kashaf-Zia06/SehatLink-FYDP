import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { apiRegister, apiVerifyEmail, apiResendVerification } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
  const { signIn } = useAuth();
  const [step, setStep] = useState<'form' | 'verify'>('form');

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [showPass, setShowPass] = useState(false);

  // Verify step
  const [code, setCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [devCode, setDevCode] = useState('');

  const startCooldown = (secs: number) => {
    setResendCooldown(secs);
    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
  };

  const handleRegister = async () => {
    setError('');
    if (!fullName.trim() || fullName.trim().length < 2) { setError('Full name must be at least 2 characters.'); return; }
    if (!email.includes('@')) { setError('Enter a valid email address.'); return; }
    if (password.length < 12) { setError('Password must be at least 12 characters.'); return; }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (!terms) { setError('Please accept the terms and conditions.'); return; }

    setLoading(true);
    try {
      const res = await apiRegister({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        confirm_password: confirmPassword,
        accept_terms: true,
      });
      if (res.development_verification_code) setDevCode(res.development_verification_code);
      startCooldown(res.resend_after_seconds ?? 60);
      setStep('verify');
    } catch (e: any) {
      setError(e?.message ?? 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError('');
    if (code.length !== 6) { setError('Enter the 6-digit code from your email.'); return; }
    setLoading(true);
    try {
      const res = await apiVerifyEmail({ email: email.trim().toLowerCase(), code });
      await signIn(res);
      router.replace('/' as any);
    } catch (e: any) {
      setError(e?.message ?? 'Invalid or expired code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    try {
      const res = await apiResendVerification(email.trim().toLowerCase());
      if (res.development_verification_code) setDevCode(res.development_verification_code);
      startCooldown(res.resend_after_seconds ?? 60);
    } catch (e: any) {
      setError(e?.message ?? 'Could not resend code.');
    }
  };

  if (step === 'verify') {
    return (
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <View style={styles.logoRow}>
              <View style={styles.logoBox}><Text style={styles.logoText}>S</Text></View>
              <Text style={styles.appName}>SehatLink</Text>
            </View>
            <Text style={styles.title}>Verify Email</Text>
            <Text style={styles.subtitle}>Enter the 6-digit code sent to{'\n'}<Text style={{ fontWeight: '700', color: '#0D6EFD' }}>{email}</Text></Text>

            {devCode ? (
              <View style={styles.devBox}>
                <Text style={styles.devText}>🧪 Dev code: <Text style={{ fontWeight: '800' }}>{devCode}</Text></Text>
              </View>
            ) : null}

            {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

            <Text style={styles.label}>Verification Code</Text>
            <TextInput
              style={[styles.input, { letterSpacing: 8, fontSize: 22, textAlign: 'center', fontWeight: '700' }]}
              placeholder="000000"
              placeholderTextColor="#9CA3AF"
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
              keyboardType="number-pad"
              maxLength={6}
            />

            <TouchableOpacity style={styles.btn} onPress={handleVerify} disabled={loading} activeOpacity={0.85}>
              {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Verify & Continue</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={styles.resendBtn} onPress={handleResend} disabled={resendCooldown > 0}>
              <Text style={[styles.resendText, resendCooldown > 0 && { color: '#9CA3AF' }]}>
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend Code'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setStep('form')} style={{ alignSelf: 'center', marginTop: 8 }}>
              <Text style={styles.forgotText}>← Back to registration</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

          <View style={styles.logoRow}>
            <View style={styles.logoBox}><Text style={styles.logoText}>S</Text></View>
            <Text style={styles.appName}>SehatLink</Text>
          </View>

          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join SehatLink for free</Text>

          {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

          <Text style={styles.label}>Full Name</Text>
          <TextInput style={styles.input} placeholder="Your full name" placeholderTextColor="#9CA3AF" value={fullName} onChangeText={setFullName} autoCapitalize="words" />

          <Text style={styles.label}>Email</Text>
          <TextInput style={styles.input} placeholder="your@email.com" placeholderTextColor="#9CA3AF" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />

          <Text style={styles.label}>Phone <Text style={styles.hint}>(Pakistani mobile: 03XX XXXXXXX)</Text></Text>
          <TextInput style={styles.input} placeholder="03001234567" placeholderTextColor="#9CA3AF" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          <Text style={styles.label}>Password <Text style={styles.hint}>(min 12 characters)</Text></Text>
          <View style={styles.passRow}>
            <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} placeholder="Create a strong password" placeholderTextColor="#9CA3AF" value={password} onChangeText={setPassword} secureTextEntry={!showPass} autoCapitalize="none" />
            <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPass(!showPass)}>
              <Text style={styles.eyeText}>{showPass ? '🙈' : '👁️'}</Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 16 }} />

          <Text style={styles.label}>Confirm Password</Text>
          <TextInput style={styles.input} placeholder="Repeat your password" placeholderTextColor="#9CA3AF" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPass} autoCapitalize="none" />

          {/* Terms */}
          <TouchableOpacity style={styles.termsRow} onPress={() => setTerms(!terms)} activeOpacity={0.7}>
            <View style={[styles.checkbox, terms && styles.checkboxActive]}>
              {terms && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.termsText}>I accept the Terms & Conditions</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Create Account</Text>}
          </TouchableOpacity>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/login' as any)}>
              <Text style={styles.registerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  container: { padding: 24, paddingTop: 40 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 32 },
  logoBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#0D6EFD', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 24, fontWeight: '800', color: '#FFF' },
  appName: { fontSize: 24, fontWeight: '800', color: '#1A1A2E' },
  title: { fontSize: 28, fontWeight: '800', color: '#1A1A2E', marginBottom: 6 },
  subtitle: { fontSize: 15, color: '#6B7280', marginBottom: 24 },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FCA5A5' },
  errorText: { fontSize: 13, color: '#DC2626', fontWeight: '500' },
  devBox: { backgroundColor: '#FEF3C7', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FDE68A' },
  devText: { fontSize: 13, color: '#92400E' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  hint: { fontSize: 11, color: '#9CA3AF', fontWeight: '400' },
  input: { backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: '#1A1A2E', borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16 },
  passRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: { padding: 8 },
  eyeText: { fontSize: 20 },
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#D1D5DB', alignItems: 'center', justifyContent: 'center' },
  checkboxActive: { backgroundColor: '#0D6EFD', borderColor: '#0D6EFD' },
  checkmark: { color: '#FFF', fontSize: 13, fontWeight: '800' },
  termsText: { fontSize: 14, color: '#374151', flex: 1 },
  btn: { backgroundColor: '#0D6EFD', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginBottom: 24, shadowColor: '#0D6EFD', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8, elevation: 4 },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  registerRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  registerText: { fontSize: 14, color: '#6B7280' },
  registerLink: { fontSize: 14, color: '#0D6EFD', fontWeight: '700' },
  resendBtn: { alignSelf: 'center', paddingVertical: 8, marginBottom: 8 },
  resendText: { fontSize: 14, color: '#0D6EFD', fontWeight: '600' },
  forgotText: { fontSize: 13, color: '#6B7280' },
});
