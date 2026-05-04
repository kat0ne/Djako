import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { paymentsAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Avatar from '../../components/Avatar';
import { colors, spacing, fontSizes, radius, shadows } from '../../theme';

function formatFCFA(n) { return new Intl.NumberFormat('fr-FR').format(n); }

export default function RecordPaymentScreen({ route, navigation }) {
  const { groupId, member, members, cycleNumber, amount } = route.params;
  const { user } = useAuth();

  const [selectedMember, setSelectedMember] = useState(member || null);
  const [paymentAmount, setPaymentAmount] = useState(amount ? String(amount) : '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const memberList = members || (member ? [member] : []);

  async function handleSubmit() {
    if (!selectedMember) { Alert.alert('Erreur', 'Sélectionnez un membre'); return; }
    if (!paymentAmount || parseInt(paymentAmount) < 1) { Alert.alert('Erreur', 'Montant invalide'); return; }

    setLoading(true);
    try {
      await paymentsAPI.create(groupId, {
        payer_id: selectedMember.id,
        amount: parseInt(paymentAmount),
        cycle_number: cycleNumber,
        notes: notes.trim() || undefined,
      });
      Alert.alert('Paiement enregistré !', `Cotisation de ${formatFCFA(parseInt(paymentAmount))} FCFA enregistrée pour ${selectedMember.name || selectedMember.phone}.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.back}>←</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Enregistrer un paiement</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.cycleChip}>
            <Text style={styles.cycleText}>Cycle {cycleNumber}</Text>
          </View>

          {memberList.length > 1 && (
            <>
              <Text style={styles.fieldLabel}>Membre</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
                {memberList.map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.memberChip, selectedMember?.id === m.id && styles.memberChipActive]}
                    onPress={() => setSelectedMember(m)}
                  >
                    <Avatar name={m.name} size={32} color={selectedMember?.id === m.id ? colors.white : (m.avatar_color || colors.primary)} />
                    <Text style={[styles.memberChipName, selectedMember?.id === m.id && styles.memberChipNameActive]}>
                      {m.name || m.phone}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

          {selectedMember && memberList.length === 1 && (
            <View style={[styles.memberSelected, shadows.sm]}>
              <Avatar name={selectedMember.name} size={48} color={selectedMember.avatar_color || colors.primary} />
              <View style={{ marginLeft: spacing.md }}>
                <Text style={styles.selectedName}>{selectedMember.name || selectedMember.phone}</Text>
                <Text style={styles.selectedPhone}>{selectedMember.phone}</Text>
              </View>
            </View>
          )}

          <Input
            label="Montant (FCFA)"
            placeholder="25 000"
            value={paymentAmount}
            onChangeText={setPaymentAmount}
            keyboardType="number-pad"
          />

          <Input
            label="Notes (optionnel)"
            placeholder="Ex: Paiement en espèces"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            style={{ marginBottom: spacing.lg }}
          />

          <Button
            title={`Confirmer — ${formatFCFA(parseInt(paymentAmount) || 0)} FCFA`}
            onPress={handleSubmit}
            loading={loading}
            disabled={!selectedMember || !paymentAmount}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.lg },
  back: { fontSize: fontSizes.xl, color: colors.black },
  title: { fontSize: fontSizes.lg, fontWeight: '700', color: colors.black },
  cycleChip: { alignSelf: 'flex-start', backgroundColor: colors.primaryLight, paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.full, marginBottom: spacing.lg },
  cycleText: { fontSize: fontSizes.sm, color: colors.primary, fontWeight: '700' },
  fieldLabel: { fontSize: fontSizes.sm, color: colors.gray700, marginBottom: spacing.xs, fontWeight: '500' },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    marginRight: spacing.sm,
    gap: 8,
    ...shadows.sm,
  },
  memberChipActive: { backgroundColor: colors.primary },
  memberChipName: { fontSize: fontSizes.sm, color: colors.black, fontWeight: '600' },
  memberChipNameActive: { color: colors.white },
  memberSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  selectedName: { fontSize: fontSizes.md, fontWeight: '700', color: colors.black },
  selectedPhone: { fontSize: fontSizes.sm, color: colors.gray500 },
});
