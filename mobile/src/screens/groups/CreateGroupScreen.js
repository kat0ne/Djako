import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { groupsAPI } from '../../services/api';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { colors, spacing, fontSizes, radius, shadows } from '../../theme';

export default function CreateGroupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('25000');
  const [frequency, setFrequency] = useState('mensuel');
  const [members, setMembers] = useState('4');
  const [cycleDay, setCycleDay] = useState('1');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!name.trim()) e.name = 'Nom requis';
    if (!amount || parseInt(amount) < 1000) e.amount = 'Minimum 1 000 FCFA';
    if (!members || parseInt(members) < 2 || parseInt(members) > 50) e.members = 'Entre 2 et 50 membres';
    return e;
  }

  async function handleCreate() {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setLoading(true);
    try {
      const { group } = await groupsAPI.create({
        name: name.trim(),
        contribution_amount: parseInt(amount),
        max_members: parseInt(members),
        cycle_day: parseInt(cycleDay),
      });
      navigation.replace('GroupDetail', { groupId: group.id, isNew: true });
    } catch (err) {
      setErrors({ general: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.headerRow}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={styles.back}>←</Text>
            </TouchableOpacity>
            <Text style={styles.title}>Nouvelle Tontine</Text>
            <View style={{ width: 24 }} />
          </View>

          {errors.general ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{errors.general}</Text>
            </View>
          ) : null}

          <Input
            label="Nom du groupe"
            placeholder="Ex: Épargne Famille"
            value={name}
            onChangeText={setName}
            error={errors.name}
          />

          <Input
            label="Montant cotisation (FCFA)"
            placeholder="25 000"
            value={amount}
            onChangeText={setAmount}
            keyboardType="number-pad"
            error={errors.amount}
          />

          <Text style={styles.fieldLabel}>Fréquence</Text>
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, frequency === 'hebdomadaire' && styles.toggleActive]}
              onPress={() => setFrequency('hebdomadaire')}
            >
              <Text style={[styles.toggleText, frequency === 'hebdomadaire' && styles.toggleTextActive]}>
                Hebdomadaire
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleBtn, frequency === 'mensuel' && styles.toggleActive]}
              onPress={() => setFrequency('mensuel')}
            >
              <Text style={[styles.toggleText, frequency === 'mensuel' && styles.toggleTextActive]}>
                Mensuel
              </Text>
            </TouchableOpacity>
          </View>

          <Input
            label="Nombre de membres"
            placeholder="4"
            value={members}
            onChangeText={setMembers}
            keyboardType="number-pad"
            error={errors.members}
          />

          <Input
            label="Jour du cycle (1-28)"
            placeholder="1"
            value={cycleDay}
            onChangeText={setCycleDay}
            keyboardType="number-pad"
          />

          <Button
            title="✓  Créer la tontine"
            onPress={handleCreate}
            loading={loading}
            style={{ marginTop: spacing.md }}
          />
          <View style={{ height: spacing.xl }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xl },
  back: { fontSize: fontSizes.xl, color: colors.black },
  title: { fontSize: fontSizes.xl, fontWeight: '700', color: colors.black },
  errorBanner: { backgroundColor: '#FEE2E2', borderRadius: radius.sm, padding: spacing.sm, marginBottom: spacing.md },
  errorBannerText: { color: colors.danger, fontSize: fontSizes.sm, textAlign: 'center' },
  fieldLabel: { fontSize: fontSizes.sm, color: colors.gray700, marginBottom: spacing.xs, fontWeight: '500' },
  toggleRow: { flexDirection: 'row', backgroundColor: colors.white, borderRadius: radius.full, padding: 4, marginBottom: spacing.md },
  toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.full },
  toggleActive: { backgroundColor: colors.primary },
  toggleText: { fontSize: fontSizes.sm, fontWeight: '600', color: colors.gray700 },
  toggleTextActive: { color: colors.white },
});
