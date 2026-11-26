import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../constants/theme';

interface CivicDockNavProps {
  activeTab?: 'home' | 'scan-qr' | 'navigate';
  onHomePress?: () => void;
  onScanPress?: () => void;
  onNavigatePress?: () => void;
}

export const CivicDockNav: React.FC<CivicDockNavProps> = ({
  activeTab = 'home',
  onHomePress,
  onScanPress,
  onNavigatePress,
}) => {
  const laserAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Laser sweep loop
    const laserLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(laserAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(laserAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    // Subtle breathing pulse on the squircle button
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );

    laserLoop.start();
    pulseLoop.start();

    return () => {
      laserLoop.stop();
      pulseLoop.stop();
    };
  }, [laserAnim, pulseAnim]);

  const laserTranslateY = laserAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 44],
  });

  return (
    <View style={styles.outerContainer}>
      <View style={styles.dockCard}>
        {/* Home Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={onHomePress}
          activeOpacity={0.7}
        >
          <MaterialIcons
            name="home"
            size={26}
            color={activeTab === 'home' ? COLORS.terracottaDeep : COLORS.inkMuted}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'home' && styles.tabLabelActive,
            ]}
          >
            Home
          </Text>
        </TouchableOpacity>

        {/* Elevated Floating Squircle Center Button */}
        <View style={styles.centerContainer}>
          <Animated.View
            style={[
              styles.squircleWrapper,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <TouchableOpacity
              style={styles.squircleButton}
              onPress={onScanPress}
              activeOpacity={0.85}
            >
              <MaterialIcons name="qr-code-scanner" size={28} color="#FFFFFF" />

              {/* Animated Laser Beam */}
              <Animated.View
                style={[
                  styles.laserBeam,
                  { transform: [{ translateY: laserTranslateY }] },
                ]}
              />
            </TouchableOpacity>
          </Animated.View>
          <Text
            style={[
              styles.scanLabel,
              activeTab === 'scan-qr' && styles.scanLabelActive,
            ]}
          >
            Scan QR
          </Text>
        </View>

        {/* Navigate Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={onNavigatePress}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons
            name="navigation"
            size={26}
            color={activeTab === 'navigate' ? COLORS.academicTeal : COLORS.inkMuted}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'navigate' && styles.tabLabelActiveTeal,
            ]}
          >
            Navigate
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    zIndex: 50,
    alignItems: 'center',
  },
  dockCard: {
    width: '100%',
    maxWidth: 420,
    height: 64,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(223, 192, 180, 0.85)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    ...SHADOWS.dock,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabLabel: {
    fontSize: 11,
    color: COLORS.inkMuted,
    fontWeight: '500',
    marginTop: 2,
  },
  tabLabelActive: {
    color: COLORS.terracottaDeep,
    fontWeight: '700',
  },
  tabLabelActiveTeal: {
    color: COLORS.academicTeal,
    fontWeight: '700',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    top: -16,
  },
  squircleWrapper: {
    borderRadius: 18,
    padding: 3,
    backgroundColor: 'rgba(216, 97, 38, 0.2)',
  },
  squircleButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: COLORS.terracottaDeep,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...SHADOWS.terracottaGlow,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  laserBeam: {
    position: 'absolute',
    left: 4,
    right: 4,
    height: 2,
    backgroundColor: '#FFFFFF',
    shadowColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 4,
    elevation: 3,
  },
  scanLabel: {
    fontSize: 11,
    color: COLORS.inkCharcoal,
    fontWeight: '600',
    marginTop: 3,
  },
  scanLabelActive: {
    color: COLORS.terracottaDeep,
    fontWeight: '700',
  },
});
