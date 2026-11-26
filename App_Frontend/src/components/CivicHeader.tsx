import React from 'react';
import { View, Image, StyleSheet, Platform, StatusBar } from 'react-native';
import { LOGO_ASSETS } from '../constants/assets';
import { COLORS } from '../constants/theme';

interface CivicHeaderProps {
  variant?: 'floating' | 'civicTeal';
}

export const CivicHeader: React.FC<CivicHeaderProps> = ({ variant = 'civicTeal' }) => {
  if (variant === 'floating') {
    return (
      <View style={styles.floatingContainer}>
        {/* National Emblem (Top-Left) */}
        <View style={styles.floatingEmblemBadge}>
          <Image
            source={{ uri: LOGO_ASSETS.emblem }}
            style={styles.floatingEmblemImg}
            resizeMode="contain"
          />
        </View>

        {/* Institutional Logos (Top-Right) */}
        <View style={styles.floatingLogosBadge}>
          <Image
            source={{ uri: LOGO_ASSETS.swachhBharat }}
            style={styles.floatingSwachhImg}
            resizeMode="contain"
          />
          <View style={styles.floatingDivider} />
          <Image
            source={{ uri: LOGO_ASSETS.azadiMahotsav }}
            style={styles.floatingAzadiImg}
            resizeMode="contain"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.civicTealContainer}>
      <View style={styles.civicTealContent}>
        {/* Left: Emblem */}
        <View style={styles.civicPill}>
          <Image
            source={{ uri: LOGO_ASSETS.emblem }}
            style={styles.emblemImg}
            resizeMode="contain"
          />
        </View>

        <View style={styles.tealDivider} />

        {/* Center: TARGET Logo */}
        <View style={styles.targetPill}>
          <Image
            source={{ uri: LOGO_ASSETS.targetBrand }}
            style={styles.targetImg}
            resizeMode="contain"
          />
        </View>

        <View style={styles.tealDivider} />

        {/* Right: National Programs */}
        <View style={styles.programsPill}>
          <Image
            source={{ uri: LOGO_ASSETS.swachhBharat }}
            style={styles.swachhImg}
            resizeMode="contain"
          />
          <View style={styles.programsDivider} />
          <Image
            source={{ uri: LOGO_ASSETS.azadiMahotsav }}
            style={styles.azadiImg}
            resizeMode="contain"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Floating Variant (Login 1 & 2)
  floatingContainer: {
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 8 : 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 30,
  },
  floatingEmblemBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  floatingEmblemImg: {
    height: 34,
    width: 30,
  },
  floatingLogosBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  floatingSwachhImg: {
    height: 26,
    width: 44,
  },
  floatingDivider: {
    width: 1,
    height: 18,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 2,
  },
  floatingAzadiImg: {
    height: 26,
    width: 44,
  },

  // Civic Teal Variant (Home, QR Scanner, House, Cam)
  civicTealContainer: {
    backgroundColor: COLORS.academicTealDark,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222, 192, 181, 0.4)',
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 24) + 6 : 44,
    paddingBottom: 8,
    paddingHorizontal: 12,
    zIndex: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 4,
  },
  civicTealContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  civicPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemImg: {
    height: 32,
    width: 26,
  },
  tealDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    marginHorizontal: 4,
  },
  targetPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flex: 1,
    maxWidth: 160,
    alignItems: 'center',
    justifyContent: 'center',
  },
  targetImg: {
    height: 30,
    width: 130,
  },
  programsPill: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  swachhImg: {
    height: 24,
    width: 36,
  },
  programsDivider: {
    width: 1,
    height: 16,
    backgroundColor: COLORS.surfaceContainerHigh,
  },
  azadiImg: {
    height: 24,
    width: 36,
  },
});
