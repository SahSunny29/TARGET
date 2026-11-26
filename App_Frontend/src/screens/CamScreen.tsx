import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { MaterialIcons, FontAwesome6 } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import Svg, { Path } from 'react-native-svg';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { CivicHeader } from '../components/CivicHeader';
import { CivicDockNav } from '../components/CivicDockNav';
import { COLORS, SHADOWS } from '../constants/theme';
import { useMunicipalStore } from '../store/useMunicipalStore';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Cam'>;
type CamRouteProp = RouteProp<RootStackParamList, 'Cam'>;

export const CamScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<CamRouteProp>();
  const { households, activeHouseholdId, submitCollectionProof } = useMunicipalStore();

  const [permission, requestPermission] = useCameraPermissions();
  const currentHouseId = route.params?.householdId || activeHouseholdId || 'house-18';
  const actionType = route.params?.actionType || 'COLLECT';
  const house = households.find((h) => h.id === currentHouseId) || households[0];

  // Camera states
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [torch, setTorch] = useState(false);
  const [photoCaptured, setPhotoCaptured] = useState(false);
  const [binsCount, setBinsCount] = useState(actionType === 'ABSENT' ? 0 : 2);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Flash animation upon shutter press
  const flashAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const handleCapture = () => {
    // Trigger shutter flash
    Animated.sequence([
      Animated.timing(flashAnim, {
        toValue: 0.8,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.timing(flashAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setPhotoCaptured(true);
    });
  };

  const handleIncrementBins = () => {
    if (binsCount < 20) {
      setBinsCount(binsCount + 1);
    }
  };

  const handleDecrementBins = () => {
    if (binsCount > (actionType === 'ABSENT' ? 0 : 1)) {
      setBinsCount(binsCount - 1);
    }
  };

  const handleSubmitVerification = async () => {
    setIsSubmitting(true);
    const mockPhotoUri = photoCaptured
      ? 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=400&q=80'
      : undefined;

    await submitCollectionProof(house.id, actionType, binsCount, mockPhotoUri);

    setSubmitSuccess(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitSuccess(false);
      navigation.navigate('Home');
    }, 1000);
  };

  return (
    <View style={styles.container}>
      {/* Universal Top Civic Brand Header */}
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

      <ScrollView
        style={styles.scrollViewport}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Operative Location Card */}
        <View style={styles.locationCard}>
          <View style={styles.locationLeft}>
            <View style={styles.locationIconBox}>
              <MaterialIcons name="home" size={20} color={COLORS.academicTeal} />
            </View>
            <View>
              <View style={styles.locationTitleRow}>
                <Text style={styles.locationHouseName}>{house.houseNumber}</Text>
                <View
                  style={[
                    styles.actionTypeTag,
                    actionType === 'ABSENT'
                      ? styles.actionAbsentTag
                      : styles.actionCollectTag,
                  ]}
                >
                  <Text
                    style={[
                      styles.actionTypeTagText,
                      actionType === 'ABSENT'
                        ? styles.actionAbsentText
                        : styles.actionCollectText,
                    ]}
                  >
                    {actionType === 'ABSENT' ? 'Marking Absent' : 'Verified Collect'}
                  </Text>
                </View>
              </View>
              <Text style={styles.locationResidentText}>
                UID: {house.uid} • Resident: {house.residentName}
              </Text>
            </View>
          </View>
          <View style={styles.proofBadge}>
            <Text style={styles.proofBadgeText}>PROOF #EV-8842</Text>
          </View>
        </View>

        {/* Central Camera Viewport Card */}
        <View style={styles.cameraViewportCard}>
          {/* Live Camera View if permission granted */}
          {permission?.granted && Platform.OS !== 'web' ? (
            <CameraView
              style={StyleSheet.absoluteFillObject}
              facing={facing}
              enableTorch={torch}
            />
          ) : (
            // Simulated Camera Grain / Dark Backdrop
            <View style={styles.simulatedCameraBackdrop}>
              <View style={styles.cameraTextureOverlay} />
            </View>
          )}

          {/* Flash Feedback Overlay */}
          <Animated.View
            style={[
              styles.flashOverlay,
              { opacity: flashAnim },
            ]}
            pointerEvents="none"
          />

          {/* Reticle Brackets (4 corners) */}
          <View style={[styles.cornerBracket, styles.bracketTL]} />
          <View style={[styles.cornerBracket, styles.bracketTR]} />
          <View style={[styles.cornerBracket, styles.bracketBL]} />
          <View style={[styles.cornerBracket, styles.bracketBR]} />

          {/* Rule-of-Thirds Grid Overlay */}
          <View style={styles.gridOverlayH}>
            <View style={styles.gridLineH} />
            <View style={styles.gridLineH} />
          </View>
          <View style={styles.gridOverlayV}>
            <View style={styles.gridLineV} />
            <View style={styles.gridLineV} />
          </View>

          {/* Top Viewfinder Action Bar */}
          <View style={styles.viewportTopBar}>
            {/* Flash Toggle */}
            <TouchableOpacity
              style={[styles.cameraActionBtn, torch && styles.cameraActionBtnActive]}
              onPress={() => setTorch(!torch)}
              activeOpacity={0.8}
            >
              <MaterialIcons
                name={torch ? 'flash-on' : 'flash-off'}
                size={18}
                color={torch ? '#000000' : '#FCD34D'}
              />
            </TouchableOpacity>

            {/* Lens Switch */}
            <TouchableOpacity
              style={styles.cameraActionBtn}
              onPress={() => setFacing(facing === 'back' ? 'front' : 'back')}
              activeOpacity={0.8}
            >
              <MaterialIcons name="flip-camera-ios" size={18} color="#9CEFDE" />
            </TouchableOpacity>
          </View>

          {/* Center Target Waste Alignment Crosshair Reticle */}
          <View style={styles.centerTargetReticle}>
            <View
              style={[
                styles.targetDashedBox,
                photoCaptured && styles.targetDashedBoxCaptured,
              ]}
            >
              <MaterialIcons
                name={
                  photoCaptured
                    ? 'check-circle'
                    : actionType === 'ABSENT'
                    ? 'lock'
                    : 'delete-outline'
                }
                size={28}
                color="#9CEFDE"
              />
              <Text style={styles.targetDashedLabel}>
                {photoCaptured
                  ? 'Proof Captured!'
                  : actionType === 'ABSENT'
                  ? 'Lock Proof Crosshair'
                  : 'Align Waste Bins'}
              </Text>
            </View>
            <View style={styles.targetInstructionPill}>
              <Text style={styles.targetInstructionText}>
                {photoCaptured
                  ? 'Ready for municipal geotag upload'
                  : actionType === 'ABSENT'
                  ? 'Capture locked gate / absence evidence'
                  : 'Point camera at waste bins for AI audit'}
              </Text>
            </View>
          </View>

          {/* Prominent Circular Shutter Button */}
          <View style={styles.shutterContainer}>
            <TouchableOpacity
              style={styles.shutterButtonOuter}
              onPress={handleCapture}
              activeOpacity={0.85}
            >
              <View style={styles.shutterRingGradient}>
                <View style={styles.shutterButtonInner}>
                  <MaterialIcons name="camera-alt" size={24} color="#00E5C8" />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Input Row: "No. Of Bins / Bags" Stepper */}
        <View style={styles.binCounterCard}>
          <View style={styles.binCounterLeft}>
            <View style={styles.binCounterIconBox}>
              <MaterialIcons name="delete" size={20} color={COLORS.terracottaVivid} />
            </View>
            <View>
              <Text style={styles.binCounterTitle}>No. Of Bins / Bags</Text>
              <Text style={styles.binCounterSub}>Recorded at doorstep intake</Text>
            </View>
          </View>

          {/* Stepper Controls */}
          <View style={styles.stepperContainer}>
            <TouchableOpacity
              style={styles.stepperBtn}
              onPress={handleDecrementBins}
              activeOpacity={0.7}
            >
              <MaterialIcons name="remove" size={18} color={COLORS.inkCharcoal} />
            </TouchableOpacity>

            <View style={styles.stepperValueBox}>
              <Text style={styles.stepperValueText}>{binsCount}</Text>
            </View>

            <TouchableOpacity
              style={styles.stepperBtn}
              onPress={handleIncrementBins}
              activeOpacity={0.7}
            >
              <MaterialIcons name="add" size={18} color={COLORS.inkCharcoal} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Full-Width Civic Verification Button */}
        <View style={styles.submitSection}>
          <TouchableOpacity
            style={[
              styles.submitButton,
              submitSuccess && { backgroundColor: '#059669' },
            ]}
            onPress={handleSubmitVerification}
            disabled={isSubmitting}
            activeOpacity={0.88}
          >
            {isSubmitting ? (
              <View style={styles.submitLoadingRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.submitButtonText}>Uploading Geotag...</Text>
              </View>
            ) : submitSuccess ? (
              <View style={styles.submitLoadingRow}>
                <MaterialIcons name="task-alt" size={20} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>Verified & Stored!</Text>
              </View>
            ) : (
              <>
                <MaterialIcons name="check" size={20} color="#FFFFFF" />
                <Text style={styles.submitButtonText}>SUBMIT VERIFICATION</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.securityBaselineRow}>
            <MaterialIcons name="verified-user" size={13} color="#059669" />
            <Text style={styles.securityBaselineText}>
              Encrypted Municipal Geotag Proof Verification
            </Text>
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
  scrollViewport: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 100,
    gap: 12,
  },

  // Location Card
  locationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.7)',
    ...SHADOWS.sm,
  },
  locationLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  locationIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.academicTealLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationHouseName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  actionTypeTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  actionCollectTag: {
    backgroundColor: COLORS.academicTealLight,
  },
  actionAbsentTag: {
    backgroundColor: COLORS.errorContainer,
  },
  actionTypeTagText: {
    fontSize: 9,
    fontWeight: '800',
  },
  actionCollectText: {
    color: COLORS.academicTeal,
  },
  actionAbsentText: {
    color: COLORS.error,
  },
  locationResidentText: {
    fontSize: 10,
    color: COLORS.inkMuted,
    marginTop: 2,
  },
  proofBadge: {
    backgroundColor: COLORS.amberContainer,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(233, 158, 40, 0.4)',
  },
  proofBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.academicAmber,
  },

  // Camera Viewport Card
  cameraViewportCard: {
    height: 340,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#1E232A',
    backgroundColor: '#111418',
    justifyContent: 'space-between',
    padding: 12,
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
  flashOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#FFFFFF',
    zIndex: 40,
  },
  gridOverlayH: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-evenly',
    pointerEvents: 'none',
  },
  gridLineH: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    width: '100%',
  },
  gridOverlayV: {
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
  cornerBracket: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderColor: COLORS.reticleCyan,
    zIndex: 10,
  },
  bracketTL: {
    top: 10,
    left: 10,
    borderTopWidth: 2.5,
    borderLeftWidth: 2.5,
    borderTopLeftRadius: 6,
  },
  bracketTR: {
    top: 10,
    right: 10,
    borderTopWidth: 2.5,
    borderRightWidth: 2.5,
    borderTopRightRadius: 6,
  },
  bracketBL: {
    bottom: 10,
    left: 10,
    borderBottomWidth: 2.5,
    borderLeftWidth: 2.5,
    borderBottomLeftRadius: 6,
  },
  bracketBR: {
    bottom: 10,
    right: 10,
    borderBottomWidth: 2.5,
    borderRightWidth: 2.5,
    borderBottomRightRadius: 6,
  },
  viewportTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 20,
  },
  cameraActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cameraActionBtnActive: {
    backgroundColor: '#FCD34D',
    borderColor: '#F59E0B',
  },
  centerTargetReticle: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  targetDashedBox: {
    width: 120,
    height: 120,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(0, 229, 200, 0.6)',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  targetDashedBoxCaptured: {
    borderColor: '#34D399',
    backgroundColor: 'rgba(52, 211, 153, 0.15)',
  },
  targetDashedLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9CEFDE',
    marginTop: 4,
    textTransform: 'uppercase',
  },
  targetInstructionPill: {
    marginTop: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  targetInstructionText: {
    fontSize: 9,
    color: '#E2E8F0',
    fontWeight: '500',
  },
  shutterContainer: {
    alignItems: 'center',
    zIndex: 20,
  },
  shutterButtonOuter: {
    borderRadius: 36,
    padding: 3,
  },
  shutterRingGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.academicTeal,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
    borderWidth: 2,
    borderColor: '#00E5C8',
    ...SHADOWS.md,
  },
  shutterButtonInner: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
    backgroundColor: '#12161A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Bin Counter Card
  binCounterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.7)',
    ...SHADOWS.sm,
  },
  binCounterLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  binCounterIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.terracottaLight,
    borderWidth: 1,
    borderColor: 'rgba(216, 97, 38, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  binCounterTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
  },
  binCounterSub: {
    fontSize: 10,
    color: COLORS.inkMuted,
    marginTop: 1,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 10,
    padding: 2,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.6)',
  },
  stepperBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
    ...SHADOWS.sm,
  },
  stepperValueBox: {
    width: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperValueText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.inkCharcoal,
  },

  // Submit Section
  submitSection: {
    gap: 6,
    marginTop: 4,
  },
  submitButton: {
    height: 50,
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
  submitLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1,
  },
  securityBaselineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  securityBaselineText: {
    fontSize: 10,
    color: COLORS.inkMuted,
    fontWeight: '500',
  },
});
