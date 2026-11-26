import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { LinearGradient } from 'expo-linear-gradient';

const videoSource = require('../assets/app_login.mp4');

export const VideoBackdrop: React.FC = () => {
  const player = useVideoPlayer(videoSource, p => {
    p.loop = true;
    p.muted = true;
    p.play();
  });

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {/* Base deep background while video buffers */}
      <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#021A16' }]} />

      {/* Live Video View */}
      <VideoView
        player={player}
        style={StyleSheet.absoluteFillObject}
        contentFit="cover"
        nativeControls={false}
      />

      {/* Atmospheric Civic Gradient Overlay for High Contrast & UI Legibility */}
      <LinearGradient
        colors={[
          'rgba(2, 26, 22, 0.45)',
          'rgba(2, 26, 22, 0.65)',
          'rgba(2, 26, 22, 0.85)',
        ]}
        style={StyleSheet.absoluteFillObject}
      />
    </View>
  );
};

export default VideoBackdrop;
