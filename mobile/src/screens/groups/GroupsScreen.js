import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { groupsAPI } from '../../services/api';
import ProgressBar from '../../components/ProgressBar';
import FAB from '../../components/FAB';
import { colors, spacing, fontSizes, radius, shadows } from '../../theme';

function formatFCFA(n) { return new Intl.NumberFormat('fr-FR').format(n); }

export default function GroupsScreen({ navigation }) {
  const [groups, setGroups] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const { groups: g } = await groupsAPI.list();
      setGroups(g);
    } catch {}
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const unsub = navigation.addListener('focus', load);
    return unsub;
  }, [navigation, load]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  function handleFAB() {
    navigation.navigate('CreateGroup');
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.headerSafe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>← </Text>
          </TouchableOpacity>
          <Text style={styles.title}>Mes Tontines</Text>
          <TouchableOpacity onPress={() => navigation.navigate('JoinGroup')}>
            <Text style={styles.joinText}>Rejoindre</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <FlatList
        data={groups}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => <GroupCard group={item} onPress={() => navigation.navigate('GroupDetail', { groupId: item.id })} />}
        ListEmptyComponent={<EmptyState onPress={() => navigation.navigate('CreateGroup')} />}
        showsVerticalScrollIndicator={false}
      />
      <FAB onPress={handleFAB} />
    </View>
  );
}

function GroupCard({ group, onPress }) {
  const memberCount = parseInt(group.member_count || 0);
  const paymentsThisCycle = parseInt(group.payments_this_cycle || 0);
  const progress = memberCount > 0 ? paymentsThisCycle / memberCount : 0;
  const totalCollected = paymentsThisCycle * parseInt(group.contribution_amount);
  const isPaid = group.my_position !== undefined;

  return (
    <TouchableOpacity style={[styles.card, shadows.sm]} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardName}>{group.name}</Text>
        {isPaid && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>Payé</Text>
          </View>
        )}
      </View>
      <Text style={styles.cardSub}>{memberCount} membres · Mensuel</Text>
      <ProgressBar progress={progress} style={styles.progress} />
      <View style={styles.cardFooter}>
        <Text style={styles.cycleText}>Cycle {group.current_cycle}/{group.max_members}</Text>
        <Text style={styles.collectedText}>{formatFCFA(totalCollected)} FCFA collectés</Text>
      </View>
    </TouchableOpacity>
  );
}

function EmptyState({ onPress }) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 48, marginBottom: spacing.md }}>🤝</Text>
      <Text style={styles.emptyTitle}>Aucun groupe pour l'instant</Text>
      <Text style={styles.emptyHint}>Créez votre première tontine ou rejoignez un groupe existant.</Text>
      <TouchableOpacity style={styles.emptyBtn} onPress={onPress}>
        <Text style={styles.emptyBtnText}>+ Créer une tontine</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerSafe: { backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  back: { fontSize: fontSizes.xl, color: colors.black },
  title: { fontSize: fontSizes.xl, fontWeight: '700', color: colors.black },
  joinText: { fontSize: fontSizes.sm, color: colors.primary, fontWeight: '600' },
  list: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 100 },
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  cardName: { fontSize: fontSizes.lg, fontWeight: '700', color: colors.black },
  badge: { backgroundColor: colors.badge, paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full },
  badgeText: { fontSize: fontSizes.xs, color: colors.badgeText, fontWeight: '600' },
  cardSub: { fontSize: fontSizes.sm, color: colors.gray500, marginBottom: spacing.sm },
  progress: { marginBottom: spacing.sm },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between' },
  cycleText: { fontSize: fontSizes.xs, color: colors.gray500 },
  collectedText: { fontSize: fontSizes.xs, color: colors.gray500 },
  empty: { alignItems: 'center', paddingTop: 80, paddingHorizontal: spacing.xl },
  emptyTitle: { fontSize: fontSizes.lg, fontWeight: '700', color: colors.black, marginBottom: spacing.xs },
  emptyHint: { fontSize: fontSizes.sm, color: colors.gray500, textAlign: 'center', lineHeight: 20, marginBottom: spacing.lg },
  emptyBtn: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, paddingVertical: 12, borderRadius: radius.full },
  emptyBtnText: { color: colors.white, fontWeight: '700', fontSize: fontSizes.md },
});
