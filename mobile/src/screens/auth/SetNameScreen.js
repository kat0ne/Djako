import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { colors, spacing, fontSizes } from '../../theme';

export default function SetNameScreen() {
  const { updateUser } = useAuth();
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    if (!name.trim()) { setError('Votre nom est requis'); return; }
    setLoading(true);
    try {
      const data = await authAPI.updateProfile(name.trim());
      updateUser(data.user);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.emoji}><Text style={{ fontSize: 56 }}>👋</Text></View>
          <Text style={styles.title}>Comment vous appelez-vous ?</Text>
          <Text style={styles.subtitle}>Ce nom sera visible par les membres de vos groupes.</Text>
          <Input
            label="Votre nom complet"
            placeholder="Ex: Aminata Diallo"
            value={name}
            onChangeText={setName}
            autoFocus
            error={error}
          />
          <Button title="Commencer" onPress={handleSave} loading={loading} disabled={!name.trim()} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { flexGrow: 1, padding: spacing.lg, justifyContent: 'center' },
  emoji: { alignItems: 'center', marginBottom: spacing.xl },
  title: { fontSize: fontSizes.xxl, fontWeight: '800', color: colors.black, marginBottom: spacing.sm },
  subtitle: { fontSize: fontSizes.md, color: colors.gray500, marginBottom: spacing.xl, lineHeight: 22 },
});
