import React from 'react';
import {StyleSheet, Text} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Body, Button, Card, DemoBanner, Eyebrow, Screen, Title} from '../../components/ui';
import {useDemoStore} from '../../demo/DemoStore';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors} from '../../theme/theme';

type Props<Name extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, Name>;
export function NotificationsScreen({navigation}: Props<'Notifications'>) { const {unreadNotifications, markNotificationsRead} = useDemoStore(); const openBudget = () => {markNotificationsRead(); navigation.navigate('BudgetDetails', {budgetId: 'food'});}; return <Screen><ViewTitle count={unreadNotifications} /><DemoBanner /><Card accent onPress={openBudget}><Eyebrow>Budget alert · unread</Eyebrow><Text style={styles.cardTitle}>Food crossed 80%</Text><Body>12/11/2026 · Open the matching budget details.</Body></Card><Card onPress={() => {markNotificationsRead(); navigation.navigate('SavingsDetails', {goalId: 'emergency'});}}><Eyebrow>Savings milestone · unread</Eyebrow><Text style={styles.cardTitle}>Emergency Fund reached 25%</Text><Body>15/11/2026 · RM 300.00 of RM 1,200.00 saved.</Body></Card><Button label="Mark All Read" variant="secondary" onPress={markNotificationsRead} /></Screen>; }
function ViewTitle({count}: {count: number}) { return <><Eyebrow>{count} unread</Eyebrow><Title>Notifications</Title></>; }
const styles = StyleSheet.create({cardTitle: {fontSize: 18, fontWeight: '800', color: colors.ink}});
