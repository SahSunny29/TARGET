import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Animated,
  Dimensions,
  Platform,
  ActivityIndicator,
  Keyboard,
  TouchableWithoutFeedback,
  KeyboardEvent,
} from 'react-native';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { CivicHeader } from '../components/CivicHeader';
import { VideoBackdrop } from '../components/VideoBackdrop';
import { LOGO_ASSETS } from '../constants/assets';
import { COLORS, SHADOWS } from '../constants/theme';
import { useMunicipalStore } from '../store/useMunicipalStore';

const { height } = Dimensions.get('window');

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Login1'>;

export const Login1Screen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const { loginWorker } = useMunicipalStore();

  // Animation state (0: Login1 state, 1: Login2 state)
  const animTransition = useRef(new Animated.Value(0)).current;
  const [isLogin2Open, setIsLogin2Open] = useState(false);

  // Form states
  const [userId, setUserId] = useState('U-PH-8842');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);

  const handleContinueToMission = () => {
    setIsLogin2Open(true);
    Animated.spring(animTransition, {
      toValue: 1,
      damping: 18,
      stiffness: 90,
      useNativeDriver: false,
    }).start();
  };

  const handleReturnToLanding = () => {
    Animated.spring(animTransition, {
      toValue: 0,
      damping: 18,
      stiffness: 90,
      useNativeDriver: false,
    }).start(() => {
      setIsLogin2Open(false);
    });
  };

  const handleLoginSubmit = async () => {
    setIsSubmitting(true);
    const success = await loginWorker(userId, password, rememberMe);
    if (success) {
      setLoginSuccess(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setLoginSuccess(false);
        navigation.navigate('Home');
      }, 900);
    } else {
      setIsSubmitting(false);
    }
  };

  // Keyboard offset animation for smooth rise & immediate return to resting position
  const keyboardOffset = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e: KeyboardEvent) => {
      const shift = Platform.OS === 'ios' ? -Math.min(e.endCoordinates.height * 0.45, 120) : -90;
      Animated.spring(keyboardOffset, {
        toValue: shift,
        damping: 22,
        stiffness: 140,
        mass: 0.8,
        useNativeDriver: false,
      }).start();
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      Animated.spring(keyboardOffset, {
        toValue: 0,
        damping: 20,
        stiffness: 120,
        mass: 0.8,
        useNativeDriver: false,
      }).start();
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [keyboardOffset]);

  // Interpolated Styles for the Seamless Rise Animation
  // Card height expands from ~330px to ~520px
  const cardHeight = animTransition.interpolate({
    inputRange: [0, 1],
    outputRange: [Platform.OS === 'ios' ? 360 : 340, Platform.OS === 'ios' ? 540 : 510],
  });

  // Central Logo translation upward
  const logoTranslateY = animTransition.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -70],
  });

  // Fade out Login1 content
  const login1Opacity = animTransition.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [1, 0, 0],
  });

  // Fade in Login2 content
  const login2Opacity = animTransition.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        {/* Cinematic Looping Video Backdrop */}
        <VideoBackdrop />

        {/* Floating Top Institutional Header */}
        <CivicHeader variant="floating" />

        {/* Center Atmospheric Brand Area */}
        <Animated.View
          style={[
            styles.centerBrandContainer,
            { transform: [{ translateY: logoTranslateY }] },
          ]}
        >
          <View style={styles.brandWhitePill}>
            <Image
              source={{ uri: LOGO_ASSETS.targetBrand }}
              style={styles.targetBrandImg}
              resizeMode="contain"
            />
          </View>
        </Animated.View>

        {/* Animated Rising Docked Bottom Container with Fluid Keyboard Offset */}
        <Animated.View style={[styles.bottomSheetCard, { height: cardHeight, transform: [{ translateY: keyboardOffset }] }]}>
          {/* Top Tactile Grab Handle */}
          <View style={styles.dragHandle} />

        {/* ===================== LOGIN 1 CONTENT ===================== */}
        <Animated.View
          style={[
            styles.contentContainer,
            {
              opacity: login1Opacity,
              display: isLogin2Open ? 'none' : 'flex',
            },
          ]}
        >
          {/* Civic Micro-Tag: National Urban Swachhata Initiative */}
          <View style={styles.initiativeBadge}>
            <MaterialIcons name="verified" size={15} color={COLORS.academicTeal} />
            <Text style={styles.initiativeBadgeText}>
              National Urban Swachhata Initiative • Ward-Level Mesh
            </Text>
          </View>

          {/* Acronym & Solution Summary */}
          <Text style={styles.titleHeadline}>
            Tag Automated Routing and Garbage Efficiency Tech
          </Text>
          <Text style={styles.summaryText}>
            Empowering civic ground warriors with real-time QR geo-verification,
            live cluster path optimization, and algorithmic duty accountability.
          </Text>

          {/* Action Button: CONTINUE TO MISSION */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinueToMission}
            activeOpacity={0.88}
          >
            <View style={styles.buttonIconBox}>
              <MaterialIcons name="qr-code-scanner" size={20} color="#FFFFFF" />
            </View>
            <Text style={styles.continueButtonText}>CONTINUE TO MISSION</Text>
            <View style={styles.buttonArrowCircle}>
              <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
            </View>
          </TouchableOpacity>

          {/* Official Trust & Security Baseline */}
          <View style={styles.securityFooter}>
            <MaterialIcons name="lock" size={13} color={COLORS.academicTeal} />
            <Text style={styles.securityFooterText}>
              Authorized Municipal Operative & Citizen Access • Govt of India
            </Text>
          </View>
        </Animated.View>

        {/* ===================== LOGIN 2 CONTENT (RISES UPWARD) ===================== */}
        <Animated.View
          style={[
            styles.contentContainer,
            {
              opacity: login2Opacity,
              display: isLogin2Open ? 'flex' : 'none',
            },
          ]}
        >
          {/* Card Title & Editorial Framing */}
          <View style={styles.loginHeaderRow}>
            <Text style={styles.loginHeadline}>PH Workers / Loaders Login</Text>
          </View>

          {/* Form Fields */}
          {/* Field 1: User ID */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabelRow}>
              <View style={styles.labelWithIcon}>
                <MaterialIcons name="badge" size={16} color={COLORS.terracottaDeep} />
                <Text style={styles.inputLabel}>USER ID / WORK PERMIT</Text>
              </View>
            </View>
            <View style={styles.inputContainer}>
              <MaterialIcons
                name="account-box"
                size={20}
                color={COLORS.outline}
                style={styles.fieldLeftIcon}
              />
              <TextInput
                style={styles.textInput}
                value={userId}
                onChangeText={setUserId}
                placeholder="Enter Campus ID (e.g. U-PH-8842)"
                placeholderTextColor="rgba(139, 114, 104, 0.6)"
                autoCapitalize="characters"
              />
              <MaterialIcons
                name="check-circle"
                size={18}
                color={COLORS.academicTeal}
              />
            </View>
          </View>

          {/* Field 2: Password / PIN */}
          <View style={styles.inputGroup}>
            <View style={styles.inputLabelRow}>
              <View style={styles.labelWithIcon}>
                <MaterialIcons name="key" size={16} color={COLORS.terracottaDeep} />
                <Text style={styles.inputLabel}>PASSWORD / TERMINAL PIN</Text>
              </View>
            </View>
            <View style={styles.inputContainer}>
              <MaterialIcons
                name="lock"
                size={20}
                color={COLORS.outline}
                style={styles.fieldLeftIcon}
              />
              <TextInput
                style={styles.textInput}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                placeholder="Enter PIN or Secret Password"
                placeholderTextColor="rgba(139, 114, 104, 0.6)"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialIcons
                  name={showPassword ? 'visibility-off' : 'visibility'}
                  size={20}
                  color={COLORS.outline}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Persistence & Recovery */}
          <View style={styles.optionsRow}>
            <TouchableOpacity
              style={styles.rememberRow}
              onPress={() => setRememberMe(!rememberMe)}
              activeOpacity={0.7}
            >
              <MaterialIcons
                name={rememberMe ? 'check-box' : 'check-box-outline-blank'}
                size={18}
                color={COLORS.terracottaDeep}
              />
              <Text style={styles.rememberText}>Remember this device</Text>
            </TouchableOpacity>

            <TouchableOpacity>
              <Text style={styles.contactDeskText}>Contact Ward Desk</Text>
            </TouchableOpacity>
          </View>

          {/* Primary CTA: Login & Begin Shift */}
          <TouchableOpacity
            style={[
              styles.loginButton,
              loginSuccess && { backgroundColor: COLORS.academicTeal },
            ]}
            onPress={handleLoginSubmit}
            disabled={isSubmitting}
            activeOpacity={0.88}
          >
            {isSubmitting ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.loginButtonText}>
                  Authenticating Route Permit...
                </Text>
              </View>
            ) : loginSuccess ? (
              <View style={styles.loadingRow}>
                <MaterialIcons name="task-alt" size={20} color="#FFFFFF" />
                <Text style={styles.loginButtonText}>Shift Initiated</Text>
              </View>
            ) : (
              <>
                <Text style={styles.loginButtonText}>Login & Begin Shift</Text>
                <View style={styles.loginButtonCircle}>
                  <MaterialIcons name="arrow-forward" size={18} color="#FFFFFF" />
                </View>
              </>
            )}
          </TouchableOpacity>

          {/* Return to Landing Portal */}
          <TouchableOpacity
            style={styles.returnLandingBtn}
            onPress={handleReturnToLanding}
            activeOpacity={0.7}
          >
            <MaterialIcons name="arrow-back" size={16} color={COLORS.inkMuted} />
            <Text style={styles.returnLandingText}>Return to Landing Portal</Text>
          </TouchableOpacity>
        </Animated.View>
      </Animated.View>
    </View>
  </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#021A16',
    justifyContent: 'space-between',
  },
  centerBrandContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    zIndex: 10,
  },
  brandWhitePill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    ...SHADOWS.md,
  },
  targetBrandImg: {
    height: 40,
    width: 200,
  },
  bottomSheetCard: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.6)',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 28 : 20,
    ...SHADOWS.dock,
  },
  dragHandle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(139, 114, 104, 0.35)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  contentContainer: {
    flex: 1,
  },

  // Login 1 Specific Styles
  initiativeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 6,
    backgroundColor: COLORS.academicTealLight,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 107, 94, 0.25)',
    marginBottom: 12,
  },
  initiativeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.academicTeal,
  },
  titleHeadline: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    textAlign: 'center',
    lineHeight: 26,
    marginBottom: 6,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  summaryText: {
    fontSize: 12,
    color: COLORS.inkMuted,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 18,
  },
  continueButton: {
    backgroundColor: COLORS.terracottaDeep,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...SHADOWS.terracottaGlow,
    marginBottom: 14,
  },
  buttonIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  buttonArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  securityFooterText: {
    fontSize: 10,
    color: COLORS.inkMuted,
    fontWeight: '500',
  },

  // Login 2 Specific Styles
  loginHeaderRow: {
    marginBottom: 12,
  },
  loginHeadline: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.inkCharcoal,
    letterSpacing: -0.3,
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  inputGroup: {
    marginBottom: 10,
  },
  inputLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  labelWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.onSurfaceVariant,
    letterSpacing: 0.5,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerLow,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.4)',
  },
  fieldLeftIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.inkCharcoal,
    fontWeight: '600',
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rememberText: {
    fontSize: 12,
    color: COLORS.onSurfaceVariant,
  },
  contactDeskText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.terracottaDeep,
  },
  loginButton: {
    backgroundColor: COLORS.terracottaDeep,
    borderRadius: 14,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    ...SHADOWS.terracottaGlow,
    marginTop: 6,
    gap: 12,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  loginButtonCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  returnLandingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    marginTop: 4,
  },
  returnLandingText: {
    fontSize: 12,
    color: COLORS.inkMuted,
    fontWeight: '600',
  },
});
