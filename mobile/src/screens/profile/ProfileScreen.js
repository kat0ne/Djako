import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../../components/Avatar';
import FAB from '../../components/FAB';
import { colors, spacing, fontSizes, radius, shadows } from '../../theme';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  function handleLogout() {
    Alert.alert('Se déconnecter', 'Êtes-vous sûr de vouloir vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: logout },
    ]);
  }

  async function handleInvite() {
    await Share.share({ message: 'Rejoignez Djako — gérez vos tontines facilement ! Téléchargez l\'app sur djako.ci' });
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={{ backgroundColor: colors.background }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Profil</Text>
          <View style={{ width: 24 }} />
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <Avatar name={user?.name} size={72} color={colors.primary} />
          <Text style={styles.userName}>{user?.name || 'Utilisateur'}</Text>
          <Text style={styles.userPhone}>{user?.phone}</Text>
        </View>

        {/* Infos */}
        <View style={[styles.section, shadows.sm]}>
          <MenuItem icon="📞" label="Numéro de téléphone" value={user?.phone} />
          <View style={styles.divider} />
          <MenuItem icon="🔒" label="Sécurité" onPress={() => {}} chevron />
          <View style={styles.divider} />
          <MenuItem icon="❓" label="Aide & Support" onPress={() => {}} chevron />
        </View>

        {/* Actions */}
        <View style={[styles.section, shadows.sm]}>
          <MenuItem icon="📤" label="Inviter un ami à rejoindre Djako" onPress={handleInvite} chevron />
          <View style={styles.divider} />
          <MenuItem icon="🎁" label="Utiliser le code promotionnel" onPress={() => {}} chevron />
        </View>

        {/* Déconnexion */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>→ Se déconnecter</Text>
        </TouchableOpacity>

        <View style={{ height: 100 }} />
      </ScrollView>

      <FAB onPress={() => navigation.navigate('CreateGroup')} />
    </View>
  );
}

function MenuItem({ icon, label, value, onPress, chevron }) {
  const content = (
    <View style={styles.menuItem}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <Text style={styles.menuLabel}>{label}</Text>
      {value && <Text style={styles.menuValue}>{value}</Text>}
      {chevron && <Text style={styles.chevron}>›</Text>}
    </View>
  );
  if (onPress) {
    return <TouchableOpacity onPress={onPress} activeOpacity={0.7}>{content}</TouchableOpacity>;
  }
  return content;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  back: { fontSize: fontSizes.xl, color: colors.black },
  title: { fontSize: fontSizes.xl, fontWeight: '700', color: colors.black },
  scroll: { paddingHorizontal: spacing.lg },
  avatarSection: { alignItems: 'center', paddingVertical: spacing.xl },
  userName: { fontSize: fontSizes.xl, fontWeight: '800', color: colors.black, marginTop: spacing.sm },
  userPhone: { fontSize: fontSizes.md, color: colors.gray500, marginTop: 4 },
  section: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md, paddingVertical: 14 },
  menuIcon: { fontSize: 18, marginRight: spacing.sm },
  menuLabel: { flex: 1, fontSize: fontSizes.md, color: colors.black },
  menuValue: { fontSize: fontSizes.sm, color: colors.gray500 },
  chevron: { fontSize: fontSizes.xl, color: colors.gray500 },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: spacing.md + 28 },
  logoutBtn: { alignItems: 'center', paddingVertical: spacing.md },
  logoutText: { fontSize: fontSizes.md, color: colors.danger, fontWeight: '700' },
});
