import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';

interface BrandLogoProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
  style?: ViewStyle;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'medium',
  color = '#1E3A8A',
  style,
}) => {
  let fontSize = 28;
  let dotSize = 5;

  if (size === 'small') {
    fontSize = 20;
    dotSize = 3;
  } else if (size === 'large') {
    fontSize = 38;
    dotSize = 7;
  }

  return (
    <View style={[styles.container, style]}>
      {/* 4 dots branding on top */}
      <View style={styles.dotsRow}>
        <View
          style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: '#93C5FD' }]}
        />
        <View
          style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: '#60A5FA' }]}
        />
        <View
          style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: '#10B981' }]}
        />
        <View
          style={[styles.dot, { width: dotSize, height: dotSize, backgroundColor: '#3B82F6' }]}
        />
      </View>
      <Text style={[styles.brandText, { fontSize, color }]}>
        smart<Text style={{ fontWeight: '800', color: '#2563EB' }}>todo</Text>
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  dot: {
    borderRadius: 99,
  },
  brandText: {
    fontWeight: '600',
    letterSpacing: -0.5,
  },
});
