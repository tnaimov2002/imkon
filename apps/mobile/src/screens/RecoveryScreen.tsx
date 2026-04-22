/**
 * RecoveryScreen — Recovery pathway with stage cards
 */
import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS, SHADOWS } from '../theme';

const STAGES = [
  { id: 1, title: 'Hujjatlar tayyorlash', icon: 'document-text', progress: 100, status: 'done' as const },
  { id: 2, title: 'Tibbiy tekshiruv', icon: 'medkit', progress: 100, status: 'done' as const },
  { id: 3, title: 'VTEK komissiyasi', icon: 'shield-checkmark', progress: 60, status: 'active' as const },
  { id: 4, title: 'Reabilitatsiya rejasi', icon: 'fitness', progress: 0, status: 'upcoming' as const },
  { id: 5, title: 'Ijtimoiy yordam', icon: 'heart', progress: 0, status: 'upcoming' as const },
];

export function RecoveryScreen() {
  const completedStages = STAGES.filter((s) => s.status === 'done').length;
  const overallProgress = Math.round((completedStages / STAGES.length) * 100);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Hero */}
        <LinearGradient
          colors={COLORS.gradientRecovery}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroBadge}>Sog'ayish yo'li</Text>
          <Text style={styles.heroTitle}>Qayta tiklanish bosqichlari</Text>
          <Text style={styles.heroSub}>Har bir qadam sizni maqsadga yaqinlashtiradi</Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{completedStages}/{STAGES.length}</Text>
              <Text style={styles.heroStatLabel}>Bosqich</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{overallProgress}%</Text>
              <Text style={styles.heroStatLabel}>Bajarildi</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Stage Cards */}
        {STAGES.map((stage, i) => (
          <TouchableOpacity key={stage.id} style={styles.stageCard} activeOpacity={0.8}>
            <View style={[styles.stageNumber, stage.status === 'done' && styles.stageNumberDone,
              stage.status === 'active' && styles.stageNumberActive]}>
              {stage.status === 'done' ? (
                <Ionicons name="checkmark" size={16} color="white" />
              ) : (
                <Text style={[styles.stageNumberText, stage.status === 'active' && { color: 'white' }]}>{stage.id}</Text>
              )}
            </View>
            {i < STAGES.length - 1 && <View style={[styles.stageLine, stage.status === 'done' && styles.stageLineDone]} />}
            <View style={styles.stageContent}>
              <View style={styles.stageHeader}>
                <Ionicons name={stage.icon as any} size={20} color={stage.status === 'done' ? COLORS.success : stage.status === 'active' ? COLORS.recovery : COLORS.textMuted} />
                <Text style={[styles.stageTitle, stage.status === 'done' && styles.stageTitleDone]}>
                  {stage.title}
                </Text>
                {stage.status === 'done' && (
                  <View style={styles.doneBadge}><Text style={styles.doneBadgeText}>✓ Bajarildi</Text></View>
                )}
                {stage.status === 'active' && (
                  <View style={styles.activeBadge}><Text style={styles.activeBadgeText}>Faol</Text></View>
                )}
              </View>
              {stage.status === 'active' && (
                <View style={styles.progressBar}>
                  <View style={[styles.progressFill, { width: `${stage.progress}%` }]} />
                </View>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg },
  hero: { borderRadius: RADIUS.lg, padding: SPACING.xxl, marginBottom: SPACING.xl },
  heroBadge: {
    fontSize: FONTS.bodyXs, fontWeight: '600', color: 'rgba(255,255,255,.8)',
    backgroundColor: 'rgba(255,255,255,.15)', alignSelf: 'flex-start',
    paddingHorizontal: SPACING.md, paddingVertical: 4, borderRadius: RADIUS.full, marginBottom: SPACING.sm,
  },
  heroTitle: { fontSize: FONTS.h1, fontWeight: '800', color: 'white', marginBottom: 8 },
  heroSub: { fontSize: FONTS.body, color: 'rgba(255,255,255,.8)', marginBottom: SPACING.lg },
  heroStats: { flexDirection: 'row', gap: SPACING.md },
  heroStat: {
    backgroundColor: 'rgba(255,255,255,.12)', borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
  },
  heroStatValue: { fontSize: FONTS.h3, fontWeight: '800', color: 'white' },
  heroStatLabel: { fontSize: FONTS.bodyXs, color: 'rgba(255,255,255,.7)' },

  stageCard: {
    flexDirection: 'row', alignItems: 'flex-start', marginBottom: SPACING.md,
    position: 'relative',
  },
  stageNumber: {
    width: 32, height: 32, borderRadius: RADIUS.full,
    backgroundColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center',
    marginRight: SPACING.md, zIndex: 1,
  },
  stageNumberDone: { backgroundColor: COLORS.success },
  stageNumberActive: { backgroundColor: COLORS.recovery },
  stageNumberText: { fontSize: FONTS.bodySm, fontWeight: '700', color: COLORS.textSecondary },
  stageLine: {
    position: 'absolute', left: 15, top: 32, width: 2, height: 40,
    backgroundColor: '#e5e7eb',
  },
  stageLineDone: { backgroundColor: COLORS.success },
  stageContent: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    padding: SPACING.lg, ...SHADOWS.sm,
  },
  stageHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  stageTitle: { flex: 1, fontSize: FONTS.body, fontWeight: '600', color: COLORS.text },
  stageTitleDone: { color: COLORS.textMuted },
  doneBadge: {
    backgroundColor: '#dcfce7', paddingHorizontal: SPACING.sm,
    paddingVertical: 2, borderRadius: RADIUS.full,
  },
  doneBadgeText: { fontSize: FONTS.bodyXs, fontWeight: '600', color: COLORS.success },
  activeBadge: {
    backgroundColor: COLORS.recoveryLight, paddingHorizontal: SPACING.sm,
    paddingVertical: 2, borderRadius: RADIUS.full,
  },
  activeBadgeText: { fontSize: FONTS.bodyXs, fontWeight: '600', color: COLORS.recovery },
  progressBar: {
    height: 4, backgroundColor: '#e5e7eb', borderRadius: 2,
    marginTop: SPACING.sm, overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.recovery, borderRadius: 2 },
});
