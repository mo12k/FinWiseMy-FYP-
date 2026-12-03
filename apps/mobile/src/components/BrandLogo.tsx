import React from 'react';
import {Image, StyleSheet, View} from 'react-native';

const artwork = require('../assets/brand/FinWiseMY_Wallet_Logo.png');
const crops = {
  full: {x: 110, y: 225, width: 1030, height: 820},
  mark: {x: 300, y: 230, width: 660, height: 620},
} as const;
const widths = {hero: 240, auth: 144, compact: 40} as const;

/** Display crops keep the supplied artwork intact; no network or storage permission. */
export function BrandLogo({variant = 'full', size = 'auth', decorative = false}: {
  variant?: keyof typeof crops;
  size?: keyof typeof widths;
  decorative?: boolean;
}) {
  const crop = crops[variant];
  const width = widths[size];
  const scale = width / crop.width;
  return (
    <View
      accessible={!decorative}
      accessibilityRole="image"
      accessibilityLabel={decorative ? undefined : 'FinWiseMY'}
      accessibilityElementsHidden={decorative}
      importantForAccessibility={decorative ? 'no-hide-descendants' : 'yes'}
      style={[styles.frame, {width, height: crop.height * scale}]}>
      <Image source={artwork} accessible={false} resizeMode="contain" style={[styles.artwork, {
        width: 1254 * scale, height: 1254 * scale,
        left: -crop.x * scale, top: -crop.y * scale,
      }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  artwork: {position: 'absolute'},
  frame: {overflow: 'hidden', flexShrink: 0},
});
