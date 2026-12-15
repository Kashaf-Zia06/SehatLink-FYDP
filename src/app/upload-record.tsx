import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  SafeAreaView, ScrollView, ActivityIndicator, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { useAuth } from '@/context/AuthContext';
import { apiUploadRecord } from '@/services/api';

const CATEGORIES = ['Lab Report', 'Prescription', 'X-Ray', 'MRI', 'CT Scan', 'Discharge Summary', 'Other'];

export default function UploadRecordScreen() {
  const { token } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [file, setFile] = useState<{ name: string; uri: string; mimeType: string; size?: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (asset.size && asset.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10 MB.');
        return;
      }
      setFile({ name: asset.name, uri: asset.uri, mimeType: asset.mimeType ?? 'application/octet-stream', size: asset.size });
      if (!title) setTitle(asset.name.replace(/\.[^.]+$/, ''));
      setError('');
    } catch (e) {
      setError('Could not pick file. Please try again.');
    }
  };

  const handleUpload = async () => {
    setError('');
    if (!title.trim()) { setError('Please enter a document title.'); return; }
    if (!file) { setError('Please select a file to upload.'); return; }
    if (!token) { setError('Please sign in to upload documents.'); return; }

    setLoading(true);
    try {
      const form = new FormData();
      form.append('file', { uri: file.uri, name: file.name, type: file.mimeType } as any);
      form.append('title', title.trim());
      if (category) form.append('category', category);

      await apiUploadRecord(form, token);
      Alert.alert('Success', 'Document uploaded successfully!', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (e: any) {
      setError(e?.message ?? 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Upload Document</Text>
            <View style={{ width: 60 }} />
          </View>

          {error ? <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View> : null}

          {/* File Picker */}
          <TouchableOpacity style={[styles.filePicker, file && styles.filePickerActive]} onPress={pickDocument} activeOpacity={0.85}>
            {file ? (
              <View style={styles.fileInfo}>
                <Text style={styles.fileIcon}>{file.mimeType?.includes('pdf') ? '📄' : '🖼️'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fileName} numberOfLines={1}>{file.name}</Text>
                  <Text style={styles.fileSize}>{file.size ? `${(file.size / 1024).toFixed(1)} KB` : ''}</Text>
                </View>
                <Text style={styles.changeText}>Change</Text>
              </View>
            ) : (
              <View style={styles.fileEmpty}>
                <Text style={styles.fileEmptyIcon}>📂</Text>
                <Text style={styles.fileEmptyTitle}>Select Document</Text>
                <Text style={styles.fileEmptyHint}>PDF, JPEG, PNG · Max 10 MB</Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Title */}
          <Text style={styles.label}>Document Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Blood Test Report"
            placeholderTextColor="#9CA3AF"
            value={title}
            onChangeText={setTitle}
            autoCapitalize="words"
          />

          {/* Category */}
          <Text style={styles.label}>Category</Text>
          <View style={styles.categoriesGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryChip, category === cat && styles.categoryChipActive]}
                onPress={() => setCategory(category === cat ? '' : cat)}
                activeOpacity={0.8}
              >
                <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Upload Button */}
          <TouchableOpacity
            style={[styles.uploadBtn, (!file || !title.trim()) && styles.uploadBtnDisabled]}
            onPress={handleUpload}
            disabled={loading || !file || !title.trim()}
            activeOpacity={0.85}
          >
            {loading ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <ActivityIndicator color="#FFF" />
                <Text style={styles.uploadBtnText}>Uploading...</Text>
              </View>
            ) : (
              <Text style={styles.uploadBtnText}>⬆️ Upload Document</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.securityNote}>🔒 Your documents are stored securely in Azure Blob Storage and are only accessible by you.</Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  container: { padding: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  backText: { fontSize: 15, color: '#0D6EFD', fontWeight: '600' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#1A1A2E' },
  errorBox: { backgroundColor: '#FEE2E2', borderRadius: 10, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#FCA5A5' },
  errorText: { fontSize: 13, color: '#DC2626' },
  filePicker: { backgroundColor: '#FFF', borderRadius: 16, borderWidth: 2, borderColor: '#E5E7EB', borderStyle: 'dashed', marginBottom: 20, overflow: 'hidden' },
  filePickerActive: { borderColor: '#0D6EFD', borderStyle: 'solid', backgroundColor: '#EFF6FF' },
  fileEmpty: { alignItems: 'center', paddingVertical: 36 },
  fileEmptyIcon: { fontSize: 44, marginBottom: 10 },
  fileEmptyTitle: { fontSize: 16, fontWeight: '700', color: '#374151', marginBottom: 4 },
  fileEmptyHint: { fontSize: 12, color: '#9CA3AF' },
  fileInfo: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  fileIcon: { fontSize: 32 },
  fileName: { fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  fileSize: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  changeText: { fontSize: 13, color: '#0D6EFD', fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 8 },
  input: { backgroundColor: '#FFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 13, fontSize: 15, color: '#1A1A2E', borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 20 },
  categoriesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 28 },
  categoryChip: { backgroundColor: '#FFF', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1.5, borderColor: '#E5E7EB' },
  categoryChipActive: { backgroundColor: '#0D6EFD', borderColor: '#0D6EFD' },
  categoryText: { fontSize: 13, color: '#374151', fontWeight: '600' },
  categoryTextActive: { color: '#FFF' },
  uploadBtn: { backgroundColor: '#0D6EFD', borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginBottom: 16, elevation: 4, shadowColor: '#0D6EFD', shadowOpacity: 0.3, shadowOffset: { width: 0, height: 4 }, shadowRadius: 8 },
  uploadBtnDisabled: { backgroundColor: '#93C5FD', elevation: 0 },
  uploadBtnText: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  securityNote: { fontSize: 12, color: '#6B7280', textAlign: 'center', lineHeight: 18 },
});
