import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { C } from '../constants/colors';
import type { Order } from '../types/app';

export default function OrderCard({ order }: { order: Order }) {
  const isPreparing = order.status === 'preparing';

  return (
    <View style={[s.card, isPreparing && s.cardActive]}>
      {/* Header */}
      <View style={[s.header, isPreparing && s.headerActive]}>
        <View>
          <Text style={s.orderIdLabel}>Order Number</Text>
          <Text style={s.orderId}>{order.orderId}</Text>
        </View>
        <View style={[s.badge, isPreparing ? s.badgePreparing : s.badgeDone]}>
          {isPreparing ? (
            <View style={s.dot} />
          ) : (
            <Ionicons
              name="checkmark-circle-outline"
              size={12}
              color={C.primary}
            />
          )}
          <Text
            style={[
              s.badgeText,
              isPreparing ? s.badgeTextPreparing : s.badgeTextDone
            ]}
          >
            {isPreparing ? 'Preparing' : 'Completed'}
          </Text>
        </View>
      </View>

      {/* Items */}
      <View style={s.body}>
        {order.items.map((item, i) => (
          <View key={i} style={s.row}>
            <Text style={s.itemName}>
              {item.qty}× {item.name}
            </Text>
            <Text style={s.itemCredits}>
              ₹{(item.credits * item.qty).toFixed(2)}
            </Text>
          </View>
        ))}

        {/* Total */}
        <View style={s.totalRow}>
          <Text style={s.totalLabel}>Total</Text>
          <Text style={s.totalAmount}>₹{order.total.toFixed(2)}</Text>
        </View>

        {order.timestamp ? (
          <Text style={s.timestamp}>{order.timestamp}</Text>
        ) : null}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.primary10,
    overflow: 'hidden',
    shadowColor: C.primary,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginBottom: 12
  },
  cardActive: {
    borderColor: C.accent20
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: C.primary5,
    borderBottomWidth: 1,
    borderBottomColor: C.primary5
  },
  headerActive: {
    backgroundColor: C.accent10
  },

  orderIdLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: C.primary60,
    marginBottom: 2
  },
  orderId: {
    fontSize: 16,
    fontWeight: '700',
    color: C.primary,
    fontVariant: ['tabular-nums']
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 5
  },
  badgePreparing: { backgroundColor: C.accent10 },
  badgeDone: { backgroundColor: C.primary10 },

  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: C.accent
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700'
  },
  badgeTextPreparing: { color: C.accent },
  badgeTextDone: { color: C.primary },

  body: {
    padding: 16,
    gap: 6
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  itemName: {
    fontSize: 14,
    fontWeight: '500',
    color: C.primary,
    flex: 1
  },
  itemCredits: {
    fontSize: 13,
    fontWeight: '600',
    color: C.accent
  },

  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.primary10
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: C.primary60
  },
  totalAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: C.accent
  },

  timestamp: {
    fontSize: 11,
    color: C.primary40,
    marginTop: 4
  }
});
