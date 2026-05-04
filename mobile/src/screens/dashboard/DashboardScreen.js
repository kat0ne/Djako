import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { groupsAPI, paymentsAPI } from '../../services/api';
import Avatar from '../../components/Avatar';
import FAB from '../../components/FAB';
import { colors, spacing, fontSizes, radius, shadows } from '../../theme';

function formatFCFA(amount) {
  return new Intl.NumberFormat('fr-FR').format(amount);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [groups, setGroups] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [hideAmount, setHideAmount] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { groups: g } = await groupsAPI.list();
      setGroups(g);

      // Agréger les transactions récentes de tous les groupes
      const allPayments = [];
      let total = 0;
      for (const group of g) {
        try {
          const { payments } = await paymentsAPI.list(group.id);
          for (const p of payments) {
            allPayments.push({ ...p, group_name: group.name });
            if (p.payer_id === user?.id) total += p.amount;
          }
        } catch {}
      }
      allPayments.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setTransactions(allPayments.slice(0, 20));
      setTotalSavings(total);
    } catch {}
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Bonjour';
    if (h < 18) return 'Bon après-midi';
    return 'Bonsoir';
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />
      <SafeAreaView style={styles.header} edges={['top']}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greetingText}>{greeting()} 👋</Text>
            <Text style={styles.userName}>{user?.name || user?.phone}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <Avatar name={user?.name} size={42} color={colors.primaryDark} />
          </TouchableOpacity>
        </View>
        <View style={styles.balanceArea}>
          <Text style={styles.balanceLabel}>Épargne totale</Text>
          <View style={styles.balanceRow}>
            <Text style={styles.balanceAmount}>
              {hideAmount ? '••••••' : `${formatFCFA(totalSavings)} FCFA`}
            </Text>
            <TouchableOpacity onPress={() => setHideAmount(h => !h)} style={styles.eyeBtn}>
              <Text style={styles.eyeIcon}>{hideAmount ? '🙈' : '👁'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Actions rapides */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Groups')}>
            <Text style={styles.actionIcon}>👥</Text>
            <Text style={styles.actionLabel}>Groupes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Notifications')}>
            <Text style={styles.actionIcon}>🔔</Text>
            <Text style={styles.actionLabel}>Alertes</Text>
          </TouchableOpacity>
        </View>

        {/* Transactions récentes */}
        <Text style={styles.sectionTitle}>Transactions récentes</Text>
        {transactions.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucune transaction pour l'instant</Text>
            <Text style={styles.emptyHint}>Créez ou rejoignez un groupe de tontine</Text>
          </View>
        ) : (
          transactions.map((tx) => (
            <TransactionRow key={tx.id} tx={tx} userId={user?.id} />
          ))
        )}
        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB onPress={() => navigation.navigate('CreateGroup')} />
    </View>
  );
}

function TransactionRow({ tx, userId }) {
  const isSent = tx.payer_id === userId;
  const amount = isSent ? `-${formatFCFA(tx.amount)} F` : `+${formatFCFA(tx.amount)} F`;
  const amountColor = isSent ? colors.black : colors.positive;

  return (
    <View style={styles.txRow}>
      <View style={[styles.txIcon, { backgroundColor: isSent ? colors.primaryLight : '#FFF0E8' }]}>
        <Text style={{ fontSize: 16 }}>{isSent ? '↗' : '↙'}</Text>
      </View>
      <View style={styles.txInfo}>
        <Text style={styles.txGroup}>{tx.group_name}</Text>
        <Text style={styles.txDate}>{formatDate(tx.payment_date || tx.created_at)}</Text>
      </View>
      <Text style={[styles.txAmount, { color: amountColor }]}>{amount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.lg },
  greetingText: { fontSize: fontSizes.sm, color: 'rgba(255,255,255,0.8)' },
  userName: { fontSize: fontSizes.lg, fontWeight: '700', color: colors.white },
  balanceArea: { alignItems: 'center', paddingBottom: spacing.md },
  balanceLabel: { fontSize: fontSizes.sm, color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  balanceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  balanceAmount: { fontSize: fontSizes.xxxl, fontWeight: '800', color: colors.white },
  eyeBtn: { padding: 4 },
  eyeIcon: { fontSize: 18 },
  body: { flex: 1, marginTop: -20, borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: colors.background },
  bodyContent: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
  actionsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  actionCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    ...shadows.sm,
  },
  actionIcon: { fontSize: 28, marginBottom: 6 },
  actionLabel: { fontSize: fontSizes.sm, color: colors.gray700, fontWeight: '500' },
  sectionTitle: { fontSize: fontSizes.lg, fontWeight: '700', color: colors.black, marginBottom: spacing.md },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  txIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  txInfo: { flex: 1 },
  txGroup: { fontSize: fontSizes.md, fontWeight: '600', color: colors.black },
  txDate: { fontSize: fontSizes.xs, color: colors.gray500, marginTop: 2 },
  txAmount: { fontSize: fontSizes.md, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl },
  emptyText: { fontSize: fontSizes.md, color: colors.gray500, fontWeight: '600', marginBottom: 4 },
  emptyHint: { fontSize: fontSizes.sm, color: colors.gray300 },
});
