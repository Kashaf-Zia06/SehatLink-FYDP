import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, SafeAreaView,
  TouchableOpacity, Linking, ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import {
  fetchFacilityById, fetchFacilitySpecialties, fetchFacilityServices,
  fetchFacilityOperationalInfo, fetchDoctors,
  ApiFacility, ApiSpecialty, ApiService, ApiOperationalInfo, ApiDoctor,
} from '@/services/api';
import SectionHeader from '@/components/SectionHeader';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || 'Not available'}</Text>
    </View>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const STATUS_COLORS: Record<string, string> = {
  Available: '#059669',
  Limited: '#D97706',
  'Under Pressure': '#DC2626',
  Unavailable: '#6B7280',
  Unknown: '#9CA3AF',
};

export default function HospitalDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const navigation = useNavigation();

  const [facility, setFacility] = useState<ApiFacility | null>(null);
  const [specialties, setSpecialties] = useState<ApiSpecialty[]>([]);
  const [services, setServices] = useState<ApiService[]>([]);
  const [operational, setOperational] = useState<ApiOperationalInfo[]>([]);
  const [doctors, setDoctors] = useState<ApiDoctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetchFacilityById(id),
      fetchFacilitySpecialties(id),
      fetchFacilityServices(id),
      fetchFacilityOperationalInfo(id),
      fetchDoctors({ facility_id: id, limit: 10 }),
    ])
      .then(([fac, specs, svcs, ops, docs]) => {
        setFacility(fac.data);
        setSpecialties(specs.data);
        setServices(svcs.data);
        setOperational(ops.data);
        setDoctors(docs.data);
        navigation.setOptions({ title: fac.data.facility_name });
      })
      .catch(() => setError('Could not load facility details.'))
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

  if (error || !facility) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={{ fontSize: 16, color: '#6B7280' }}>{error ?? 'Facility not found.'}</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const hasEmergency = !!(facility.published_emergency && facility.published_emergency.trim().length > 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Hero ── */}
        <View style={styles.heroBanner}>
          <View style={styles.heroAvatar}>
            <Text style={styles.heroAvatarText}>{facility.facility_name.charAt(0)}</Text>
          </View>
          <View style={styles.heroInfo}>
            <Text style={styles.heroName}>{facility.facility_name}</Text>
            <Text style={styles.heroBranch}>
              {[facility.area, facility.city].filter(Boolean).join(' · ') || 'Karachi'}
            </Text>
            <View style={styles.heroMetaRow}>
              {facility.facility_type ? (
                <View style={styles.typeBadge}>
                  <Text style={styles.typeBadgeText}>{facility.facility_type}</Text>
                </View>
              ) : null}
              {hasEmergency && (
                <View style={styles.erBadge}>
                  <Text style={styles.erBadgeText}>🚨 24/7 ER</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* ── Stats ── */}
        <View style={styles.statsRow}>
          <StatBox label="Doctors" value={facility.total_doctors > 0 ? String(facility.total_doctors) : 'N/A'} color="#0D6EFD" />
          <View style={styles.statDivider} />
          <StatBox label="Specialties" value={facility.total_specialties > 0 ? String(facility.total_specialties) : 'N/A'} color="#059669" />
          <View style={styles.statDivider} />
          <StatBox label="Services" value={facility.total_services > 0 ? String(facility.total_services) : 'N/A'} color="#D97706" />
        </View>

        {/* ── Info ── */}
        <View style={styles.section}>
          <SectionHeader title="Information" />
          <View style={styles.infoCard}>
            <InfoRow label="📍 Address" value={facility.address ?? ''} />
            <InfoRow label="🏘 Area" value={[facility.area, facility.district, facility.city].filter(Boolean).join(', ')} />
            <InfoRow label="📞 Phone" value={facility.phone ?? ''} />
            <InfoRow label="🕐 Timings" value={facility.published_timings ?? ''} />
            <InfoRow label="🏷 Type" value={facility.facility_type ?? ''} />
            <InfoRow label="🏛 Ownership" value={facility.ownership ?? ''} />
            {facility.published_emergency ? (
              <InfoRow label="🚨 Emergency" value={facility.published_emergency} />
            ) : null}
            {facility.website ? (
              <TouchableOpacity
                style={styles.websiteRow}
                onPress={() => facility.website && Linking.openURL(facility.website)}
              >
                <Text style={styles.websiteLabel}>🌐 Website</Text>
                <Text style={styles.websiteValue}>Visit official site →</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {/* ── Operational Status ── */}
        {operational.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title="Operational Status" />
            {operational.map((op) => (
              <View key={op.operational_id} style={styles.opCard}>
                <Text style={styles.opService}>{op.service_name ?? 'General'}</Text>
                <View style={[styles.opBadge, { backgroundColor: (STATUS_COLORS[op.operational_status] ?? '#9CA3AF') + '20' }]}>
                  <Text style={[styles.opStatus, { color: STATUS_COLORS[op.operational_status] ?? '#9CA3AF' }]}>
                    {op.operational_status}
                  </Text>
                </View>
                {op.available_capacity != null && (
                  <Text style={styles.opCapacity}>
                    {op.available_capacity}/{op.total_capacity ?? '?'} available
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ── Specialties ── */}
        {specialties.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title={`Specialties (${specialties.length})`} />
            <View style={styles.tagsWrap}>
              {specialties.map((s) => (
                <View key={s.specialty_id} style={styles.tag}>
                  <Text style={styles.tagText}>{s.specialty_name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── Services ── */}
        {services.length > 0 && (
          <View style={styles.section}>
            <SectionHeader title={`Services (${services.length})`} />
            <View style={styles.tagsWrap}>
              {services.map((s) => (
                <View key={s.service_id} style={[styles.tag, styles.tagGreen]}>
                  <Text style={[styles.tagText, styles.tagTextGreen]}>{s.service_name}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* ── Doctors ── */}
        <View style={styles.section}>
          <SectionHeader title={`Doctors (${doctors.length > 0 ? doctors.length : facility.total_doctors})`} />
          {doctors.length > 0 ? (
            doctors.map((doc) => (
              <TouchableOpacity
                key={doc.doctor_id}
                style={styles.doctorCard}
                onPress={() => router.push({ pathname: '/doctor/[id]', params: { id: String(doc.doctor_id), hospitalId: facility.facility_id } })}
                activeOpacity={0.85}
              >
                <View style={styles.docAvatar}>
                  <Text style={styles.docAvatarText}>{doc.doctor_name.charAt(0)}</Text>
                </View>
                <View style={styles.docInfo}>
                  <Text style={styles.docName}>{doc.doctor_name}</Text>
                  <Text style={styles.docSpec}>{doc.specialty_name ?? 'General Physician'}</Text>
                  {doc.opd_timings ? <Text style={styles.docMeta}>{doc.opd_timings}</Text> : null}
                  {doc.consultation_fee ? <Text style={styles.docFee}>PKR {doc.consultation_fee.toLocaleString()}</Text> : null}
                </View>
                <Text style={styles.arrow}>›</Text>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>👨‍⚕️</Text>
              <Text style={styles.emptyText}>Contact {facility.facility_name} directly for doctor information.</Text>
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
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  loadingText: { color: '#6B7280', fontSize: 14 },
  backBtn: { backgroundColor: '#0D6EFD', borderRadius: 10, paddingHorizontal: 20, paddingVertical: 12 },
  backBtnText: { color: '#FFF', fontWeight: '700' },

  heroBanner: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.06, shadowOffset: { width: 0, height: 2 }, shadowRadius: 8, elevation: 3 },
  heroAvatar: { width: 60, height: 60, borderRadius: 16, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  heroAvatarText: { fontSize: 28, fontWeight: '800', color: '#0D6EFD' },
  heroInfo: { flex: 1 },
  heroName: { fontSize: 17, fontWeight: '800', color: '#1A1A2E', letterSpacing: -0.3 },
  heroBranch: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 6, flexWrap: 'wrap' },
  typeBadge: { backgroundColor: '#EFF6FF', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  typeBadgeText: { fontSize: 11, fontWeight: '600', color: '#0D6EFD' },
  erBadge: { backgroundColor: '#FEE2E2', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  erBadgeText: { fontSize: 11, fontWeight: '700', color: '#DC2626' },

  statsRow: { flexDirection: 'row', backgroundColor: '#FFF', borderRadius: 14, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 1 }, shadowRadius: 6, elevation: 2 },
  statBox: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, color: '#6B7280', marginTop: 2, textAlign: 'center' },
  statDivider: { width: 1, backgroundColor: '#F3F4F6' },

  section: { marginBottom: 20 },
  infoCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 14, shadowColor: '#000', shadowOpacity: 0.04, shadowOffset: { width: 0, height: 1 }, shadowRadius: 6, elevation: 2, gap: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start' },
  infoLabel: { fontSize: 13, color: '#6B7280', width: 100 },
  infoValue: { flex: 1, fontSize: 13, color: '#1A1A2E', fontWeight: '500' },
  websiteRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, marginTop: 2, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
  websiteLabel: { fontSize: 13, color: '#6B7280' },
  websiteValue: { fontSize: 13, color: '#0D6EFD', fontWeight: '700' },

  opCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 10, padding: 12, marginBottom: 8, gap: 10, shadowColor: '#000', shadowOpacity: 0.03, shadowOffset: { width: 0, height: 1 }, shadowRadius: 4, elevation: 1 },
  opService: { flex: 1, fontSize: 13, color: '#1A1A2E', fontWeight: '600' },
  opBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  opStatus: { fontSize: 12, fontWeight: '700' },
  opCapacity: { fontSize: 11, color: '#6B7280' },

  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: '#EFF6FF', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  tagGreen: { backgroundColor: '#D1FAE5' },
  tagText: { fontSize: 12, fontWeight: '600', color: '#0D6EFD' },
  tagTextGreen: { color: '#059669' },

  doctorCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 14, padding: 14, marginBottom: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 2 }, shadowRadius: 6, elevation: 2 },
  docAvatar: { width: 46, height: 46, borderRadius: 12, backgroundColor: '#EFF6FF', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  docAvatarText: { fontSize: 18, fontWeight: '800', color: '#0D6EFD' },
  docInfo: { flex: 1 },
  docName: { fontSize: 15, fontWeight: '700', color: '#1A1A2E' },
  docSpec: { fontSize: 13, color: '#0D6EFD', fontWeight: '600', marginTop: 1 },
  docMeta: { fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  docFee: { fontSize: 12, color: '#059669', fontWeight: '600', marginTop: 2 },
  arrow: { fontSize: 22, color: '#D1D5DB' },

  emptyCard: { backgroundColor: '#FFF', borderRadius: 14, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', borderStyle: 'dashed' },
  emptyIcon: { fontSize: 32, marginBottom: 10 },
  emptyText: { fontSize: 13, color: '#6B7280', textAlign: 'center', lineHeight: 20 },
});
