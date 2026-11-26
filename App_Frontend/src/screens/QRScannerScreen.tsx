import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
  Alert,
} from 'react-native';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Svg, { Path } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { CivicHeader } from '../components/CivicHeader';
import { CivicDockNav } from '../components/CivicDockNav';
import { COLORS, SHADOWS } from '../constants/theme';
import { useMunicipalStore } from '../store/useMunicipalStore';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'QRScanner'>;

export const QRScannerScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const { isTorchOn, toggleTorch, setActiveHousehold } = useMunicipalStore();

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);

  // Sweeping laser animation
  const laserAnim = useRef(new Animated.Value(0)).current;
  const reticlePulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Request camera permission on mount
    if (!permission?.granted) {
      requestPermission();
    }

    // Laser loop
    const laserLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, {
          toValue: 1,
          duration: 2200,
          useNativeDriver: true,
        }),
        Animated.timing(laserAnim, {
          toValue: 0,
          duration: 2200,
          useNativeDriver: true,
        }),
      ])
    );

    // Reticle breathing pulse
    const reticleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(reticlePulse, {
          toValue: 1.03,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(reticlePulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    );

    laserLoop.start();
    reticleLoop.start();

    // Auto-detect simulation after 4 seconds if user doesn't tap
    const autoScanTimer = setTimeout(() => {
      triggerScanSuccess();
    }, 4500);

    return () => {
      laserLoop.stop();
      reticleLoop.stop();
      clearTimeout(autoScanTimer);
    };
  }, [laserAnim, reticlePulse, permission]);

  const triggerScanSuccess = () => {
    if (scanned) return;
    setScanned(true);
    setActiveHousehold('house-18');
    setTimeout(() => {
      navigation.navigate('House', { householdId: 'house-18' });
    }, 600);
  };

  const handleManualCodeEntry = () => {
    setActiveHousehold('house-18');
    navigation.navigate('House', { householdId: 'house-18' });
  };

  const laserTranslateY = laserAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 190],
  });

  return (
    <View style={styles.container}>
      {/* Top Civic Header */}
      <CivicHeader variant="civicTeal" />

      {/* Sub-telemetry strip */}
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

      <View style={styles.contentBody}>
        {/* Pinned Mission Docket Pill */}
        <View style={styles.missionDocketStrip}>
          <View style={styles.docketLeft}>
            <View style={styles.docketIconBox}>
              <MaterialIcons name="location-on" size={18} color={COLORS.academicTeal} />
            </View>
            <View>
              <Text style={styles.docketHouseTitle}>Household 18 of 44</Text>
              <Text style={styles.docketSub}>Ward 28 Thulluru • Municipal Grid Sec-4</Text>
            </View>
          </View>
          <View style={styles.docketCodeBadge}>
            <Text style={styles.docketCodeText}>#QR-8842</Text>
          </View>
        </View>

        {/* High-Contrast Camera Viewfinder Card */}
        <TouchableOpacity
          style={styles.viewfinderCard}
          onPress={triggerScanSuccess}
          activeOpacity={0.98}
        >
          {/* Live Camera View (if permission granted and native) */}
          {permission?.granted && Platform.OS !== 'web' ? (
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing="back"
              enableTorch={isTorchOn}
            />
          ) : (
            // Simulated Camera Grain / Dark Backdrop
            <View style={styles.simulatedCameraBackdrop}>
              <View style={styles.cameraTextureOverlay} />
            </View>
          )}

          {/* Rule-of-Thirds Grid Overlay */}
          <View style={styles.gridOverlayHorizontal}>
            <View style={styles.gridLineH} />
            <View style={styles.gridLineH} />
          </View>
          <View style={styles.gridOverlayVertical}>
            <View style={styles.gridLineV} />
            <View style={styles.gridLineV} />
          </View>

          {/* Top Viewfinder Action Bar */}
          <View style={styles.viewfinderTopBar}>
            {/* Flashlight / Torch Toggle */}
            <TouchableOpacity
              style={[styles.torchButton, isTorchOn && styles.torchButtonActive]}
              onPress={toggleTorch}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name={isTorchOn ? 'flash-on' : 'flash-off'}
                size={20}
                color={isTorchOn ? '#000000' : '#FCD34D'}
              />
            </TouchableOpacity>

            {/* AI QR Optics Live Badge */}
            <View style={styles.aiOpticsBadge}>
              <View style={styles.aiPingDot} />
              <Text style={styles.aiOpticsText}>AI QR OPTICS LIVE</Text>
            </View>
          </View>

          {/* Central Reticle & Sweeping Laser Beam */}
          <View style={styles.centralReticleContainer}>
            <Animated.View
              style={[
                styles.reticleBox,
                { transform: [{ scale: reticlePulse }] },
                scanned && styles.reticleBoxSuccess,
              ]}
            >
              {/* 4 HUD Corner Brackets */}
              <View style={[styles.cornerBracket, styles.bracketTL]} />
              <View style={[styles.cornerBracket, styles.bracketTR]} />
              <View style={[styles.cornerBracket, styles.bracketBL]} />
              <View style={[styles.cornerBracket, styles.bracketBR]} />

              {/* Translucent QR Silhouette */}
              <Svg width={110} height={110} viewBox="0 0 24 24" style={styles.qrSvg}>
                <Path
                  d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm-3 2h2v3h-2v-3zm3 3h3v3h-3v-3zm-5 1h2v2h-2v-2zm7-7h2v2h-2V9zm-2 2h2v2h-2v-2z"
                  fill="rgba(255, 255, 255, 0.15)"
                />
              </Svg>

              {/* Center Target Acquisition Crosshairs */}
              <View style={styles.crosshairCenter}>
                <View style={styles.crosshairH} />
                <View style={styles.crosshairV} />
                <View style={styles.crosshairCircle} />
              </View>

              {/* Animated Sweeping Laser Beam */}
              <Animated.View
                style={[
                  styles.sweepingLaser,
                  { transform: [{ translateY: laserTranslateY }] },
                ]}
              >
                <View style={styles.laserCore} />
              </Animated.View>
            </Animated.View>
          </View>

          {/* Bottom Viewfinder Status */}
          <View style={styles.viewfinderBottomStatus}>
            <Text style={styles.viewfinderStatusText}>
              {scanned
                ? 'Target Identified: H32D23A • Opening Dossier...'
                : 'Auto-locking gate coordinates... (Tap to scan)'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Bottom Guidance Panel Card */}
        <View style={styles.guidanceCard}>
          <View style={styles.guidanceTopRow}>
            <View style={styles.guidanceIconBox}>
              <MaterialIcons name="qr-code-scanner" size={20} color={COLORS.terracottaVivid} />
            </View>
            <View style={styles.guidanceTextCol}>
              <View style={styles.guidanceHeadingRow}>
                <Text style={styles.guidanceHeading}>Point at Household Gate QR Code</Text>
                <View style={styles.autoDetectBadge}>
                  <View style={styles.autoDetectDot} />
                  <Text style={styles.autoDetectText}>Auto-Detect</Text>
                </View>
              </View>
              <Text style={styles.guidanceSub}>
                Hold steady at 1–2 ft distance to record garbage segregation proof & timestamp.
              </Text>
            </View>
          </View>

          {/* Manual Code Fallback Button */}
          <TouchableOpacity
            style={styles.manualCodeButton}
            onPress={handleManualCodeEntry}
            activeOpacity={0.8}
          >
            <View style={styles.manualCodeLeft}>
              <MaterialIcons name="edit-square" size={17} color={COLORS.inkMuted} />
              <Text style={styles.manualCodeText}>
                Cannot scan? Enter Resident ID manually
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={18} color={COLORS.outline} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Universal Bottom Navigation Dock */}
      <CivicDockNav
        activeTab="scan-qr"
        onHomePress={() => navigation.navigate('Home')}
        onScanPress={() => {}}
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
  subTelemetryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 6,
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
  contentBody: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 90,
    gap: 12,
  },

  // Mission Docket Strip
  missionDocketStrip: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.7)',
    ...SHADOWS.sm,
  },
  docketLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  docketIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.academicTealLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docketHouseTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  docketSub: {
    fontSize: 10,
    color: COLORS.inkMuted,
    marginTop: 1,
  },
  docketCodeBadge: {
    backgroundColor: COLORS.terracottaLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(216, 97, 38, 0.3)',
  },
  docketCodeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.terracottaDeep,
  },

  // Viewfinder Card
  viewfinderCard: {
    flex: 1,
    maxHeight: 380,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#1E232A',
    backgroundColor: '#111418',
    justifyContent: 'space-between',
    padding: 14,
    position: 'relative',
    ...SHADOWS.lg,
  },
  simulatedCameraBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0D1014',
  },
  cameraTextureOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 77, 67, 0.1)',
  },
  gridOverlayHorizontal: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-evenly',
    pointerEvents: 'none',
  },
  gridLineH: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    width: '100%',
  },
  gridOverlayVertical: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    pointerEvents: 'none',
  },
  gridLineV: {
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    height: '100%',
  },
  viewfinderTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 20,
  },
  torchButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  torchButtonActive: {
    backgroundColor: '#FCD34D',
    borderColor: '#F59E0B',
  },
  aiOpticsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 200, 0.35)',
  },
  aiPingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#00E5C8',
  },
  aiOpticsText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#00E5C8',
    letterSpacing: 0.8,
  },

  // Reticle
  centralReticleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  reticleBox: {
    width: 200,
    height: 200,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  reticleBoxSuccess: {
    borderColor: '#34D399',
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
  },
  cornerBracket: {
    position: 'absolute',
    width: 22,
    height: 22,
    borderColor: COLORS.reticleCyan,
  },
  bracketTL: {
    top: -1,
    left: -1,
    borderTopWidth: 3.5,
    borderLeftWidth: 3.5,
    borderTopLeftRadius: 8,
  },
  bracketTR: {
    top: -1,
    right: -1,
    borderTopWidth: 3.5,
    borderRightWidth: 3.5,
    borderTopRightRadius: 8,
  },
  bracketBL: {
    bottom: -1,
    left: -1,
    borderBottomWidth: 3.5,
    borderLeftWidth: 3.5,
    borderBottomLeftRadius: 8,
  },
  bracketBR: {
    bottom: -1,
    right: -1,
    borderBottomWidth: 3.5,
    borderRightWidth: 3.5,
    borderBottomRightRadius: 8,
  },
  qrSvg: {
    position: 'absolute',
  },
  crosshairCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  crosshairH: {
    width: 24,
    height: 1.5,
    backgroundColor: COLORS.reticleCyan,
  },
  crosshairV: {
    width: 1.5,
    height: 24,
    backgroundColor: COLORS.reticleCyan,
    position: 'absolute',
  },
  crosshairCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.reticleCyan,
    position: 'absolute',
  },
  sweepingLaser: {
    position: 'absolute',
    top: 0,
    left: 4,
    right: 4,
    height: 2.5,
    alignItems: 'center',
  },
  laserCore: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.reticleCyan,
    shadowColor: COLORS.reticleCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  viewfinderBottomStatus: {
    alignItems: 'center',
    zIndex: 20,
  },
  viewfinderStatusText: {
    fontSize: 10,
    color: '#9CEFDE',
    fontWeight: '600',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 229, 200, 0.25)',
  },

  // Guidance Card
  guidanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.7)',
    gap: 8,
    ...SHADOWS.sm,
  },
  guidanceTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  guidanceIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.terracottaLight,
    borderWidth: 1,
    borderColor: 'rgba(216, 97, 38, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  guidanceTextCol: {
    flex: 1,
  },
  guidanceHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  guidanceHeading: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },
  autoDetectBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  autoDetectDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#059669',
  },
  autoDetectText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#065F46',
    textTransform: 'uppercase',
  },
  guidanceSub: {
    fontSize: 11,
    color: COLORS.inkMuted,
    marginTop: 2,
    lineHeight: 15,
  },
  manualCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.5)',
  },
  manualCodeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  manualCodeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkCharcoal,
  },
});
