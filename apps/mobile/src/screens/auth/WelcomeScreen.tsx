import React from 'react';
import {StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AppScreen, AppText, Button, Icon} from '../../components';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors, radius, space} from '../../theme/tokens';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

/** AccountUI: Welcome (UC-01 step 1). The two ways in: Log In or Register. */
export function WelcomeScreen({navigation}: Props) {
  return (
    <AppScreen safeTop>
      <View style={styles.hero}>
        <View style={styles.mark}><Icon name="wallet" size={32} color={colors.onPrimary} /></View>
        <AppText variant="display" center>FinWiseMY</AppText>
        <AppText tone="muted" center>Track your wallet, plan budgets and build healthy saving habits. All money in this prototype is simulated.</AppText>
      </View>
      <View style={styles.actions}>
        <Button label="Log In" onPress={() => navigation.navigate('SignIn')} />
        <Button label="Register" variant="secondary" onPress={() => navigation.navigate('Register')} />
        <Button label="Privacy Notice" variant="ghost" icon="shield" onPress={() => navigation.navigate('PrivacyNotice')} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  hero: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, paddingVertical: space.xxxl},
  mark: {width: 72, height: 72, borderRadius: radius.xl, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center'},
  actions: {gap: space.sm},
});
