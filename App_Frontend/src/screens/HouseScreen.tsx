import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { MaterialIcons, MaterialCommunityIcons, FontAwesome6 } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { CivicHeader } from '../components/CivicHeader';
import { CivicDockNav } from '../components/CivicDockNav';
import { COLORS, SHADOWS } from '../constants/theme';
import { useMunicipalStore } from '../store/useMunicipalStore';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'House'>;
type HouseRouteProp = RouteProp<RootStackParamList, 'House'>;

export const HouseScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<HouseRouteProp>();
  const { households, activeHouseholdId } = useMunicipalStore();

  const currentHouseId = route.params?.householdId || activeHouseholdId || 'house-18';
  const house = households.find((h) => h.id === currentHouseId) || households[0];

  const handleCollect = () => {
    navigation.navigate('Cam', {
      householdId: house.id,
      actionType: 'COLLECT',
    });
  };

  const handleMarkAbsent = () => {
    navigation.navigate('Cam', {
      householdId: house.id,
      actionType: 'ABSENT',
    });
  };

  return (
    <View style={styles.container}>
      {/* Universal Top Civic Brand Header */}
      <CivicHeader variant="civicTeal" />

      {/* Online Status Bar & Time Bar */}
      <View style={styles.statusBarRow}>
        <View style={styles.onlineBadge}>
          <View style={styles.onlinePingDot} />
          <Text style={styles.onlineText}>Online • Sector 4</Text>
        </View>
        <View style={styles.dateBadge}>
          <MaterialIcons name="schedule" size={13} color={COLORS.terracottaDeep} />
          <Text style={styles.dateText}>25/09/2026 IST</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollViewport}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Authoritative Municipal Route Docket Strip */}
        <View style={styles.routeDocketStrip}>
          <View style={styles.routeDocketLeft}>
            <View style={styles.routeIconBox}>
              <FontAwesome6 name="route" size={11} color="#FFFFFF" />
            </View>
            <Text style={styles.routeDocketTitle}>
              Household 18 of 44 <Text style={styles.routeDocketDot}>•</Text> Ward 28
            </Text>
          </View>
          <View style={styles.routeGridPill}>
            <Text style={styles.routeGridText}>Sector 4 Grid</Text>
          </View>
        </View>

        {/* Civic Gazette & Audit Edition Verification Card */}
        <View style={styles.householdDataCard}>
          {/* Header Ribbon */}
          <View style={styles.cardHeaderRibbon}>
            <View style={styles.ribbonLeft}>
              <View style={styles.badgeRow}>
                <View style={styles.targetLocationBadge}>
                  <Text style={styles.targetLocationText}>VERIFIED TARGET LOCATION</Text>
                </View>
                <View style={styles.auditVerifiedBadge}>
                  <FontAwesome6 name="certificate" size={9} color={COLORS.academicTeal} />
                  <Text style={styles.auditVerifiedText}>STATE AUDIT VERIFIED</Text>
                </View>
              </View>

              <View style={styles.houseTitleRow}>
                <Text style={styles.houseNumberHeading}>{house.houseNumber}</Text>
                <Text style={styles.houseRegCode}>{house.regNumber}</Text>
              </View>
            </View>

            <View style={styles.houseIconContainer}>
              <FontAwesome6 name="house-chimney" size={18} color={COLORS.academicTeal} />
            </View>
          </View>

          {/* Key-Value Specifications List */}
          <View style={styles.specsList}>
            {/* UID */}
            <View style={styles.specRow}>
              <Text style={styles.specKey}>UID :-</Text>
              <View style={styles.specValueRow}>
                <Text style={styles.uidPill}>{house.uid}</Text>
                <View style={styles.activeTag}>
                  <MaterialIcons name="check" size={10} color="#047857" />
                  <Text style={styles.activeTagText}>Active</Text>
                </View>
              </View>
            </View>

            {/* ZONE */}
            <View style={styles.specRow}>
              <Text style={styles.specKey}>ZONE :-</Text>
              <Text style={styles.specValueBold}>{house.zone}</Text>
            </View>

            {/* ADDRESS */}
            <View style={styles.specAddressBlock}>
              <Text style={styles.specKey}>ADDRESS :-</Text>
              <View style={styles.addressBox}>
                <Text style={styles.addressText}>{house.address}</Text>
              </View>
            </View>

            {/* CENTRE NAME */}
            <View style={styles.specRow}>
              <Text style={styles.specKey}>CENTRE NAME :-</Text>
              <Text style={styles.specValueBold}>{house.centreName}</Text>
            </View>

            {/* CENTRE CODE */}
            <View style={styles.specRow}>
              <Text style={styles.specKey}>CENTRE CODE :-</Text>
              <Text style={styles.specValueBold}>
                {house.centreName} <Text style={styles.centreCodeParen}>({house.centreCode})</Text>
              </Text>
            </View>

            {/* AVERAGE WASTE */}
            <View style={styles.specRow}>
              <Text style={styles.specKey}>AVERAGE WASTE :-</Text>
              <Text style={styles.specValueBold}>{house.avgWasteKg} kgs / per day</Text>
            </View>

            {/* Green Compliance Rate Card Banner */}
            <View style={styles.complianceCard}>
              <View style={styles.complianceLeft}>
                <FontAwesome6 name="recycle" size={14} color="#059669" />
                <Text style={styles.complianceLabel}>Compliance Rate</Text>
              </View>
              <View style={styles.compliancePill}>
                <Text style={styles.compliancePillText}>
                  {house.complianceRate}% Segregated
                </Text>
              </View>
            </View>
          </View>

          {/* Official Civic Footer / Geofence Accuracy Stamp */}
          <View style={styles.cardFooterGeofence}>
            <View style={styles.geofenceLeft}>
              <FontAwesome6 name="shield-halved" size={10} color={COLORS.academicTeal} />
              <Text style={styles.geofenceText}>
                Geofence Tagged • ±{house.geofenceAccuracyMeters}m accuracy
              </Text>
            </View>
            <Text style={styles.geofenceGovCode}>AP-CRDA-AMR-2026</Text>
          </View>
        </View>

        {/* Binary State Logging Action Triggers */}
        <View style={styles.actionTriggersSection}>
          {/* Primary CTA: COLLECT in rich civic emerald */}
          <TouchableOpacity
            style={styles.collectButton}
            onPress={handleCollect}
            activeOpacity={0.88}
          >
            <FontAwesome6 name="circle-check" size={18} color="#FFFFFF" />
            <Text style={styles.collectButtonText}>COLLECT</Text>
          </TouchableOpacity>

          {/* Structured Secondary Dual-Action Split */}
          <View style={styles.secondarySplitRow}>
            {/* Mark Absent */}
            <TouchableOpacity
              style={styles.absentButton}
              onPress={handleMarkAbsent}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons name="door-closed" size={16} color={COLORS.error} />
              <Text style={styles.absentButtonText}>Mark Absent</Text>
            </TouchableOpacity>

            {/* Flag Anomaly */}
            <TouchableOpacity
              style={styles.anomalyButton}
              onPress={() => {
                alert('Anomaly flagged for Supervisor review.');
              }}
              activeOpacity={0.85}
            >
              <MaterialIcons name="warning" size={16} color={COLORS.academicAmber} />
              <Text style={styles.anomalyButtonText}>Flag Anomaly</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Universal Bottom Navigation Dock */}
      <CivicDockNav
        activeTab="scan-qr"
        onHomePress={() => navigation.navigate('Home')}
        onScanPress={() => navigation.navigate('QRScanner')}
        onNavigatePress={() => navigation.navigate('Home')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  statusBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222, 192, 181, 0.4)',
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.academicTealLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 107, 94, 0.25)',
  },
  onlinePingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.academicTeal,
  },
  onlineText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.academicTeal,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.5)',
  },
  dateText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  scrollViewport: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 100,
    gap: 12,
  },

  // Route Docket Strip
  routeDocketStrip: {
    backgroundColor: 'rgba(0, 107, 94, 0.06)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.85)',
  },
  routeDocketLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  routeIconBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: COLORS.academicTeal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeDocketTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },
  routeDocketDot: {
    color: COLORS.outline,
  },
  routeGridPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.7)',
  },
  routeGridText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.terracottaDeep,
  },

  // Household Data Card
  householdDataCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.8)',
    ...SHADOWS.md,
  },
  cardHeaderRibbon: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceContainer,
    marginBottom: 10,
  },
  ribbonLeft: {
    flex: 1,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 6,
  },
  targetLocationBadge: {
    backgroundColor: COLORS.terracottaLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(216, 97, 38, 0.3)',
  },
  targetLocationText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.terracottaDeep,
    letterSpacing: 0.5,
  },
  auditVerifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.academicTealLight,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 107, 94, 0.3)',
  },
  auditVerifiedText: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.academicTeal,
    letterSpacing: 0.5,
  },
  houseTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  houseNumberHeading: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  houseRegCode: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  houseIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.academicTealLight,
    borderWidth: 1,
    borderColor: 'rgba(0, 107, 94, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Specs List
  specsList: {
    gap: 8,
  },
  specRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222, 192, 181, 0.3)',
    borderStyle: 'dashed',
  },
  specKey: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkMuted,
    letterSpacing: 0.5,
  },
  specValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  uidPill: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.inkCharcoal,
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.5)',
  },
  activeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#6EE7B7',
  },
  activeTagText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#047857',
  },
  specValueBold: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },
  specAddressBlock: {
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222, 192, 181, 0.3)',
    borderStyle: 'dashed',
    gap: 4,
  },
  addressBox: {
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  addressText: {
    fontSize: 11,
    color: COLORS.inkCharcoal,
    fontWeight: '500',
    lineHeight: 16,
  },
  centreCodeParen: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.outline,
  },
  complianceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ECFDF5',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginTop: 4,
  },
  complianceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  complianceLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#065F46',
  },
  compliancePill: {
    backgroundColor: '#059669',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  compliancePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  cardFooterGeofence: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceContainer,
  },
  geofenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  geofenceText: {
    fontSize: 10,
    color: COLORS.academicTeal,
    fontWeight: '600',
  },
  geofenceGovCode: {
    fontSize: 10,
    color: COLORS.outline,
    fontWeight: '500',
  },

  // Action Triggers
  actionTriggersSection: {
    gap: 10,
  },
  collectButton: {
    height: 48,
    backgroundColor: COLORS.academicTeal,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.4)',
    shadowColor: COLORS.academicTeal,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  collectButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  secondarySplitRow: {
    flexDirection: 'row',
    gap: 10,
  },
  absentButton: {
    flex: 1,
    height: 42,
    backgroundColor: COLORS.errorContainer,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(186, 26, 26, 0.3)',
  },
  absentButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.error,
  },
  anomalyButton: {
    flex: 1,
    height: 42,
    backgroundColor: COLORS.amberContainer,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(233, 158, 40, 0.35)',
  },
  anomalyButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.academicAmber,
  },
});
