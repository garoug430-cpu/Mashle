import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BORDER, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { useGameFeedback } from '@/hooks/useGameFeedback';
import type { FoodItem } from '@/types';

export const FoodCard = React.memo(function FoodCard({ food }: { food: FoodItem }) {
  const { colors } = useAuth();
  const { triggerTap } = useGameFeedback();
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable
      onPress={() => {
        triggerTap();
        setExpanded((v) => !v);
      }}
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceElevated,
          borderColor: expanded ? colors.primary : colors.border,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={[styles.iconBox, { backgroundColor: colors.goldSoft }]}>
          <Ionicons name="restaurant" size={22} color={colors.gold} />
        </View>
        <View style={styles.titleCol}>
          <Text style={[TYPOGRAPHY.h3, { color: colors.text }]}>{food.name}</Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.textMuted }]}>
            {food.category} • {food.servingSize}
          </Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={colors.textMuted}
        />
      </View>

      <View style={styles.macroRow}>
        <View style={[styles.macroPill, { backgroundColor: colors.infoSoft }]}>
          <Text style={[TYPOGRAPHY.micro, { color: colors.info }]}>
            Protein {food.proteinG}g
          </Text>
        </View>
        <View style={[styles.macroPill, { backgroundColor: colors.successSoft }]}>
          <Text style={[TYPOGRAPHY.micro, { color: colors.success }]}>
            Karbo {food.carbsG}g
          </Text>
        </View>
        <View style={[styles.macroPill, { backgroundColor: colors.surface }]}>
          <Text style={[TYPOGRAPHY.micro, { color: colors.text }]}>
            {food.calories} kkal
          </Text>
        </View>
      </View>

      <Text style={[TYPOGRAPHY.body, { color: colors.text }]}>{food.benefits}</Text>

      {expanded ? (
        <View style={[styles.tipsBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[TYPOGRAPHY.caption, { color: colors.primary }]}>Sebelum Latihan:</Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>{food.preWorkoutTip}</Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.success, marginTop: SPACING.sm }]}>
            Sesudah Latihan:
          </Text>
          <Text style={[TYPOGRAPHY.caption, { color: colors.text }]}>{food.postWorkoutTip}</Text>
        </View>
      ) : null}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: RADIUS.card,
    borderWidth: BORDER.cardWidth,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleCol: {
    flex: 1,
  },
  macroRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  macroPill: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.chip,
  },
  tipsBox: {
    borderRadius: RADIUS.sm + 2,
    borderWidth: 1,
    padding: SPACING.sm + 4,
  },
});
