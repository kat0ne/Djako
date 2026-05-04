import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { groupsAPI } from '../../services/api';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { colors, spacing, fontSizes, radius, shadows } from '../../theme';

function formatFCFA(n) { return new Intl.NumberFormat('fr-FR').format(n); }

export default function JoinGroupScreen({ navigation }) {
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [loadingJoin, setLoadingJoin] = useState(false);
  const [error, setError] = useState('');

  async function handlePreview() {
    if (code.trim().length < 4) { setError('Code invalide'); return; }
    setError('');
    setLoadingPreview(true);
    try {
      const { group } = await groupsAPI.getByInviteCode(code.trim().toUpperCase());
      setPreview(group);
    } catch (e) {
      setError(e.message);
      setPreview(null);
    } finally {
      setLoadingPreview(false);
    }
  }

  async function handleJoin() {
    setLoadingJoin(true);
    try {
      const { group_id } = await groupsAPI.join(code.trim().toUpperCase());
      navigation.replace('GroupDetail', { groupId: group_id });
    } catch (e) {
      Alert.alert('Erreur', e.message);
    } finally {
      setLoadingJoin(false);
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
            <Text style={styles.title}>Rejoindre un groupe</Text>
            <View style={{ width: 24 }} />
          </View>

          <Input
            label="Code d'invitation"
            placeholder="Ex: AB3XYZ"
            value={code}
            onChangeText={t => { setCode(t.toUpperCase()); setPreview(null); }}
            autoCapitalize="characters"
            error={error}
          />

          <Button
            title="Rechercher le groupe"
            onPress={handlePreview}
            loading={loadingPreview}
            disabled={!code.trim()}
            variant="outline"
            style={{ marginBottom: spacing.lg }}
          />

          {preview && (
            <View style={[styles.previewCard, shadows.sm]}>
              <Text style={styles.previewName}>{preview.name}</Text>
              <Text style={styles.previewAdmin}>Créé par {preview.admin_name}</Text>
              <View style={styles.previewStats}>
                <PreviewStat label="Cotisation" value={`${formatFCFA(preview.contribution_amount)} FCFA`} />
                <PreviewStat label="Membres" value={`${preview.member_count}/${preview.max_members}`} />
              </View>
              <Button
                title="Rejoindre ce groupe"
                onPress={handleJoin}
                loading={loadingJoin}
                style={{ marginTop: spacing.md }}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function PreviewStat({ label, value }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Text style={{ fontSize: fontSizes.lg, fontWeight: '800', color: colors.black }}>{value}</Text>
      <Text style={{ fontSize: fontSizes.xs, color: colors.gray500 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.xl },
  back: { fontSize: fontSizes.xl, color: colors.black },
  title: { fontSize: fontSizes.xl, fontWeight: '700', color: colors.black },
  previewCard: { backgroundColor: colors.white, borderRadius: radius.lg, padding: spacing.md },
  previewName: { fontSize: fontSizes.xl, fontWeight: '800', color: colors.black, marginBottom: 2 },
  previewAdmin: { fontSize: fontSizes.sm, color: colors.gray500, marginBottom: spacing.md },
  previewStats: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md },
});
