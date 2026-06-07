/**
 * MentorScreen — AI Mentor for mobile
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS, SHADOWS } from '../theme';

const GOALS = [
  { title: 'Har kuni 30 daqiqa mashq', emoji: '💚', progress: 60, color: '#16a34a' },
  { title: "Ingliz tilini B1 gacha", emoji: '📚', progress: 40, color: '#3b82f6' },
  { title: "Haftalik oilaviy tushlik", emoji: '🤝', progress: 75, color: '#d97706' },
];

const MOOD_OPTIONS = ['😢', '😕', '😐', '😊', '🤩'];

export function MentorScreen() {
  const [showMood, setShowMood] = useState(false);
  const [selectedMood, setSelectedMood] = useState<number | null>(null);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Hero */}
        <LinearGradient
          colors={COLORS.gradientMentor}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <Text style={styles.heroBadge}>IMKON Mentor</Text>
          <Text style={styles.heroTitle}>Xayrli kun! 👋</Text>
          <Text style={styles.heroSub}>Siz bugun ham ajoyib ish qilyapsiz!</Text>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>🔥 7</Text>
              <Text style={styles.heroStatLabel}>Kun streak</Text>
            </View>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>3/5</Text>
              <Text style={styles.heroStatLabel}>Maqsad</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Check-in */}
        <TouchableOpacity
          style={styles.checkinCard}
          onPress={() => setShowMood(!showMood)}
          activeOpacity={0.8}
        >
          <Ionicons name="sunny" size={22} color={COLORS.mentor} />
          <Text style={styles.checkinText}>Kundalik tekshiruv</Text>
          <Ionicons name={showMood ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        {showMood && (
          <View style={styles.moodSelector}>
            {MOOD_OPTIONS.map((emoji, i) => (
              <TouchableOpacity
                key={i}
                style={[styles.moodOption, selectedMood === i && styles.moodOptionSelected]}
                onPress={() => setSelectedMood(i)}
              >
                <Text style={styles.moodEmoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Goals */}
        <Text style={styles.sectionTitle}>Maqsadlarim</Text>
        {GOALS.map((goal) => (
          <View key={goal.title} style={styles.goalCard}>
            <Text style={styles.goalEmoji}>{goal.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.goalTitle}>{goal.title}</Text>
              <View style={styles.goalBar}>
                <View style={[styles.goalBarFill, { width: `${goal.progress}%`, backgroundColor: goal.color }]} />
              </View>
            </View>
            <Text style={[styles.goalPercent, { color: goal.color }]}>{goal.progress}%</Text>
          </View>
        ))}

        {/* AI Quote */}
        <View style={styles.quoteCard}>
          <Ionicons name="sparkles" size={18} color={COLORS.mentor} />
          <Text style={styles.quoteText}>
            "Eng katta g'alaba — o'z-o'zingizga ishonishdan boshlanadi."
          </Text>
          <Text style={styles.quoteAuthor}>— IMKON Mentor AI</Text>
        </View>

        {/* Feature Buttons */}
        <View style={styles.featureRow}>
          <TouchableOpacity style={styles.featureBtn}>
            <Ionicons name="book" size={22} color={COLORS.oila} />
            <Text style={styles.featureBtnText}>Jurnal</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.featureBtn}>
            <Ionicons name="analytics" size={22} color={COLORS.recovery} />
            <Text style={styles.featureBtnText}>AI tahlil</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.featureBtn}>
            <Ionicons name="trophy" size={22} color={COLORS.mentor} />
            <Text style={styles.featureBtnText}>Yutuqlar</Text>
          </TouchableOpacity>
        </View>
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
  heroTitle: { fontSize: FONTS.h1, fontWeight: '800', color: 'white', marginBottom: 4 },
  heroSub: { fontSize: FONTS.body, color: 'rgba(255,255,255,.8)', marginBottom: SPACING.lg },
  heroStats: { flexDirection: 'row', gap: SPACING.md },
  heroStat: {
    backgroundColor: 'rgba(255,255,255,.12)', borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm,
  },
  heroStatValue: { fontSize: FONTS.h4, fontWeight: '800', color: 'white' },
  heroStatLabel: { fontSize: FONTS.bodyXs, color: 'rgba(255,255,255,.7)' },

  checkinCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.mentorLight, borderRadius: RADIUS.md,
    padding: SPACING.lg, marginBottom: SPACING.md, borderWidth: 1, borderColor: '#fcd34d',
  },
  checkinText: { flex: 1, fontSize: FONTS.body, fontWeight: '700', color: '#92400e' },

  moodSelector: {
    flexDirection: 'row', justifyContent: 'space-around',
    backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    padding: SPACING.lg, marginBottom: SPACING.lg, ...SHADOWS.sm,
  },
  moodOption: {
    width: 52, height: 52, borderRadius: RADIUS.lg,
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: COLORS.border,
  },
  moodOptionSelected: { borderColor: COLORS.mentor, backgroundColor: COLORS.mentorLight },
  moodEmoji: { fontSize: 26 },

  sectionTitle: {
    fontSize: FONTS.h3, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md, marginTop: SPACING.sm,
  },
  goalCard: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
    backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    padding: SPACING.lg, marginBottom: SPACING.sm, ...SHADOWS.sm,
  },
  goalEmoji: { fontSize: 24 },
  goalTitle: { fontSize: FONTS.bodySm, fontWeight: '600', color: COLORS.text, marginBottom: 6 },
  goalBar: { height: 4, backgroundColor: '#e5e7eb', borderRadius: 2, overflow: 'hidden' },
  goalBarFill: { height: '100%', borderRadius: 2 },
  goalPercent: { fontSize: FONTS.bodySm, fontWeight: '800' },

  quoteCard: {
    backgroundColor: COLORS.mentorLight, borderRadius: RADIUS.md,
    padding: SPACING.lg, marginTop: SPACING.lg, marginBottom: SPACING.lg,
    borderLeftWidth: 3, borderLeftColor: COLORS.mentor,
  },
  quoteText: {
    fontSize: FONTS.body, fontStyle: 'italic', color: '#92400e', lineHeight: 22, marginTop: SPACING.sm,
  },
  quoteAuthor: { fontSize: FONTS.bodyXs, color: '#b45309', marginTop: SPACING.sm },

  featureRow: { flexDirection: 'row', gap: SPACING.sm },
  featureBtn: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    padding: SPACING.lg, alignItems: 'center', gap: SPACING.sm, ...SHADOWS.sm,
  },
  featureBtnText: { fontSize: FONTS.bodyXs, fontWeight: '600', color: COLORS.text },
});
