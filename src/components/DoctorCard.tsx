import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Doctor } from '@/types';

interface Props {
  doctor: Doctor;
  hospitalName?: string;
  onPress: () => void;
}

const AVATAR_COLORS = ['#0D6EFD', '#7C3AED', '#059669', '#DC2626', '#D97706', '#0891B2'];

function getAvatarColor(initials: string): string {
  if (!initials || initials.length === 0) return AVATAR_COLORS[0];
  const idx = Math.abs(initials.charCodeAt(0)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx] ?? AVATAR_COLORS[0];
}

export default function DoctorCard({ doctor, hospitalName, onPress }: Props) {
  const avatarColor = getAvatarColor(doctor.imageInitials);
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.avatar, { backgroundColor: avatarColor + '18' }]}>
        <Text style={[styles.avatarText, { color: avatarColor }]}>{doctor.imageInitials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{doctor.name}</Text>
        <Text style={styles.spec}>{doctor.specialization}</Text>
        {hospitalName && <Text style={styles.hospital} numberOfLines={1}>{hospitalName}</Text>}
        <View style={styles.metaRow}>
          {doctor.experience > 0 ? (
            <>
              <Text style={styles.exp}>{doctor.experience} yrs exp</Text>
              <Text style={styles.dot}>·</Text>
            </>
          ) : null}
          {doctor.fee > 0 ? (
            <Text style={styles.fee}>PKR {doctor.fee.toLocaleString()}</Text>
          ) : (
            <Text style={styles.fee}>Fee: contact hospital</Text>
          )}
        </View>
        <Text style={styles.avail} numberOfLines={1}>{doctor.availability}</Text>
      </View>
      <View style={styles.arrow}>
        <Text style={styles.arrowText}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A2E',
    letterSpacing: -0.2,
  },
  spec: {
    fontSize: 13,
    color: '#0D6EFD',
    fontWeight: '600',
    marginTop: 1,
  },
  hospital: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  exp: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '500',
  },
  dot: {
    color: '#D1D5DB',
    fontSize: 12,
  },
  fee: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '600',
  },
  avail: {
    fontSize: 11,
    color: '#9CA3AF',
    marginTop: 3,
  },
  arrow: {
    paddingLeft: 8,
  },
  arrowText: {
    fontSize: 22,
    color: '#D1D5DB',
    fontWeight: '300',
  },
});
