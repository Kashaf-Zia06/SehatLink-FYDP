import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, SafeAreaView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import SearchBar from '@/components/SearchBar';
import FacilityCard from '@/components/FacilityCard';
// import VoiceSearchButton from '@/components/VoiceSearchButton'; // Disabled for Expo Go
import { fetchFacilities, ApiFacility } from '@/services/api';

export default function SearchResultsScreen() {
  const { query } = useLocalSearchParams<{ query: string }>();
  const navigation = useNavigation();

  const [currentQuery, setCurrentQuery] = useState(query ?? '');
  const [results, setResults] = useState<ApiFacility[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchFacilities({ search: q.trim(), limit: 50 });
      setResults(res.data);
      setTotal(res.total);
      navigation.setOptions({ title: `"${q}"` });
    } catch (e) {
      setError('Could not connect to server. Is the backend running?');
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, [navigation]);

  useEffect(() => {
    if (currentQuery) doSearch(currentQuery);
  }, []);

  const handleSearch = (q: string) => {
    setCurrentQuery(q);
    doSearch(q);
  };

  const goToFacility = (id: string) =>
    router.push({ pathname: '/hospital/[id]', params: { id } });

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={results}
        keyExtractor={(item) => item.facility_id}
        renderItem={({ item }) => (
          <FacilityCard facility={item} onPress={() => goToFacility(item.facility_id)} />
        )}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
          <View style={styles.searchRow}>
              <View style={styles.searchFlex}>
                <SearchBar value={currentQuery} onSubmit={handleSearch} autoFocus={false} />
              </View>
              {/* Voice search disabled for Expo Go */}
            </View>
            {!loading && results.length > 0 && (
              <Text style={styles.resultCount}>
                {total} result{total !== 1 ? 's' : ''} for "{currentQuery}"
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#0D6EFD" />
              <Text style={styles.loadingText}>Searching...</Text>
            </View>
          ) : error ? (
            <View style={styles.center}>
              <Text style={styles.emptyIcon}>⚠️</Text>
              <Text style={styles.emptyTitle}>Connection Error</Text>
              <Text style={styles.emptySub}>{error}</Text>
            </View>
          ) : currentQuery ? (
            <View style={styles.center}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No results found</Text>
              <Text style={styles.emptySub}>
                No hospitals matched "{currentQuery}".{'\n'}
                Try Emergency, Cardiology, or a hospital name.
              </Text>
              <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                <Text style={styles.backBtnText}>← Go Back</Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  content: { paddingHorizontal: 20, paddingBottom: 40 },
  header: { paddingTop: 16, marginBottom: 16 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchFlex: { flex: 1 },
  resultCount: { fontSize: 13, color: '#6B7280', marginTop: 12 },
  center: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 32 },
  loadingText: { color: '#6B7280', fontSize: 14, marginTop: 12 },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A2E', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#6B7280', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  backBtn: { backgroundColor: '#0D6EFD', borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12 },
  backBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
