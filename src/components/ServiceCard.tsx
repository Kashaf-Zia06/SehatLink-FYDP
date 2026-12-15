import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Service } from '@/types';

const SERVICE_ICONS: Record<string, string> = {
  Emergency: '🚨',
  MRI: '🧲',
  'CT Scan': '💿',
  Laboratory: '🧪',
  ICU: '🏥',
  Vaccination: '💉',
  Ultrasound: '📡',
  'X-Ray': '🦴',
};

interface Props {
  service: Service;
}

export default function ServiceCard({ service }: Props) {
  const icon = SERVICE_ICONS[service.name] ?? '⚕️';
  return (
    <View style={[styles.card, !service.available && styles.cardUnavailable]}>
      <View style={styles.topRow}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{service.name}</Text>
          <View style={[styles.badge, service.available ? styles.badgeAvail : styles.badgeUnavail]}>
            <Text style={[styles.badgeText, service.available ? styles.badgeTextAvail : styles.badgeTextUnavail]}>
              {service.available ? 'Available' : 'Unavailable'}
            </Text>
          </View>
        </View>
      </View>

      {service.available && (
        <View style={styles.details}>
          {service.approximateCharges && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Charges</Text>
              <Text style={styles.detailValue}>{service.approximateCharges}</Text>
            </View>
          )}
          {service.timing && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Timing</Text>
              <Text style={styles.detailValue}>{service.timing}</Text>
            </View>
          )}
          {service.reportTurnaroundTime && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Report Ready</Text>
              <Text style={styles.detailValue}>{service.reportTurnaroundTime}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 6,
    elevation: 2,
  },
  cardUnavailable: {
    opacity: 0.55,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 24,
    marginRight: 12,
  },
  titleBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  badge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeAvail: {
    backgroundColor: '#D1FAE5',
  },
  badgeUnavail: {
    backgroundColor: '#FEE2E2',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  badgeTextAvail: {
    color: '#059669',
  },
  badgeTextUnavail: {
    color: '#DC2626',
  },
  details: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 12,
    color: '#374151',
    fontWeight: '600',
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
});
