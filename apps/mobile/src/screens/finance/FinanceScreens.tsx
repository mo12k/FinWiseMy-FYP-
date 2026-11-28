import React, {useMemo, useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Body, Button, Card, DemoBanner, Eyebrow, Progress, Row, Screen, SectionHeader, Title, TransactionRow} from '../../components/ui';
import {useDemoStore} from '../../demo/DemoStore';
import {confirmedExpenseByCategory, confirmedWalletFlow, currency, percentageOf} from '../../models';
import type {RootStackParamList} from '../../navigation/routeTypes';
import {colors} from '../../theme/theme';

type Props<Name extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, Name>;

export function CashFlowScreen({navigation}: Props<'CashFlow'>) {
  const [period, setPeriod] = useState('This Month');
  const {openingWalletBalance, walletBalance, transactions} = useDemoStore();
  const flow = confirmedWalletFlow(transactions);
  const topUps = transactions.filter(item => item.type === 'Top up').reduce((sum, item) => sum + item.amount, 0);
  const received = transactions.filter(item => item.type === 'Transfer received').reduce((sum, item) => sum + item.amount, 0);
  const qrPayments = transactions.filter(item => item.type === 'QR payment').reduce((sum, item) => sum + item.amount, 0);
  const sent = transactions.filter(item => item.type === 'Transfer sent').reduce((sum, item) => sum + item.amount, 0);
  return <Screen><DemoBanner /><Eyebrow>Recorded wallet movement</Eyebrow><Title>Cash flow</Title><View style={styles.pills}>{['This Month', 'Previous Month', 'Quarter', 'Custom'].map(item => <FilterPill key={item} label={item} selected={period === item} onPress={() => setPeriod(item)} />)}</View><Body muted>Showing {period.toLowerCase()} demo figures.</Body><Card accent><Row label="Wallet inflows" value={currency(flow.inflow)} /><Row label="Wallet outflows" value={currency(flow.outflow)} /><View style={styles.divider} /><Row label="Net wallet flow" value={`+${currency(flow.net)}`} /></Card><Card><Text style={styles.cardTitle}>Flow breakdown</Text><Row label="Top ups" value={currency(topUps)} /><Body muted>Wallet funding, not earned income.</Body><Row label="Transfers received" value={currency(received)} /><Row label="QR payments" value={currency(qrPayments)} /><Row label="Transfers sent" value={currency(sent)} /></Card><Card><Text style={styles.cardTitle}>Balance reconciliation</Text><Row label="Opening wallet balance" value={currency(openingWalletBalance)} /><Row label="Net wallet flow" value={`+${currency(flow.net)}`} /><Row label="Current wallet balance" value={currency(walletBalance)} /><Body muted>Net flow measures activity in a selected period. Your wallet balance is the current amount available.</Body></Card><Button label="View Expense Categories" onPress={() => navigation.navigate('SpendingInsights')} /><Button label="View Transactions" variant="secondary" onPress={() => navigation.navigate('WalletTransactions')} /></Screen>;
}

export function SpendingInsightsScreen({navigation}: Props<'SpendingInsights'>) {
  const {transactions} = useDemoStore();
  const totals = confirmedExpenseByCategory(transactions);
  const categories = Object.entries(totals).map(([name, amount]) => ({name, amount}));
  const expenseTotal = categories.reduce((sum, item) => sum + item.amount, 0);
  return <Screen><DemoBanner /><Eyebrow>Confirmed expense spending</Eyebrow><Title>Spending insights</Title><Card accent><Text style={styles.bigValue}>{currency(expenseTotal)}</Text><Body muted>Expense-eligible payments · November 2026</Body></Card><Card><Text style={styles.cardTitle}>Spending by category</Text>{categories.map(category => <View key={category.name} style={styles.category}><Row label={category.name} value={`${currency(category.amount)} · ${Math.round(percentageOf(category.amount, expenseTotal))}%`} /><Progress value={percentageOf(category.amount, expenseTotal)} /><Button label={`Open ${category.name}`} variant="ghost" onPress={() => navigation.navigate('CategoryTransactions', {category: category.name})} /></View>)}</Card><Card><Text style={styles.cardTitle}>Compared with October</Text><Row label="Food" value="+RM 35.00" /><Row label="Transport" value="−RM 20.00" /><Row label="Shopping" value="+RM 10.00" /><Body muted>Demo trend based on confirmed simulated records only.</Body></Card></Screen>;
}

