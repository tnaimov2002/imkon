/**
 * EmploymentScreen — Browse vacancies with real Supabase data
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, FONTS, SHADOWS } from '../theme';
import { supabase } from '../lib/supabase';

interface Vacancy {
  id: string;
  title: string;
  company: string;
  location: string;
  employment_type: string;
  salary_min: number | null;
  salary_max: number | null;
  is_remote: boolean;
  is_accessible: boolean;
}

export function EmploymentScreen() {
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchVacancies();
  }, []);

  async function fetchVacancies() {
    try {
      const { data } = await supabase
        .from('vacancies')
        .select('id, title, company, location, employment_type, salary_min, salary_max, is_remote, is_accessible')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(20);
      setVacancies(data ?? []);
    } catch {
      // Fallback vacancies
      setVacancies([
        { id: '1', title: 'Frontend Developer', company: 'IT Park', location: 'Toshkent', employment_type: 'full_time', salary_min: 5000000, salary_max: 10000000, is_remote: true, is_accessible: true },
        { id: '2', title: 'Data Entry', company: 'UZUM', location: 'Toshkent', employment_type: 'part_time', salary_min: 3000000, salary_max: 5000000, is_remote: true, is_accessible: true },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const typeLabel = (t: string) => {
    const map: Record<string, string> = {
      full_time: "To'liq stavka",
      part_time: 'Yarim stavka',
      contract: 'Shartnoma',
      internship: 'Stajirovka',
    };
    return map[t] ?? t;
  };

  const formatSalary = (min: number | null, max: number | null) => {
    if (!min && !max) return 'Kelishiladi';
    const fmt = (n: number) => (n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : `${(n / 1000).toFixed(0)}K`);
    if (min && max) return `${fmt(min)} - ${fmt(max)} so'm`;
    if (min) return `${fmt(min)}+ so'm`;
    return `${fmt(max!)} gacha`;
  };

  const filtered = vacancies.filter(v =>
    !search || v.title.toLowerCase().includes(search.toLowerCase()) ||
    v.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Header */}
        <LinearGradient
          colors={['#7c3aed', '#6d28d9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <Ionicons name="business" size={28} color="white" />
          <Text style={styles.headerTitle}>Ish joylari</Text>
          <Text style={styles.headerSub}>
            {vacancies.length} ta aktiv vakansiya
          </Text>
        </LinearGradient>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={COLORS.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Vakansiya yoki kompaniya qidirish..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Vacancy List */}
        {loading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 20 }} />
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>Vakansiya topilmadi</Text>
          </View>
        ) : (
          filtered.map((v) => (
            <TouchableOpacity key={v.id} style={styles.card} activeOpacity={0.85}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{v.title}</Text>
                <View style={styles.badges}>
                  {v.is_remote && (
                    <View style={[styles.badge, styles.badgeRemote]}>
                      <Text style={styles.badgeText}>🏠 Masofaviy</Text>
                    </View>
                  )}
                  {v.is_accessible && (
                    <View style={[styles.badge, styles.badgeAccessible]}>
                      <Ionicons name="accessibility" size={10} color="white" />
                    </View>
                  )}
                </View>
              </View>
              <Text style={styles.cardCompany}>{v.company}</Text>
              <View style={styles.cardFooter}>
                <View style={styles.cardMeta}>
                  <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.cardMetaText}>{v.location}</Text>
                </View>
                <View style={styles.cardMeta}>
                  <Ionicons name="time-outline" size={14} color={COLORS.textSecondary} />
                  <Text style={styles.cardMetaText}>{typeLabel(v.employment_type)}</Text>
                </View>
              </View>
              <View style={styles.salaryRow}>
                <Text style={styles.salary}>{formatSalary(v.salary_min, v.salary_max)}</Text>
                <TouchableOpacity style={styles.applyBtn}>
                  <Text style={styles.applyText}>Ariza berish</Text>
                </TouchableOpacity>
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
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card, borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md, height: 44,
    marginBottom: SPACING.lg, ...SHADOWS.sm,
  },
  searchInput: {
    flex: 1, marginLeft: SPACING.sm,
    fontSize: FONTS.bodySm, color: COLORS.text,
  },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: FONTS.body, color: COLORS.textMuted, marginTop: 12 },
  card: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
    padding: SPACING.lg, marginBottom: SPACING.sm, ...SHADOWS.sm,
  },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
  },
  cardTitle: { fontSize: FONTS.h4, fontWeight: '700', color: COLORS.text, flex: 1 },
  badges: { flexDirection: 'row', gap: 4 },
  badge: {
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
  },
  badgeRemote: { backgroundColor: '#dbeafe' },
  badgeAccessible: {
    backgroundColor: COLORS.success, width: 18, height: 18,
    borderRadius: 9, justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 0,
  },
  badgeText: { fontSize: 9, color: '#2563eb', fontWeight: '600' },
  cardCompany: { fontSize: FONTS.bodySm, color: COLORS.textSecondary, marginTop: 2 },
  cardFooter: {
    flexDirection: 'row', gap: SPACING.lg, marginTop: SPACING.sm,
  },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardMetaText: { fontSize: FONTS.bodyXs, color: COLORS.textSecondary },
  salaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: SPACING.sm, paddingTop: SPACING.sm, borderTopWidth: 1, borderTopColor: '#f3f4f6',
  },
  salary: { fontSize: FONTS.body, fontWeight: '700', color: COLORS.success },
  applyBtn: {
    backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  applyText: { color: 'white', fontSize: FONTS.bodyXs, fontWeight: '700' },
});
