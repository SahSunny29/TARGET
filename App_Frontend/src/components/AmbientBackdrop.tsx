import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Rect, Defs, Pattern, Path, Circle } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

export const AmbientBackdrop: React.FC = () => {
  const radarAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim1 = useRef(new Animated.Value(0.85)).current;
  const pulseAnim2 = useRef(new Animated.Value(1.15)).current;

  useEffect(() => {
    // 360 degree radar sweep loop
    const radarLoop = Animated.loop(
      Animated.timing(radarAnim, {
        toValue: 1,
        duration: 8000,
        useNativeDriver: true,
      })
    );

    // Concentric breathing rings
    const pulseLoop1 = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim1, {
          toValue: 1.15,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim1, {
          toValue: 0.85,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    );

    const pulseLoop2 = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim2, {
          toValue: 0.85,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim2, {
          toValue: 1.15,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    );

    radarLoop.start();
    pulseLoop1.start();
    pulseLoop2.start();

    return () => {
      radarLoop.stop();
      pulseLoop1.stop();
      pulseLoop2.stop();
    };
  }, [radarAnim, pulseAnim1, pulseAnim2]);

  const radarInterpolate = radarAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {/* Deep atmospheric backdrop base */}
      <View style={styles.baseGradient} />

      {/* Atmospheric Blur Cones */}
      <View style={styles.topRightGlow} />
      <View style={styles.centerLeftGlow} />

      {/* Fine Telemetry Vector Mesh Grid */}
      <Svg height={height} width={width} style={StyleSheet.absoluteFillObject}>
        <Defs>
          <Pattern
            id="telemetryGrid"
            width="36"
            height="36"
            patternUnits="userSpaceOnUse"
          >
            <Path
              d="M 36 0 L 0 0 0 36"
              fill="none"
              stroke="#006B5E"
              strokeWidth="0.7"
              strokeOpacity="0.3"
            />
            <Circle cx="0" cy="0" r="1.2" fill="#9CEFDE" fillOpacity="0.4" />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#telemetryGrid)" />
      </Svg>

      {/* Animated Concentric Radar Pulse Rings */}
      <View style={styles.radarCenter}>
        {/* Ring 1 */}
        <Animated.View
          style={[
            styles.pulseRingLarge,
            { transform: [{ scale: pulseAnim1 }] },
          ]}
        />
        {/* Ring 2 */}
        <Animated.View
          style={[
            styles.pulseRingMedium,
            { transform: [{ scale: pulseAnim2 }] },
          ]}
        />
        {/* Center Node Glass */}
        <View style={styles.pulseNodeGlass}>
          <View style={styles.pulseCenterDot} />
        </View>

        {/* Sweeping Radar Line */}
        <Animated.View
          style={[
            styles.radarSweepContainer,
            { transform: [{ rotate: radarInterpolate }] },
          ]}
        >
          <View style={styles.radarLine} />
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  baseGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#021A16',
  },
  topRightGlow: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(0, 107, 94, 0.28)',
  },
  centerLeftGlow: {
    position: 'absolute',
    top: '25%',
    left: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(160, 60, 0, 0.16)',
  },
  radarCenter: {
    position: 'absolute',
    top: '30%',
    left: '50%',
    width: 260,
    height: 260,
    marginLeft: -130,
    marginTop: -130,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRingLarge: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.22)',
    borderStyle: 'dashed',
  },
  pulseRingMedium: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: 'rgba(156, 239, 222, 0.35)',
  },
  pulseNodeGlass: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 1.5,
    borderColor: 'rgba(52, 211, 153, 0.45)',
    backgroundColor: 'rgba(0, 77, 67, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseCenterDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#34D399',
    shadowColor: '#34D399',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
  radarSweepContainer: {
    position: 'absolute',
    width: 260,
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarLine: {
    position: 'absolute',
    top: 130,
    left: 130,
    width: 120,
    height: 1.5,
    backgroundColor: 'rgba(52, 211, 153, 0.75)',
  },
});
