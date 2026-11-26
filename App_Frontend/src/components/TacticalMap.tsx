import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Svg, { Rect, Defs, Pattern, Path, Circle } from 'react-native-svg';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';

interface TacticalMapProps {
  onNavigatePress?: () => void;
}

export const TacticalMap: React.FC<TacticalMapProps> = ({ onNavigatePress }) => {
  return (
    <View style={styles.container}>
      {/* SVG GIS Grid & Vector Trail */}
      <Svg style={StyleSheet.absoluteFillObject} viewBox="0 0 360 176" preserveAspectRatio="none">
        <Defs>
          <Pattern id="tacticalGrid" width="36" height="36" patternUnits="userSpaceOnUse">
            <Path d="M 36 0 L 0 0 0 36" fill="none" stroke="#CAD5CE" strokeWidth="1.5" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#tacticalGrid)" />

        {/* Inactive Path Trajectory */}
        <Path
          d="M 30 145 L 75 115 L 140 115 L 195 65 L 265 65 L 325 25"
          fill="none"
          stroke="#DEC0B5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="5"
        />

        {/* Active Completed Trajectory */}
        <Path
          d="M 30 145 L 75 115 L 140 115"
          fill="none"
          stroke="#006B5E"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3.5"
        />

        {/* Waypoint Nodes */}
        <Circle cx="30" cy="145" r="5" fill="#006B5E" />
        <Circle cx="75" cy="115" r="5" fill="#006B5E" />
        <Circle
          cx="140"
          cy="115"
          r="8"
          fill="#A03C00"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <Circle cx="195" cy="65" r="4.5" fill="#8B7268" />
        <Circle cx="265" cy="65" r="4.5" fill="#8B7268" />
        <Circle cx="325" cy="25" r="5" fill="#8B7268" />
      </Svg>

      {/* Centered Navigation Action Button */}
      <View style={styles.centerActionWrapper}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={onNavigatePress}
          activeOpacity={0.85}
        >
          <MaterialCommunityIcons name="navigation" size={18} color="#FFFFFF" />
          <Text style={styles.navButtonText}>NAVIGATE ROUTE</Text>
        </TouchableOpacity>
      </View>

      {/* Tactical Node Overlay Banner */}
      <View style={styles.bottomOverlay}>
        <View style={styles.locationRow}>
          <View style={styles.pulseDot} />
          <Text style={styles.locationText}>Villa 14 → Gate 42</Text>
        </View>
        <Text style={styles.etaText}>ETA: 3 mins (240m)</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 176,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E4ECE8',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  centerActionWrapper: {
    zIndex: 10,
  },
  navButton: {
    backgroundColor: COLORS.academicTeal,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#004D43',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(222, 192, 181, 0.5)',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.terracottaVivid,
  },
  locationText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.inkCharcoal,
  },
  etaText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.academicTeal,
  },
});
