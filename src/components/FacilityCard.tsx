import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ApiFacility } from '@/services/api';

interface Props {
  facility: ApiFacility;
  onPress: () => void;
  compact?: boolean;
}

export default function FacilityCard({ facility, onPress, compact = false }: Props) {
  const hasEmergency = !!(facility.published_emergency && facility.published_emergency.trim().length > 0);
  const initial = (facility.facility_name ?? '?').charAt(0).toUpperCase();

  return (
    <TouchableOpacity style={[styles.card, compact && styles.compactCard]} onPress={onPress} activeOpacity={0.85}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name} numberOfLines={2}>{facility.facility_name}</Text>
          <Text style={styles.meta} numberOfLines={1}>
            {[facility.area, facility.city].filter(Boolean).join(' · ') || 'Karachi'}
          </Text>
        </View>
        {hasEmergency && (
          <View style={styles.erBadge}>
            <Text style={styles.erText}>24/7 ER</Text>
          </View>
        )}
      </View>

      {/* Type & Ownership */}
      {!compact && (
        <View style={styles.chipsRow}>
          {facility.facility_type ? (
            <View style={styles.chip}>
              <Text style={styles.chipText}>{facility.facility_type}</Text>
            </View>
          ) : null}
          {facility.ownership ? (
            <View style={[styles.chip, styles.chipGreen]}>
              <Text style={[styles.chipText, styles.chipTextGreen]}>{facility.ownership}</Text>
            </View>
          ) : null}
          {facility.distance_km !== undefined ? (
            <View style={[styles.chip, styles.chipBlue]}>
              <Text style={[styles.chipText, styles.chipTextBlue]}>📍 {facility.distance_km} km</Text>
            </View>
          ) : null}
        </View>
      )}

      {/* Stats */}
      <View style={styles.footerRow}>
        <View style={styles.stats}>
          {facility.total_doctors > 0 && (
            <Text style={styles.statText}>👨‍⚕️ {facility.total_doctors} doctors</Text>
          )}
          {facility.total_specialties > 0 && (
            <Text style={styles.statText}>🏷 {facility.total_specialties} specialties</Text>
          )}
        </View>
        <View style={styles.detailsBtn}>
          <Text style={styles.detailsBtnText}>View →</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 3,
  },
  compactCard: { width: 240, marginRight: 12, marginBottom: 0 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  avatar: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  avatarText: { fontSize: 20, fontWeight: '700', color: '#0D6EFD' },
  headerInfo: { flex: 1 },
  name: { fontSize: 15, fontWeight: '700', color: '#1A1A2E', letterSpacing: -0.2 },
  meta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  erBadge: { backgroundColor: '#FEE2E2', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 6 },
  erText: { fontSize: 11, fontWeight: '700', color: '#DC2626' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chip: { backgroundColor: '#EFF6FF', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 },
  chipGreen: { backgroundColor: '#D1FAE5' },
  chipBlue: { backgroundColor: '#E0F2FE' },
  chipText: { fontSize: 11, fontWeight: '600', color: '#0D6EFD' },
  chipTextGreen: { color: '#059669' },
  chipTextBlue: { color: '#0369A1' },
  footerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  stats: { flexDirection: 'row', gap: 10, flex: 1 },
  statText: { fontSize: 11, color: '#6B7280' },
  detailsBtn: { backgroundColor: '#EFF6FF', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  detailsBtnText: { fontSize: 12, fontWeight: '700', color: '#0D6EFD' },
});
