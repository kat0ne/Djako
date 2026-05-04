import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Share, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { groupsAPI, paymentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/Avatar';
import ProgressBar from '../../components/ProgressBar';
import FAB from '../../components/FAB';
import { colors, spacing, fontSizes, radius, shadows } from '../../theme';

function formatFCFA(n) { return new Intl.NumberFormat('fr-FR').format(n); }

export default function GroupDetailScreen({ route, navigation }) {
  const { groupId, isNew } = route.params;
  const { user } = useAuth();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [{ group: g, members: m }, s] = await Promise.all([
        groupsAPI.get(groupId),
        paymentsAPI.summary(groupId),
      ]);
      setGroup(g);
      setMembers(m);
      setSummary(s);
    } catch (e) {
      Alert.alert('Erreur', e.message);
    }
  }, [groupId]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (isNew) {
      Alert.alert('Groupe créé !', 'Partagez le code d\'invitation avec vos membres.');
    }
  }, [isNew]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  async function handleCopyCode() {
    if (!group) return;
    await Clipboard.setStringAsync(group.invite_code);
    Alert.alert('Copié !', `Code ${group.invite_code} copié dans le presse-papier`);
  }

  async function handleShare() {
    if (!group) return;
    await Share.share({
      message: `Rejoignez mon groupe de tontine "${group.name}" sur Djako !\nCode : ${group.invite_code}`,
    });
  }

  async function handleSendReminders() {
    try {
      const { message } = await paymentsAPI.remind(groupId);
      Alert.alert('Rappels envoyés', message);
    } catch (e) {
      Alert.alert('Erreur', e.message);
    }
  }

  async function handleNextCycle() {
    Alert.alert(
      'Cycle suivant',
      'Êtes-vous sûr de vouloir passer au cycle suivant ? Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            try {
              await paymentsAPI.nextCycle(groupId);
              await load();
            } catch (e) {
              Alert.alert('Erreur', e.message);
            }
          },
        },
      ]
    );
  }

  if (!group) return <View style={styles.loading}><Text style={styles.loadingText}>Chargement...</Text></View>;

  const paidCount = summary?.paid_count || 0;
  const memberCount = summary?.total_members || members.length;
  const progress = memberCount > 0 ? paidCount / memberCount : 0;
  const isAdmin = group.is_admin;

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.primary }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backWhite}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{group.name}</Text>
          {isAdmin ? (
            <TouchableOpacity onPress={handleShare}>
              <Text style={styles.shareBtn}>Partager</Text>
            </TouchableOpacity>
          ) : <View style={{ width: 60 }} />}
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Carte résumé */}
        <View style={[styles.card, shadows.sm]}>
          <View style={styles.statsRow}>
            <StatBlock label="Cotisation" value={`${formatFCFA(group.contribution_amount)} F`} />
            <StatBlock label="Cycle" value={`${group.current_cycle}`} />
            <StatBlock label="Membres" value={`${memberCount}/${group.max_members}`} />
          </View>
          <View style={styles.divider} />
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Collecté ce cycle</Text>
              <Text style={styles.progressCount}>{paidCount}/{memberCount}</Text>
            </View>
            <ProgressBar progress={progress} style={{ marginTop: 6 }} />
            <Text style={styles.collectedAmount}>
              {formatFCFA(summary?.total_collected || 0)} / {formatFCFA(summary?.expected_total || 0)} FCFA
            </Text>
          </View>

          {summary?.beneficiary && (
            <View style={styles.beneficiaryRow}>
              <Avatar name={summary.beneficiary.name} size={32} color={colors.primary} />
              <Text style={styles.beneficiaryText}>
                Bénéficiaire : <Text style={{ fontWeight: '700' }}>{summary.beneficiary.name || 'Membre'}</Text>
              </Text>
            </View>
          )}
        </View>

        {/* Code invitation */}
        <TouchableOpacity style={[styles.inviteCard, shadows.sm]} onPress={handleCopyCode}>
          <View>
            <Text style={styles.inviteLabel}>Code d'invitation</Text>
            <Text style={styles.inviteCode}>{group.invite_code}</Text>
          </View>
          <Text style={styles.copyIcon}>📋</Text>
        </TouchableOpacity>

        {/* Membres */}
        <Text style={styles.sectionTitle}>Membres</Text>
        {members.map((m) => (
          <MemberRow
            key={m.id}
            member={m}
            isMe={m.id === user?.id}
            isAdmin={isAdmin}
            group={group}
            onRecordPayment={() => navigation.navigate('RecordPayment', { groupId, member: m, cycleNumber: group.current_cycle, amount: group.contribution_amount })}
          />
        ))}

        {/* Actions admin */}
        {isAdmin && (
          <View style={styles.adminActions}>
            <Text style={styles.sectionTitle}>Actions admin</Text>
            <TouchableOpacity style={[styles.adminBtn, shadows.sm]} onPress={handleSendReminders}>
              <Text style={styles.adminBtnIcon}>📱</Text>
              <Text style={styles.adminBtnText}>Envoyer rappels WhatsApp</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.adminBtn, shadows.sm]} onPress={handleNextCycle}>
              <Text style={styles.adminBtnIcon}>⏭</Text>
              <Text style={styles.adminBtnText}>Passer au cycle suivant</Text>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB onPress={() => navigation.navigate('RecordPayment', {
        groupId,
        cycleNumber: group.current_cycle,
        amount: group.contribution_amount,
        members,
      })} />
    </View>
  );
}