export function CategoryTransactionsScreen({route}: Props<'CategoryTransactions'>) {
  const {transactions} = useDemoStore();
  const shown = transactions.filter(item => item.category === route.params.category && item.expenseEligible);
  const total = shown.reduce((sum, item) => sum + item.amount, 0);
  return <Screen><Eyebrow>Confirmed expense spending</Eyebrow><Title>{route.params.category}</Title><Card accent><Row label="November total" value={currency(total)} /><Body muted>This total uses confirmed, expense-eligible wallet records.</Body></Card><SectionHeader title="Transactions" /><Card compact>{shown.length ? shown.map(item => <TransactionRow key={item.id} transaction={item} />) : <Body muted>No confirmed transactions in this category.</Body>}</Card></Screen>;
}

type TransactionFilter = 'All' | 'Money in' | 'Money out';
export function WalletTransactionsScreen() {
  const {transactions} = useDemoStore();
  const [filter, setFilter] = useState<TransactionFilter>('All');
  const shown = useMemo(() => transactions.filter(item => filter === 'All' || (filter === 'Money in' ? item.direction === 'inflow' : item.direction === 'outflow')), [filter, transactions]);
  return <Screen><DemoBanner /><Eyebrow>November 2026</Eyebrow><Title>Transactions</Title><View style={styles.pills}>{(['All', 'Money in', 'Money out'] as TransactionFilter[]).map(item => <FilterPill key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />)}</View><Card compact>{shown.map(transaction => <TransactionRow key={transaction.id} transaction={transaction} />)}</Card><Body muted>Amounts shown here are simulated. Transaction creation, verification, receipts and categorisation remain part of the wallet service.</Body></Screen>;
}

export function WalletActionScreen({route, navigation}: Props<'WalletAction'>) {
  return <Screen><DemoBanner /><Eyebrow>Wallet action preview</Eyebrow><Title>{route.params.action}</Title><Card accent><Text style={styles.cardTitle}>No money will move</Text><Body>This clickable route demonstrates where the {route.params.action.toLowerCase()} experience connects. Processing is not enabled in this GUI prototype.</Body></Card><Card><Row label="Mode" value="Navigation demo" /><Row label="Settlement" value="Not enabled" /><Body muted>The completed wallet flow will use its agreed NestJS service boundary and authoritative transaction records.</Body></Card><Button label="Return to Wallet" onPress={() => navigation.goBack()} /></Screen>;
}

function FilterPill({label, selected, onPress}: {label: string; selected: boolean; onPress: () => void}) { return <Pressable accessibilityRole="button" onPress={onPress} style={({pressed}) => [styles.pill, selected && styles.pillSelected, pressed && styles.pillPressed]}><Text style={[styles.pillText, selected && styles.pillTextSelected]}>{label}</Text></Pressable>; }

const styles = StyleSheet.create({pills: {flexDirection: 'row', flexWrap: 'wrap', gap: 8}, pill: {minHeight: 40, paddingHorizontal: 14, borderRadius: 99, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center'}, pillSelected: {backgroundColor: colors.primary, borderColor: colors.primary}, pillPressed: {opacity: 0.65}, pillText: {fontSize: 12, fontWeight: '800', color: colors.muted}, pillTextSelected: {color: '#FFF'}, divider: {height: 1, backgroundColor: colors.border, marginVertical: 8}, cardTitle: {fontSize: 18, fontWeight: '800', color: colors.ink}, bigValue: {fontSize: 34, fontWeight: '900', color: colors.ink}, category: {gap: 5, paddingVertical: 5}});
