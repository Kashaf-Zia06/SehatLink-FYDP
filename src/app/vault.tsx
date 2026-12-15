import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, SafeAreaView,
  TouchableOpacity, ActivityIndicator, Alert, RefreshControl,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { apiGetRecords, apiDeleteRecord, MedicalRecord } from '@/services/api';

function formatDate(iso: string) {
  try { return new Date(iso).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return iso; }
}

function formatSize(bytes: number | null) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const CATEGORY_ICONS: Record<string, string> = {
  'Lab Report': '🧪',
  'Prescription': '💊',
  'X-Ray': '🦴',
  'MRI': '🧲',
  'CT Scan': '💿',
  'Discharge Summary': '🏥',
  'Other': '📄',
};

export default function VaultScreen() {
  const { user, token, signOut } = useAuth();
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadRecords = useCallback(async () => {
    if (!token) { setLoading(false); return; }
    setError('');
    try {
      const res = await apiGetRecords(token);
      setRecords(res.data ?? []);
    } catch (e: any) {
      setError(e?.message ?? 'Could not load records.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useFocusEffect(useCallback(() => { loadRecords(); }, [loadRecords]));

  const handleDelete = (record: MedicalRecord) => {
    Alert.alert(
      'Delete Record',
      `Delete "${record.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            try {
              await apiDeleteRecord(record.record_id, token!);
              setRecords((prev) => prev.filter((r) => r.record_id !== record.record_id));
            } catch (e: any) {
              Alert.alert('Error', e?.message ?? 'Could not delete record.');
            }
          },
        },
      ]
    );
  };

  if (!user || !token) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.authPrompt}>
          <Text style={styles.authIcon}>🔒</Text>
          <Text style={styles.authTitle}>Sign in Required</Text>
          <Text style={styles.authSub}>Create an account or sign in to access your Medical Vault.</Text>
          <TouchableOpacity style={styles.authBtn} onPress={() => router.push('/login' as any)}>
            <Text style={styles.authBtnText}>Sign In</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.authBtnOutline} onPress={() => router.push('/register' as any)}>
            <Text style={styles.authBtnOutlineText}>Create Account</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Medical Vault 🗂️</Text>
          <Text style={styles.headerSub}>Hi, {user.full_name.split(' ')[0]}</Text>
        </View>
        <TouchableOpacity style={styles.signOutBtn} onPress={() => Alert.alert('Sign Out', 'Are you sure?', [{ text: 'Cancel' }, { text: 'Sign Out', style: 'destructive', onPress: signOut }])}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={records}
        keyExtractor={(item) => String(item.record_id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadRecords(); }} />}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            {error ? <View style={styles.errorBox}><Text style={styles.errorText}>⚠️ {error}</Text></View> : null}
            {loading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color="#0D6EFD" />
                <Text style={styles.loadingText}>Loading records...</Text>
              </View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyTitle}>No Records Yet</Text>
              <Text style={styles.emptySub}>Upload your medical documents to keep them safe and accessible.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardLeft}>
              <Text style={styles.cardIcon}>{CATEGORY_ICONS[item.category ?? ''] ?? '📄'}</Text>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                {item.category ? <Text style={styles.cardCategory}>{item.category}</Text> : null}
                <Text style={styles.cardMeta}>
                  {formatDate(item.created_at)}
                  {item.file_size_bytes ? `  ·  ${formatSize(item.file_size_bytes)}` : ''}
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item)}>
              <Text style={styles.deleteText}>🗑</Text>
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Upload FAB */}
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/upload-record' as any)} activeOpacity={0.85}>
        <Text style={styles.fabText}>+ Upload Document</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#F3F4F6' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#1A1A2E' },
  headerSub: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  signOutBtn: { backgroundColor: '#FEE2E2', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  signOutText: { fontSize: 12, color: '#DC2626', fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 100 },
  errorBox: { backgroundColor: '#FFF3CD', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FBBF24' },
  errorText: { fontSize: 13, color: '#92400E' },
  loadingBox: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  loadingText: { color: '#6B7280', fontSize: 14 },
  emptyBox: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 32 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A2E', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  cardIcon: { fontSize: 28, marginRight: 12 },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#1A1A2E' },
  cardCategory: { fontSize: 12, color: '#0D6EFD', fontWeight: '600', marginTop: 2 },
  cardMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 3 },
  deleteBtn: { padding: 8 },
  deleteText: { fontSize: 20 },
  fab: { position: 'absolute', bottom: 24, left: 20, right: 20, backgroundColor: '#0D6EFD', borderRadius: 14, paddingVertical: 15, alignItems: 'center', shadowColor: '#0D6EFD', shadowOpacity: 0.4, shadowOffset: { width: 0, height: 4 }, shadowRadius: 10, elevation: 6 },
  fabText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  authPrompt: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  authIcon: { fontSize: 56, marginBottom: 16 },
  authTitle: { fontSize: 24, fontWeight: '800', color: '#1A1A2E', marginBottom: 8 },
  authSub: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  authBtn: { width: '100%', backgroundColor: '#0D6EFD', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginBottom: 12, elevation: 4 },
  authBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  authBtnOutline: { width: '100%', backgroundColor: '#FFF', borderRadius: 14, paddingVertical: 14, alignItems: 'center', borderWidth: 2, borderColor: '#0D6EFD' },
  authBtnOutlineText: { color: '#0D6EFD', fontSize: 15, fontWeight: '700' },
});
