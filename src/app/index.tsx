import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import * as Location from 'expo-location';
import SearchBar from '@/components/SearchBar';
import SectionHeader from '@/components/SectionHeader';
import FacilityCard from '@/components/FacilityCard';
// import VoiceSearchButton from '@/components/VoiceSearchButton'; // Disabled for Expo Go
import { useAuth } from '@/context/AuthContext';
import {
  fetchFacilities,
  fetchNearbyFacilities,
  ApiFacility,
} from '@/services/api';

const CATEGORIES = [
  { label: 'All Hospitals', icon: '🏥', query: 'hospital' },
  { label: 'Emergency', icon: '🚨', query: 'emergency' },
  { label: 'Laboratory', icon: '🧪', query: 'laboratory' },
  { label: 'Cardiology', icon: '❤️', query: 'cardiology' },
  { label: 'Eye Care', icon: '👁️', query: 'ophthalmology' },
  { label: 'Kidney Care', icon: '🫘', query: 'nephrology' },
  { label: 'Pediatrics', icon: '👶', query: 'pediatrics' },
  { label: 'Maternity', icon: '🤰', query: 'maternity' },
];

export default function HomeScreen() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState<ApiFacility[]>([]);
  const [nearby, setNearby] = useState<ApiFacility[]>([]);
  const [loading, setLoading] = useState(true);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadFeatured = useCallback(async () => {
    try {
      const res = await fetchFacilities({ limit: 6, sort: 'name' });
      setFeatured(res.data);
    } catch (e: any) {
      console.error('Failed to load facilities:', e?.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadNearby = useCallback(async () => {
    setLocationLoading(true);
    setLocationError(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError('Location permission denied. Enable it in settings.');
        setLocationLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const res = await fetchNearbyFacilities({
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
        radius: 10,
      });
      setNearby(res.data);
    } catch (e) {
      setLocationError('Could not get location. Please try again.');
      console.error('Location error:', e);
    } finally {
      setLocationLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeatured();
  }, [loadFeatured]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadFeatured();
    setRefreshing(false);
  }, [loadFeatured]);

  const handleSearch = (query: string) => {
    router.push({ pathname: '/search', params: { query } });
  };

  const handleCategory = (query: string) => {
    router.push({ pathname: '/search', params: { query } });
  };

  const handleFacilityPress = (id: string) => {
    router.push({ pathname: '/hospital/[id]', params: { id } });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>S</Text>
            </View>
            <View>
              <Text style={styles.brandName}>SehatLink</Text>
              <Text style={styles.brandTagline}>Healthcare Discovery</Text>
            </View>
          </View>
        </View>

        {/* ── Welcome ── */}
        <View style={styles.welcomeBlock}>
          <Text style={styles.welcomeTitle}>Find the right care,{'\n'}right when you need it.</Text>
          <Text style={styles.welcomeSub}>Search hospitals, doctors and services near you.</Text>
        </View>

        {/* ── Search bar ── */}
        <View style={styles.searchRow}>
          <View style={styles.searchFlex}>
            <SearchBar onSubmit={handleSearch} />
          </View>
          {/* Voice search disabled for Expo Go */}
        </View>

        {/* ── Medical Vault Banner ── */}
        <TouchableOpacity style={styles.vaultBanner} onPress={() => router.push('/vault' as any)} activeOpacity={0.85}>
          <View style={styles.vaultLeft}>
            <Text style={styles.vaultIcon}>🗂️</Text>
            <View>
              <Text style={styles.vaultTitle}>Medical Vault</Text>
              <Text style={styles.vaultSub}>{user ? `Welcome, ${user.full_name.split(' ')[0]}` : 'Store your medical documents securely'}</Text>
            </View>
          </View>
          <Text style={styles.vaultArrow}>›</Text>
        </TouchableOpacity>

        {/* ── Location Button ── */}
        <TouchableOpacity
          style={styles.locationBtn}
          onPress={loadNearby}
          activeOpacity={0.85}
          disabled={locationLoading}
        >
          {locationLoading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.locationBtnText}>📍 Use My Location — Find Nearby Hospitals</Text>
          )}
        </TouchableOpacity>

        {/* ── Location Error ── */}
        {locationError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>⚠️ {locationError}</Text>
          </View>
        ) : null}

        {/* ── Nearby Results ── */}
        {nearby.length > 0 && (
          <View style={styles.sectionBlock}>
            <SectionHeader
              title={`Nearby (${nearby.length})`}
              actionLabel="See All"
              onAction={() => handleCategory('hospital')}
            />
            {nearby.map((f) => (
              <FacilityCard
                key={f.facility_id}
                facility={f}
                onPress={() => handleFacilityPress(f.facility_id)}
              />
            ))}
          </View>
        )}

        {/* ── Quick Categories ── */}
        <SectionHeader title="Quick Search" />
        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.query}
          contentContainerStyle={styles.categoriesList}
          scrollEnabled
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.categoryChip}
              onPress={() => handleCategory(item.query)}
              activeOpacity={0.8}
            >
              <Text style={styles.categoryIcon}>{item.icon}</Text>
              <Text style={styles.categoryLabel}>{item.label}</Text>
            </TouchableOpacity>
          )}
        />

        {/* ── Featured Hospitals ── */}
        <View style={styles.sectionBlock}>
          <SectionHeader
            title="Healthcare Facilities"
            actionLabel="See All"
            onAction={() => handleCategory('hospital')}
          />
          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#0D6EFD" />
              <Text style={styles.loadingText}>Loading hospitals...</Text>
            </View>
          ) : featured.length > 0 ? (
            featured.map((f) => (
              <FacilityCard
                key={f.facility_id}
                facility={f}
                onPress={() => handleFacilityPress(f.facility_id)}
              />
            ))
          ) : (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ Could not load hospitals. Is the backend running?</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#0D6EFD', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
  brandName: { fontSize: 20, fontWeight: '800', color: '#1A1A2E', letterSpacing: -0.5 },
  brandTagline: { fontSize: 11, color: '#6B7280', fontWeight: '500', marginTop: 1 },
  welcomeBlock: { marginBottom: 20 },
  welcomeTitle: { fontSize: 26, fontWeight: '800', color: '#1A1A2E', letterSpacing: -0.6, lineHeight: 34 },
  welcomeSub: { fontSize: 14, color: '#6B7280', marginTop: 6, lineHeight: 20 },
  searchWrapper: { marginBottom: 12 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  searchFlex: { flex: 1 },
  locationBtn: {
    backgroundColor: '#059669',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#059669',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 4,
  },
  locationBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  errorBox: {
    backgroundColor: '#FFF3CD',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#FBBF24',
  },
  errorText: { fontSize: 13, color: '#92400E' },
  categoriesList: { paddingBottom: 24, gap: 10 },
  categoryChip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 4,
    elevation: 2,
    minWidth: 82,
  },
  categoryIcon: { fontSize: 24, marginBottom: 4 },
  categoryLabel: { fontSize: 11, fontWeight: '600', color: '#374151', textAlign: 'center' },
  sectionBlock: { marginTop: 4 },
  vaultBanner: { backgroundColor: '#1A1A2E', borderRadius: 14, padding: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  vaultLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  vaultIcon: { fontSize: 28 },
  vaultTitle: { fontSize: 15, fontWeight: '700', color: '#FFF' },
  vaultSub: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  vaultArrow: { fontSize: 24, color: '#6B7280' },
  loadingBox: { alignItems: 'center', paddingVertical: 40, gap: 12 },
  loadingText: { color: '#6B7280', fontSize: 14 },
});
