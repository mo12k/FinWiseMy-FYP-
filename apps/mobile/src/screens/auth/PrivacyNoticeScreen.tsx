import React from 'react';
import {StyleSheet, View} from 'react-native';
import {AppScreen, AppText, Card, Header, Icon, IconName} from '../../components';
import {colors, radius, space} from '../../theme/tokens';

const sections: Array<{icon: IconName; title: string; body: string}> = [
  {icon: 'user', title: 'What we keep about you', body: 'Your email address, display name and mobile number, and an optional estimated monthly income that you choose to add.'},
  {icon: 'shield', title: 'AI explanations', body: 'Only aggregated spending figures, without personal details, are sent to the AI service.'},
  {icon: 'lock', title: 'What administrators can see', body: 'Administrators can manage accounts and merchant applications. They cannot see your passwords, wallet PIN or individual financial records.'},
];

/** AccountUI: Privacy Notice (UC-01 C4). Must be accepted before an account can be created. */
export function PrivacyNoticeScreen() {
  return (
    <AppScreen>
      <Header icon="document" title="Privacy Notice" subtitle="Please read this before you create an account." />
      {sections.map(section => (
        <Card key={section.title}>
          <View style={styles.heading}>
            <View style={styles.icon}><Icon name={section.icon} size={18} color={colors.primary} /></View>
            <AppText variant="heading" style={styles.title}>{section.title}</AppText>
          </View>
          <AppText tone="muted">{section.body}</AppText>
        </Card>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  heading: {flexDirection: 'row', alignItems: 'center', gap: space.sm},
  icon: {width: 36, height: 36, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center'},
  title: {flex: 1},
});
