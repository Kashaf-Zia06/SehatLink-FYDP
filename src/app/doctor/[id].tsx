import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { fetchDoctorById } from '@/services/api';

const AVATAR_COLORS = ['#0D6EFD', '#7C3AED', '#059669', '#DC2626', '#D97706', '#0891B2'];

function getColor(name: string): string {
  const idx = Math.abs((name.charCodeAt(0) || 0)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx] ?? AVATAR_COLORS[0];
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not available'}</Text>
    </View>
  );
}

export default function DoctorDetailsScreen() {
  const { id, hospitalId } = useLocalSearchParams<{ id: string; hospitalId: string }>();
  const navigation = useNavigation();

  const [doctor, setDoctor] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchDoctorById(Number(id))
      .then((res) => {
        setDoctor(res.data);
        navigation.setOptions({ title: res.data.doctor_name });
      })
      .catch(() => setError('Could not load doctor details.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0D6EFD" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !doctor) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={{ fontSize: 16, color: '#6B7280' }}>{error ?? 'Doctor not found.'}</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const initials = ((doctor.doctor_name?.[0] ?? 'D') + (doctor.doctor_name?.split(' ')?.[1]?.[0] ?? 'R')).toUpperCase();
  const color = getColor(doctor.doctor_name ?? '');

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Profile Hero */}
        <View style={styles.profileCard}>
          <View style={[styles.avatar, { backgroundColor: color + '18' }]}>
            <Text style={[styles.avatarText, { color }]}>{initials}</Text>
          </View>
          <Text style={styles.doctorName}>{doctor.doctor_name}</Text>
          <View style={[styles.specBadge, { backgroundColor: color + '18' }]}>
            <Text style={[styles.specText, { color }]}>{doctor.specialty_name ?? 'General Physician'}</Text>
          </View>
          <Text style={styles.hospitalName}>📍 {doctor.facility_name}</Text>
          <Text style={styles.hospitalArea}>{doctor.area ?? 'Karachi'}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: '#0D6EFD' }]}>
              {doctor.experience_years ?? 'N/A'}
            </Text>
            <Text style={styles.statLabel}>Years Exp.</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: '#059669' }]}>
              {doctor.consultation_fee ? `PKR ${Number(doctor.consultation_fee).toLocaleString()}` : 'N/A'}
            </Text>
            <Text style={styles.statLabel}>Consultation Fee</Text>
          </View>
        </View>

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Availability</Text>
          <View style={styles.infoCard}>
            <InfoRow label="🕐 OPD Days" value={doctor.opd_days ?? ''} />
            <InfoRow label="⏰ Timings" value={doctor.opd_timings ?? ''} />
            <InfoRow label="🏥 Hospital" value={doctor.facility_name ?? ''} />
            <InfoRow label="📍 Address" value={doctor.facility_address ?? doctor.area ?? ''} />
            <InfoRow label="📞 Phone" value={doctor.facility_phone ?? ''} />
            {doctor.qualification ? <InfoRow label="🎓 Qualification" value={doctor.qualification} /> : null}
          </View>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <View style={styles.infoCard}>
            <Text style={styles.aboutText}>
              {doctor.doctor_name} is a {doctor.specialty_name ?? 'General Physician'} at {doctor.facility_name}.
              {doctor.experience_years ? ` ${doctor.experience_years} years of clinical experience.` : ''}
              {' '}Contact the hospital for appointment details.
            </Text>
          </View>
        </View>

        {/* Booking */}
        <View style={styles.bookingCard}>
          <Text style={styles.bookingTitle}>📅 Book an Appointment</Text>
          <Text style={styles.bookingText}>
            Contact {doctor.facility_name} directly to schedule a consultation.
          </Text>
          <TouchableOpacity
            style={styles.hospitalBtn}
            onPress={() => router.push({ pathname: '/hospital/[id]', params: { id: doctor.facility_id } })}
          >
            <Text style={styles.hospitalBtnText}>View Hospital →</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F9FC' },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  loadingText: { color: '#6B7280', fontSize: 14 },
  backBtn: { backgroundColor: '#0D6EFD', borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12 },
  backBtnText: { color: '#FFF', fontWeight: '700' },

  profileCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 3 },
  avatar: { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  avatarText: { fontSize: 30, fontWeight: '800' },
  doctorName: { fontSize: 22, fontWeight: '800', color: '#1A1A2E', letterSpacing: -0.4, textAlign: 'center' },
  specBadge: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5, marginTop: 8 },
  specText: { fontSize: 14, fontWeight: '700' },
  hospitalName: { fontSize: 13, color: '#6B7280', marginTop: 10, textAlign: 'center' },
  hospitalArea: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },

  statsRow: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 14, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 1 }, shadowRadius: 6, elevation: 2 },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, color: '#6B7280', marginTop: 3, textAlign: 'center' },
  statDivider: { width: 1, backgroundColor: '#F3F4F6' },

  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1A1A2E', marginBottom: 10, letterSpacing: -0.3 },
  infoCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 1 }, shadowRadius: 6, elevation: 2, gap: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start' },
  infoLabel: { fontSize: 13, color: '#6B7280', width: 110 },
  infoValue: { flex: 1, fontSize: 13, color: '#1A1A2E', fontWeight: '500' },
  aboutText: { fontSize: 14, color: '#374151', lineHeight: 22 },

  bookingCard: { backgroundColor: '#F0FDF4', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#BBF7D0' },
  bookingTitle: { fontSize: 15, fontWeight: '700', color: '#059669', marginBottom: 6 },
  bookingText: { fontSize: 13, color: '#374151', lineHeight: 20, marginBottom: 12 },
  hospitalBtn: { backgroundColor: '#059669', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 16, alignSelf: 'flex-start' },
  hospitalBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
});
