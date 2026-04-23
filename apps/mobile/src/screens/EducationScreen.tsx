/**
 * EducationScreen — Browse courses and institutions
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS, SHADOWS } from '../theme';
import { supabase } from '../lib/supabase';

interface Institution {
  id: string;
  name: string;
  type: string;
  city: string;
  rating: number;
  is_accessible: boolean;
}

export function EducationScreen() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInstitutions();
  }, []);

  async function fetchInstitutions() {
    try {
      const { data } = await supabase
        .from('institutions')
        .select('id, name, type, city, rating, is_accessible')
        .order('rating', { ascending: false })
        .limit(20);
      setInstitutions(data ?? []);
    } catch {
      // Fallback data
      setInstitutions([
        { id: '1', name: 'TDPU', type: 'university', city: 'Toshkent', rating: 4.5, is_accessible: true },
        { id: '2', name: 'TATU', type: 'university', city: 'Toshkent', rating: 4.3, is_accessible: true },
        { id: '3', name: 'IT Park Academy', type: 'training_center', city: 'Toshkent', rating: 4.8, is_accessible: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const typeLabel = (t: string) => {
    const map: Record<string, string> = {
      university: '🎓 Universitet',
      college: '🏫 Kollej',
      training_center: '💻 O\'quv markaz',
      online_platform: '🌐 Onlayn',
    };
    return map[t] ?? t;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <LinearGradient
          colors={COLORS.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Ionicons name="school" size={28} color="white" />
          <Text style={styles.headerTitle}>Ta'lim</Text>
          <Text style={styles.headerSub}>
            Onlayn kurslar va ta'lim muassasalari
          </Text>
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{institutions.length}</Text>
            <Text style={styles.statLabel}>Muassasalar</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {institutions.filter(i => i.is_accessible).length}
            </Text>
            <Text style={styles.statLabel}>Qulay</Text>
          </View>
        </View>

        {/* Institution List */}
        <Text style={styles.sectionTitle}>Muassasalar</Text>

        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
        ) : (
          institutions.map((inst) => (
            <TouchableOpacity key={inst.id} style={styles.card} activeOpacity={0.85}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{inst.name}</Text>
                {inst.is_accessible && (
                  <View style={styles.accessBadge}>
                    <Ionicons name="accessibility" size={12} color="white" />
                  </View>
                )}
              </View>
              <Text style={styles.cardType}>{typeLabel(inst.type)}</Text>
              <View style={styles.cardFooter}>
                <View style={styles.cardMeta}>
                  <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.cardMetaText}>{inst.city}</Text>
                </View>
                <View style={styles.cardMeta}>
                  <Ionicons name="star" size={14} color="#f59e0b" />
                  <Text style={styles.cardMetaText}>{inst.rating}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { padding: SPACING.lg },
  header: {
    borderRadius: RADIUS.xl, padding: SPACING.xl,
    marginBottom: SPACING.lg, gap: 4,
  },
  headerTitle: { fontSize: FONTS.h1, fontWeight: '900', color: 'white' },
  headerSub: { fontSize: FONTS.bodySm, color: 'rgba(255,255,255,0.8)' },
  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  statCard: {
    flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, alignItems: 'center', ...SHADOWS.sm,
  },
  statValue: { fontSize: FONTS.h2, fontWeight: '800', color: COLORS.primary },
  statLabel: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary, marginTop: 2 },
  sectionTitle: {
    fontSize: FONTS.h3, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.sm, ...SHADOWS.sm,
  },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  cardTitle: { fontSize: FONTS.h4, fontWeight: '700', color: COLORS.text, flex: 1 },
  accessBadge: {
    backgroundColor: COLORS.success, width: 22, height: 22, borderRadius: 11,
    justifyContent: 'center', alignItems: 'center',
  },
  cardType: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary, marginTop: 4 },
  cardFooter: {
    flexDirection: 'row', gap: SPACING.lg, marginTop: SPACING.sm,
    paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: '#f3f4f6',
  },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardMetaText: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary },
});