function StatBlock({ label, value }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MemberRow({ member, isMe, isAdmin, group, onRecordPayment }) {
  const paid = member.paid_this_cycle;
  return (
    <View style={[styles.memberRow, shadows.sm]}>
      <View style={styles.positionBadge}>
        <Text style={styles.positionText}>{member.order_position}</Text>
      </View>
      <Avatar name={member.name} size={40} color={member.avatar_color || colors.primary} />
      <View style={styles.memberInfo}>
        <Text style={styles.memberName}>{member.name || member.phone}{isMe ? ' (vous)' : ''}</Text>
        <Text style={styles.memberPhone}>{member.phone}</Text>
      </View>
      {paid ? (
        <View style={styles.paidBadge}>
          <Text style={styles.paidText}>✓ Payé</Text>
        </View>
      ) : (
        (isAdmin || isMe) ? (
          <TouchableOpacity style={styles.recordBtn} onPress={onRecordPayment}>
            <Text style={styles.recordBtnText}>Enregistrer</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.unpaidBadge}>
            <Text style={styles.unpaidText}>En attente</Text>
          </View>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  loadingText: { color: colors.gray500 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: spacing.lg },
  backWhite: { fontSize: fontSizes.xl, color: colors.white },
  headerTitle: { fontSize: fontSizes.lg, fontWeight: '700', color: colors.white, flex: 1, textAlign: 'center' },
  shareBtn: { fontSize: fontSizes.sm, color: colors.white, fontWeight: '600' },
  body: { flex: 1 },
  bodyContent: { padding: spacing.lg },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: spacing.sm },
  statValue: { fontSize: fontSizes.lg, fontWeight: '800', color: colors.black, textAlign: 'center' },
  statLabel: { fontSize: fontSizes.xs, color: colors.gray500, marginTop: 2, textAlign: 'center' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  progressSection: {},
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressLabel: { fontSize: fontSizes.sm, color: colors.gray700, fontWeight: '500' },
  progressCount: { fontSize: fontSizes.sm, color: colors.primary, fontWeight: '700' },
  collectedAmount: { fontSize: fontSizes.xs, color: colors.gray500, marginTop: 4, textAlign: 'right' },
  beneficiaryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border },
  beneficiaryText: { fontSize: fontSizes.sm, color: colors.gray700 },
  inviteCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  inviteLabel: { fontSize: fontSizes.xs, color: colors.primary, fontWeight: '600', marginBottom: 2 },
  inviteCode: { fontSize: fontSizes.xxl, fontWeight: '800', color: colors.primaryDark, letterSpacing: 4 },
  copyIcon: { fontSize: 24 },
  sectionTitle: { fontSize: fontSizes.lg, fontWeight: '700', color: colors.black, marginBottom: spacing.sm, marginTop: spacing.sm },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  positionBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  positionText: { fontSize: fontSizes.xs, fontWeight: '700', color: colors.primary },
  memberInfo: { flex: 1 },
  memberName: { fontSize: fontSizes.sm, fontWeight: '600', color: colors.black },
  memberPhone: { fontSize: fontSizes.xs, color: colors.gray500 },
  paidBadge: { backgroundColor: colors.badge, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  paidText: { fontSize: fontSizes.xs, color: colors.badgeText, fontWeight: '700' },
  unpaidBadge: { backgroundColor: '#FFF3CD', paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
  unpaidText: { fontSize: fontSizes.xs, color: '#856404' },
  recordBtn: { backgroundColor: colors.primary, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.full },
  recordBtnText: { fontSize: fontSizes.xs, color: colors.white, fontWeight: '700' },
  adminActions: { marginTop: spacing.sm },
  adminBtn: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  adminBtnIcon: { fontSize: 20, marginRight: spacing.sm },
  adminBtnText: { flex: 1, fontSize: fontSizes.md, color: colors.black },
  chevron: { fontSize: fontSizes.lg, color: colors.gray500 },
});
