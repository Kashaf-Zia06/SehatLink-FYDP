import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Hospital } from '@/types';

interface Props {
  hospital: Hospital;
  onPress: () => void;
  compact?: boolean;
}

function StarRating({ rating }: { rating: number }) {
  // rating === 0 means no rating data is available yet.
  if (rating <= 0) {
    return (
      <Text style={{ color: '#9CA3AF', fontSize: 12, fontStyle: 'italic' }}>
        New · No ratings yet
      </Text>
    );
  }
  const full = Math.floor(rating);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
      <Text style={{ color: '#F59E0B', fontSize: 13 }}>{'★'.repeat(full)}{'☆'.repeat(5 - full)}</Text>
      <Text style={{ color: '#6B7280', fontSize: 12, marginLeft: 4 }}>{rating.toFixed(1)}</Text>
    </View>
  );
}

export default function HospitalCard({ hospital, onPress, compact = false }: Props) {
  return (
    <TouchableOpacity style={[styles.card, compact && styles.compactCard]} onPress={onPress} activeOpacity={0.85}>
      {/* Header row */}
      <View style={styles.headerRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{hospital.name.charAt(0)}</Text>
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name} numberOfLines={1}>{hospital.name}</Text>
          <Text style={styles.branch} numberOfLines={1}>{hospital.branch} · {hospital.area}</Text>
        </View>
        {hospital.emergencyAvailable && (
          <View style={styles.emergencyBadge}>
            <Text style={styles.emergencyText}>24/7 ER</Text>
          </View>
        )}
      </View>

      {/* Rating & hours */}
      <View style={styles.metaRow}>
        <StarRating rating={hospital.rating} />
        <Text style={styles.hours}>{hospital.openingHours}</Text>
      </View>

      {/* Service chips — top 4 */}
      {!compact && (
        <View style={styles.chipsRow}>
          {hospital.services.slice(0, 4).map((s) => (
            <View key={s.id} style={[styles.chip, !s.available && styles.chipUnavailable]}>
              <Text style={[styles.chipText, !s.available && styles.chipTextUnavailable]}>{s.name}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Footer */}
      <View style={styles.footerRow}>
        {hospital.availableBeds > 0 ? (
          <Text style={styles.beds}>
            🛏 {hospital.availableBeds} beds available
            {hospital.icuBeds > 0 ? `  ·  🏥 ${hospital.icuBeds} ICU` : ''}
          </Text>
        ) : (
          <Text style={styles.beds}>🛏 Bed availability: contact hospital</Text>
        )}
        <View style={styles.detailsBtn}>
          <Text style={styles.detailsBtnText}>View Details →</Text>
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
  compactCard: {
    width: 240,
    marginRight: 12,
    marginBottom: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0D6EFD',
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A2E',
    letterSpacing: -0.2,
  },
  branch: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  emergencyBadge: {
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  emergencyText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  hours: {
    fontSize: 12,
    color: '#6B7280',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  chip: {
    backgroundColor: '#EFF6FF',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  chipUnavailable: {
    backgroundColor: '#F3F4F6',
  },
  chipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#0D6EFD',
  },
  chipTextUnavailable: {
    color: '#9CA3AF',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  beds: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
  },
  detailsBtn: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  detailsBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0D6EFD',
  },
});
