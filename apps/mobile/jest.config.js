const preset = require('@react-native/jest-preset/jest-preset.js');

module.exports = {
  preset: '@react-native/jest-preset',
  // The icon library (lucide-react-native) ships ".mjs" files; compile them like ".js".
  transform: {...preset.transform, '^.+\\.mjs$': 'babel-jest'},
  transformIgnorePatterns: [
    'node_modules/(?!((@)?react-native|@react-native(-community)?)/|@react-navigation/|react-native-safe-area-context|react-native-screens|react-native-svg|lucide-react-native)',
  ],
};
