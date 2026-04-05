import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { C } from '../constants/colors';
import type { MenuItem } from '../types/app';

/**
 * FoodItemCard
 * Props:
 *   item       – { id, name, credits, category, isNew? }
 *   quantity   – number (0 = not in cart)
 *   onAdd      – () => void
 *   onRemove   – () => void
 */
interface FoodItemCardProps {
  item: MenuItem;
  quantity?: number;
  onAdd: () => void;
  onRemove: () => void;
}

export default function FoodItemCard({
  item,
  quantity = 0,
  onAdd,
  onRemove
}: FoodItemCardProps) {
  const inCart = quantity > 0;
  const isNew = item.isNew;

  return (
    <View style={[s.card, isNew && s.cardNew]}>
      {/* Left icon */}
      <View style={[s.iconBox, isNew ? s.iconBoxNew : s.iconBoxDefault]}>
        {isNew && (
          <View style={s.newBadge}>
            <Text style={s.newBadgeText}>NEW</Text>
          </View>
        )}
        <Ionicons
          name={getCategoryIcon(item.category)}
          size={26}
          color={isNew ? C.secondary : C.accent}
        />
      </View>

      {/* Info */}
      <View style={s.info}>
        <Text style={s.name} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={[s.credits, isNew && s.creditsNew]}>
          ₹{item.credits.toFixed(2)}
        </Text>
      </View>

      {/* Controls */}
      <View style={s.controls}>
        {inCart ? (
          <View style={s.stepper}>
            <TouchableOpacity
              onPress={onRemove}
              style={s.stepBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="remove" size={16} color={C.accent} />
            </TouchableOpacity>

            <Text style={s.qty}>{quantity}</Text>

            <TouchableOpacity
              onPress={onAdd}
              style={s.stepBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="add" size={16} color={C.accent} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={onAdd}
            style={s.addBtn}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={20} color={C.white} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function getCategoryIcon(category: string): keyof typeof Ionicons.glyphMap {
  const map = {
    Sandwich: 'fast-food-outline',
    Burger: 'fast-food-outline',
    Toast: 'restaurant-outline',
    Snacks: 'nutrition-outline',
    Bakery: 'cafe-outline',
    Breakfast: 'sunny-outline',
    Lunch: 'restaurant-outline',
    Dinner: 'moon-outline',
    Special: 'star-outline'
  } as const;

  return (map[category as keyof typeof map] ??
    'restaurant-outline') as keyof typeof Ionicons.glyphMap;
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.primary10,
    gap: 12,
    shadowColor: C.primary,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  cardNew: {
    borderColor: C.secondary20,
    backgroundColor: 'rgba(189,90,43,0.04)'
  },

  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  iconBoxDefault: { backgroundColor: C.accent10 },
  iconBoxNew: { backgroundColor: C.secondary10 },

  newBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: C.secondary,
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 2,
    zIndex: 1
  },
  newBadgeText: {
    color: C.white,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5
  },

  info: {
    flex: 1,
    gap: 2
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: C.primary
  },
  credits: {
    fontSize: 13,
    fontWeight: '500',
    color: C.primary60
  },
  creditsNew: {
    color: C.secondary
  },

  controls: {
    alignItems: 'center'
  },

  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: C.accent,
    shadowOpacity: 0.3,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3
  },

  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.accent10,
    borderRadius: 12,
    paddingHorizontal: 4,
    gap: 4
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  qty: {
    minWidth: 20,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: C.accent
  }
});
