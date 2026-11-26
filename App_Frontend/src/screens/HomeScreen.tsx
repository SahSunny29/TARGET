import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
  Platform,
} from 'react-native';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { CivicHeader } from '../components/CivicHeader';
import { CivicDockNav } from '../components/CivicDockNav';
import { TacticalMap } from '../components/TacticalMap';
import { COLORS, SHADOWS } from '../constants/theme';
import { useMunicipalStore } from '../store/useMunicipalStore';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const { worker, telemetry, attendanceStreak, collectionHistory } = useMunicipalStore();

  const [showAllHistory, setShowAllHistory] = useState(false);

  // Animated sticky mini navbar
  const scrollY = useRef(new Animated.Value(0)).current;

  // Scan beam animation for COLLECT TRASH button
  const scanLaserAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLaserAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(scanLaserAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scanLaserAnim]);

  const laserTranslateY = scanLaserAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 36],
  });

  // Sticky header dropdown opacity
  const stickyHeaderTranslateY = scrollY.interpolate({
    inputRange: [120, 180],
    outputRange: [-70, 0],
    extrapolate: 'clamp',
  });

  const displayedHistory = showAllHistory
    ? collectionHistory
    : collectionHistory.slice(0, 4);

  return (
    <View style={styles.container}>
      {/* Universal Top Civic Brand Header */}
      <CivicHeader variant="civicTeal" />

      {/* Dynamic Drop-Down Sticky Mini Bar (Appears when scrolling down) */}
      <Animated.View
        style={[
          styles.stickyMiniHeader,
          { transform: [{ translateY: stickyHeaderTranslateY }] },
        ]}
      >
        <View style={styles.stickyContent}>
          <Text style={styles.stickyTitle}>T.A.R.G.E.T Civic Telemetry</Text>
          <TouchableOpacity style={styles.stickyTuneBtn}>
            <MaterialIcons name="tune" size={18} color={COLORS.academicTealSubtle} />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <ScrollView
        style={styles.scrollViewport}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        {/* Status Strip */}
        <View style={styles.subTelemetryStrip}>
          <View style={styles.onlineBadge}>
            <View style={styles.onlinePingDot} />
            <Text style={styles.onlineText}>Online • Sector 4</Text>
          </View>
          <View style={styles.dateBadge}>
            <MaterialIcons name="schedule" size={13} color={COLORS.terracottaDeep} />
            <Text style={styles.dateText}>25/09/2026 IST</Text>
          </View>
        </View>

        {/* 2. Officer Tactical Dossier / Welcome Section */}
        <View style={styles.welcomeCard}>
          <View style={styles.welcomeCardGlow} />
          <View style={styles.welcomeTopRow}>
            <View style={styles.welcomeLeftCol}>
              <Text style={styles.tacticalCommandLabel}>TACTICAL COMMAND</Text>
              <Text style={styles.welcomeHeading}>Welcome Youdha!</Text>
              <View style={styles.officerNameRow}>
                <Text style={styles.officerNameText}>{worker.name}</Text>
                <View style={styles.officerCodeBadge}>
                  <Text style={styles.officerCodeText}>{worker.code}</Text>
                </View>
              </View>
            </View>

            {/* Officer Avatar */}
            <View style={styles.avatarWrapper}>
              <View style={styles.avatarBorderGradient}>
                <View style={styles.avatarInner}>
                  <MaterialIcons
                    name="account-circle"
                    size={38}
                    color={COLORS.academicTeal}
                  />
                </View>
              </View>
              <View style={styles.verifiedCheckBadge}>
                <MaterialIcons name="check" size={10} color="#FFFFFF" />
              </View>
            </View>
          </View>

          {/* Tactical Node Status Strips */}
          <View style={styles.tacticalStripsRow}>
            <View style={styles.dutyPill}>
              <View style={styles.dutyIconBox}>
                <MaterialIcons name="verified-user" size={16} color={COLORS.academicTeal} />
              </View>
              <View>
                <Text style={styles.stripLabel}>DUTY STATE</Text>
                <Text style={styles.stripValueTeal}>{worker.dutyState}</Text>
              </View>
            </View>

            <View style={styles.sectorPill}>
              <View style={styles.sectorIconBox}>
                <MaterialIcons name="pin-drop" size={16} color={COLORS.terracottaDeep} />
              </View>
              <View>
                <Text style={styles.stripLabel}>SECTOR MESH</Text>
                <Text style={styles.stripValueDark}>{worker.ward} • {worker.division}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 3. Total Garbage Collected (Radical Quota Telemetry) */}
        <View style={styles.quotaCard}>
          <View style={styles.quotaHeaderRow}>
            <View>
              <View style={styles.quotaTitleWithIcon}>
                <MaterialIcons name="delete-sweep" size={20} color={COLORS.academicTeal} />
                <Text style={styles.quotaCardTitle}>Total Garbage Collected</Text>
              </View>
              <View style={styles.quotaSubtitleRow}>
                <MaterialIcons name="location-on" size={13} color={COLORS.terracottaDeep} />
                <Text style={styles.quotaSubtitleText}>{telemetry.sector}</Text>
              </View>
            </View>
            <View style={styles.coverageBadge}>
              <Text style={styles.coverageBadgeText}>
                {telemetry.coveragePercentage}% Done
              </Text>
            </View>
          </View>

          {/* Precision Segmented Progress Bar */}
          <View style={styles.progressBarWrapper}>
            <View style={styles.progressBarTrack}>
              {/* Collected Segment (Teal) */}
              <View
                style={[
                  styles.progressSegmentCollected,
                  {
                    width: `${Math.min(
                      100,
                      (telemetry.collectedCount / telemetry.totalHouses) * 100
                    )}%`,
                  },
                ]}
              />
              {/* Absent Segment (Terracotta) */}
              <View
                style={[
                  styles.progressSegmentAbsent,
                  {
                    width: `${Math.min(
                      100,
                      (telemetry.absentCount / telemetry.totalHouses) * 100
                    )}%`,
                  },
                ]}
              />
            </View>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressCountText}>
                {telemetry.verifiedCount} of {telemetry.totalHouses} Houses Verified
              </Text>
              <Text style={styles.progressRemainingText}>
                {telemetry.pendingCount} Remaining
              </Text>
            </View>
          </View>

          {/* Institutional Telemetry Badges Grid */}
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <View style={styles.metricCardLabelRow}>
                <View style={[styles.statusDot, { backgroundColor: COLORS.academicTeal }]} />
                <Text style={styles.metricLabel}>Collected</Text>
              </View>
              <Text style={styles.metricValue}>
                {telemetry.collectedCount}{' '}
                <Text style={styles.metricUnit}>Homes</Text>
              </Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricCardLabelRow}>
                <View style={[styles.statusDot, { backgroundColor: COLORS.terracottaVivid }]} />
                <Text style={styles.metricLabel}>Absent</Text>
              </View>
              <Text style={styles.metricValue}>
                {telemetry.absentCount}{' '}
                <Text style={styles.metricUnit}>Gates</Text>
              </Text>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricCardLabelRow}>
                <View style={[styles.statusDot, { backgroundColor: COLORS.outline }]} />
                <Text style={styles.metricLabel}>Pending</Text>
              </View>
              <Text style={styles.metricValue}>
                {telemetry.pendingCount}{' '}
                <Text style={styles.metricUnit}>Left</Text>
              </Text>
            </View>
          </View>

          <View style={styles.quotaDetailsRow}>
            <View style={styles.quotaDetailBox}>
              <Text style={styles.quotaDetailLabel}>Assigned Quota</Text>
              <Text style={styles.quotaDetailValue}>
                {telemetry.verifiedCount}/{telemetry.totalHouses} Verified
              </Text>
            </View>
            <View style={styles.coverageDetailBox}>
              <Text style={styles.quotaDetailLabel}>Coverage</Text>
              <Text style={styles.coverageValueTeal}>
                {telemetry.coveragePercentage}%
              </Text>
            </View>
          </View>

          {/* High Contrast COLLECT TRASH Action Trigger */}
          <TouchableOpacity
            style={styles.collectTrashButton}
            onPress={() => navigation.navigate('QRScanner')}
            activeOpacity={0.88}
          >
            <View style={styles.collectTrashLeft}>
              <View style={styles.scanBarcodeBox}>
                <MaterialIcons name="qr-code-scanner" size={24} color="#FFFFFF" />
                <Animated.View
                  style={[
                    styles.collectLaser,
                    { transform: [{ translateY: laserTranslateY }] },
                  ]}
                />
              </View>
              <View>
                <Text style={styles.collectTrashHeading}>COLLECT TRASH</Text>
                <Text style={styles.collectTrashSub}>
                  Tap to scan resident QR • Door barcode
                </Text>
              </View>
            </View>
            <View style={styles.collectArrowCircle}>
              <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        </View>

        {/* 4. Active GIS Radar HUD */}
        <View style={styles.gisCard}>
          <View style={styles.gisHeaderRow}>
            <View>
              <Text style={styles.gisTitle}>Cluster Map Route</Text>
              <Text style={styles.gisSub}>Sector 4 Path Optimization (Smart GPS)</Text>
            </View>
            <View style={styles.liveTrailBadge}>
              <View style={styles.liveTrailPulse} />
              <Text style={styles.liveTrailText}>Live Trail</Text>
            </View>
          </View>

          {/* Vector Map Component */}
          <TacticalMap onNavigatePress={() => navigation.navigate('QRScanner')} />
        </View>

        {/* 5. Verification Ledger & History */}
        <View style={styles.historyCard}>
          <View style={styles.historyHeaderRow}>
            <View style={styles.historyTitleRow}>
              <MaterialCommunityIcons
                name="history"
                size={20}
                color={COLORS.terracottaDeep}
              />
              <Text style={styles.historyTitle}>Collection History</Text>
            </View>
            <View style={styles.historyDatePill}>
              <Text style={styles.historyDateText}>25/09/2026</Text>
            </View>
          </View>

          <View style={styles.historyList}>
            {displayedHistory.map((item) => (
              <View key={item.id} style={styles.historyItemRow}>
                <View style={styles.historyItemLeft}>
                  <Text style={styles.historyResidentName}>{item.residentName}</Text>
                  <Text style={styles.historyDetailsText}>{item.locationDetails}</Text>
                </View>
                <View style={styles.historyItemRight}>
                  <View
                    style={[
                      styles.statusBadgePill,
                      item.status === 'COLLECTED'
                        ? styles.statusCollectedPill
                        : styles.statusAbsentPill,
                    ]}
                  >
                    <MaterialIcons
                      name={item.status === 'COLLECTED' ? 'check' : 'close'}
                      size={12}
                      color={
                        item.status === 'COLLECTED'
                          ? COLORS.academicTeal
                          : COLORS.error
                      }
                    />
                    <Text
                      style={[
                        styles.statusBadgeText,
                        {
                          color:
                            item.status === 'COLLECTED'
                              ? COLORS.academicTeal
                              : COLORS.error,
                        },
                      ]}
                    >
                      {item.status === 'COLLECTED' ? 'Collected' : 'Absent'}
                    </Text>
                  </View>
                  <Text style={styles.historyTimeText}>{item.time}</Text>
                </View>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={styles.showAllHistoryBtn}
            onPress={() => setShowAllHistory(!showAllHistory)}
            activeOpacity={0.7}
          >
            <Text style={styles.showAllText}>
              {showAllHistory
                ? 'Show Less Records'
                : `Show All Records (${telemetry.totalHouses} Gates)`}
            </Text>
            <MaterialIcons
              name={showAllHistory ? 'expand-less' : 'expand-more'}
              size={16}
              color={COLORS.inkCharcoal}
            />
          </TouchableOpacity>
        </View>

        {/* 6. Monthly Attendance Score & September Heatmap */}
        <View style={styles.attendanceCard}>
          <View style={styles.attendanceHeaderRow}>
            <View>
              <Text style={styles.attendanceTitle}>Monthly Attendance Score</Text>
              <Text style={styles.attendanceSub}>
                Dept of Municipal Operations • Sept 2026
              </Text>
            </View>
            <View style={styles.attendanceHistoryBadge}>
              <Text style={styles.attendanceHistoryText}>History</Text>
            </View>
          </View>

          {/* Two-tone attendance bar */}
          <View style={styles.attendanceBarTrack}>
            <View
              style={[
                styles.attendanceBarPresent,
                { width: `${telemetry.monthlyAttendanceScore}%` },
              ]}
            />
            <View
              style={[
                styles.attendanceBarAbsent,
                { width: `${100 - telemetry.monthlyAttendanceScore}%` },
              ]}
            />
          </View>

          <View style={styles.attendanceStatsRow}>
            <View style={styles.attendanceCounts}>
              <Text style={styles.attendanceCountItem}>
                <Text style={styles.dotTeal}>●</Text> Present: 0
              </Text>
              <Text style={styles.attendanceCountItem}>
                <Text style={styles.dotTerracotta}>●</Text> Absent: 0
              </Text>
            </View>
            <View style={styles.attendanceScoreCol}>
              <Text style={styles.attendanceScoreValue}>
                {telemetry.monthlyAttendanceScore}% SCORE
              </Text>
              <Text style={styles.attendanceScoreSub}>0/0 Duty Days</Text>
            </View>
          </View>

          {/* September Duty Streak Heatmap Grid (4 rows x 7 cols) */}
          <View style={styles.heatmapSection}>
            <View style={styles.heatmapHeader}>
              <Text style={styles.heatmapTitle}>SEPTEMBER DUTY STREAK HEATMAP</Text>
              <Text style={styles.heatmapSubtitle}>Active 18 Days Streak</Text>
            </View>

            <View style={styles.heatmapGrid}>
              {attendanceStreak.map((dayItem) => {
                const isPresent = dayItem.status === 'PRESENT';
                const isAbsent = dayItem.status === 'ABSENT';

                return (
                  <View
                    key={dayItem.day}
                    style={[
                      styles.heatmapCell,
                      isPresent && styles.heatmapPresent,
                      isAbsent && styles.heatmapAbsent,
                      !isPresent && !isAbsent && styles.heatmapOffDuty,
                      dayItem.isToday && styles.heatmapTodayActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.heatmapCellText,
                        (isPresent || isAbsent) && { color: '#FFFFFF' },
                      ]}
                    >
                      {dayItem.day}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.heatmapLegendRow}>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, { backgroundColor: COLORS.academicTeal }]} />
                <Text style={styles.legendLabel}>Present</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, { backgroundColor: COLORS.terracottaVivid }]} />
                <Text style={styles.legendLabel}>Absent</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendBox, { backgroundColor: COLORS.surfaceContainerHigh }]} />
                <Text style={styles.legendLabel}>Off Duty</Text>
              </View>
            </View>
          </View>
        </View>

        {/* 7. Total Pickups Breakdown */}
        <View style={styles.pickupsCard}>
          <View style={styles.pickupsHeader}>
            <Text style={styles.pickupsTitle}>
              Total Pickups this month:{' '}
              <Text style={styles.pickupsHighlight}>{telemetry.totalPickupsMonth}</Text>
            </Text>
            <Text style={styles.pickupsMonthLabel}>Sept 2026</Text>
          </View>

          <View style={styles.pickupsList}>
            {telemetry.pickupHistory.map((item, index) => (
              <View key={index} style={styles.pickupRow}>
                <View style={styles.pickupRowLeft}>
                  <MaterialIcons
                    name={item.isToday ? 'event-available' : 'history'}
                    size={18}
                    color={item.isToday ? COLORS.terracottaVivid : COLORS.outline}
                  />
                  <Text
                    style={[
                      styles.pickupDateText,
                      item.isToday && { fontWeight: '700' },
                    ]}
                  >
                    {item.dateLabel}
                  </Text>
                </View>
                <View style={styles.pickupCountBadge}>
                  <Text
                    style={[
                      styles.pickupCountText,
                      item.isToday && { color: COLORS.terracottaDeep },
                    ]}
                  >
                    [ {item.count} ]
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Persistent Universal Bottom Navigation Dock */}
      <CivicDockNav
        activeTab="home"
        onHomePress={() => {}}
        onScanPress={() => navigation.navigate('QRScanner')}
        onNavigatePress={() => navigation.navigate('QRScanner')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollViewport: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 110,
    gap: 14,
  },
  stickyMiniHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 52,
    backgroundColor: COLORS.academicTealDark,
    zIndex: 60,
    justifyContent: 'center',
    paddingHorizontal: 16,
    ...SHADOWS.md,
  },
  stickyContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stickyTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  stickyTuneBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },

  // Sub telemetry
  subTelemetryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successContainer,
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
    backgroundColor: '#FFFFFF',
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

  // Welcome card
  welcomeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.6)',
    position: 'relative',
    overflow: 'hidden',
    ...SHADOWS.sm,
  },
  welcomeCardGlow: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0, 107, 94, 0.08)',
  },
  welcomeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  welcomeLeftCol: {
    flex: 1,
  },
  tacticalCommandLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.terracottaDeep,
    letterSpacing: 1.2,
    marginBottom: 2,
  },
  welcomeHeading: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  officerNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  officerNameText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.inkCharcoal,
  },
  officerCodeBadge: {
    backgroundColor: COLORS.surfaceContainerHigh,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  officerCodeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.outline,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarBorderGradient: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.terracottaDeep,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedCheckBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.academicTeal,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tacticalStripsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(230, 232, 239, 0.8)',
  },
  dutyPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  dutyIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 107, 94, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.inkMuted,
    letterSpacing: 0.5,
  },
  stripValueTeal: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.academicTeal,
  },
  sectorPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceContainerLow,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  sectorIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(160, 60, 0, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stripValueDark: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },

  // Quota Card
  quotaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.6)',
    ...SHADOWS.sm,
  },
  quotaHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  quotaTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  quotaCardTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  quotaSubtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  quotaSubtitleText: {
    fontSize: 11,
    color: COLORS.inkMuted,
  },
  coverageBadge: {
    backgroundColor: COLORS.academicTealLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0, 107, 94, 0.25)',
  },
  coverageBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.academicTeal,
  },
  progressBarWrapper: {
    marginVertical: 10,
  },
  progressBarTrack: {
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceContainerHigh,
    flexDirection: 'row',
    overflow: 'hidden',
    padding: 1,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.3)',
  },
  progressSegmentCollected: {
    height: '100%',
    backgroundColor: COLORS.academicTeal,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
  },
  progressSegmentAbsent: {
    height: '100%',
    backgroundColor: COLORS.terracottaVivid,
    marginLeft: 1,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  progressCountText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkCharcoal,
  },
  progressRemainingText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.academicTeal,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  metricCardLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.inkCharcoal,
    marginTop: 4,
  },
  metricUnit: {
    fontSize: 11,
    fontWeight: '400',
    color: COLORS.outline,
  },
  quotaDetailsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  quotaDetailBox: {
    flex: 2,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  quotaDetailLabel: {
    fontSize: 11,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  quotaDetailValue: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },
  coverageDetailBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  coverageValueTeal: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.academicTeal,
  },
  collectTrashButton: {
    backgroundColor: COLORS.terracottaDeep,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.terracottaGlow,
  },
  collectTrashLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  scanBarcodeBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  collectLaser: {
    position: 'absolute',
    left: 2,
    right: 2,
    height: 2,
    backgroundColor: '#9CEFDE',
    shadowColor: '#9CEFDE',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
  },
  collectTrashHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  collectTrashSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  collectArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // GIS HUD Card
  gisCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.6)',
    ...SHADOWS.sm,
  },
  gisHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  gisTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  gisSub: {
    fontSize: 11,
    color: COLORS.inkMuted,
    marginTop: 1,
  },
  liveTrailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.academicTealLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 107, 94, 0.25)',
  },
  liveTrailPulse: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.academicTeal,
  },
  liveTrailText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.academicTeal,
  },

  // History Card
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.6)',
    ...SHADOWS.sm,
  },
  historyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceContainer,
  },
  historyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  historyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  historyDatePill: {
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  historyDateText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.outline,
  },
  historyList: {
    marginTop: 10,
    gap: 8,
  },
  historyItemRow: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.35)',
  },
  historyItemLeft: {
    flex: 1,
    marginRight: 8,
  },
  historyResidentName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },
  historyDetailsText: {
    fontSize: 10,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  historyItemRight: {
    alignItems: 'flex-end',
  },
  statusBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusCollectedPill: {
    backgroundColor: COLORS.academicTealLight,
  },
  statusAbsentPill: {
    backgroundColor: COLORS.errorContainer,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  historyTimeText: {
    fontSize: 9,
    color: COLORS.outline,
    marginTop: 2,
  },
  showAllHistoryBtn: {
    marginTop: 10,
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: 10,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  showAllText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },

  // Attendance Card
  attendanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.6)',
    ...SHADOWS.sm,
  },
  attendanceHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  attendanceTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  attendanceSub: {
    fontSize: 11,
    color: COLORS.inkMuted,
  },
  attendanceHistoryBadge: {
    backgroundColor: COLORS.surfaceContainer,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.3)',
  },
  attendanceHistoryText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },
  attendanceBarTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.surfaceContainerHigh,
    flexDirection: 'row',
    overflow: 'hidden',
    padding: 1,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.3)',
    marginVertical: 8,
  },
  attendanceBarPresent: {
    height: '100%',
    backgroundColor: COLORS.academicTeal,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
  },
  attendanceBarAbsent: {
    height: '100%',
    backgroundColor: COLORS.terracottaVivid,
    marginLeft: 1,
  },
  attendanceStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceContainer,
  },
  attendanceCounts: {
    flexDirection: 'row',
    gap: 12,
  },
  attendanceCountItem: {
    fontSize: 12,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
  dotTeal: {
    color: COLORS.academicTeal,
  },
  dotTerracotta: {
    color: COLORS.terracottaVivid,
  },
  attendanceScoreCol: {
    alignItems: 'flex-end',
  },
  attendanceScoreValue: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.academicTeal,
  },
  attendanceScoreSub: {
    fontSize: 10,
    color: COLORS.outline,
  },
  heatmapSection: {
    paddingTop: 10,
  },
  heatmapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  heatmapTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.outline,
    letterSpacing: 0.8,
  },
  heatmapSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.inkMuted,
  },
  heatmapGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    justifyContent: 'space-between',
  },
  heatmapCell: {
    width: '12.5%',
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceContainer,
  },
  heatmapPresent: {
    backgroundColor: COLORS.academicTeal,
  },
  heatmapAbsent: {
    backgroundColor: COLORS.terracottaVivid,
  },
  heatmapOffDuty: {
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  heatmapTodayActive: {
    borderWidth: 2,
    borderColor: COLORS.terracottaVivid,
  },
  heatmapCellText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.outline,
  },
  heatmapLegendRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendBox: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  legendLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.outline,
  },

  // Pickups Card
  pickupsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.6)',
    ...SHADOWS.sm,
  },
  pickupsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.surfaceContainer,
  },
  pickupsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },
  pickupsHighlight: {
    color: COLORS.terracottaDeep,
    fontWeight: '800',
  },
  pickupsMonthLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.outline,
  },
  pickupsList: {
    marginTop: 8,
    gap: 8,
  },
  pickupRow: {
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  pickupRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pickupDateText: {
    fontSize: 12,
    color: COLORS.inkCharcoal,
    fontWeight: '500',
  },
  pickupCountBadge: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  pickupCountText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.inkCharcoal,
  },
});
