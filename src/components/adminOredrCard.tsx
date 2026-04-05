import React, { useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { C } from '../constants/colors';
import { useApp } from '../context/appContext';
import type { Order } from '../types/app';

export default function AdminOrderCard({ order }: { order: Order }) {
  const { completeOrder } = useApp();
  const [toggled, setToggled] = useState(order.status === 'completed');
  const [slideAnim] = useState(new Animated.Value(toggled ? 1 : 0));

  const isPreparing = order.status === 'preparing' && !toggled;

  function handleToggle() {
    if (toggled) return; // can't un-complete
    const next = !toggled;
    setToggled(next);
    Animated.timing(slideAnim, {
      toValue: next ? 1 : 0,
      duration: 250,
      useNativeDriver: false
    }).start();
    if (next) {
      void completeOrder(order.orderId);
    }
  }

  const trackBg = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [C.primary20, C.accent]
  });
  const thumbTranslate = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 22]
  });

  return (
    <View style={[s.card, !isPreparing && s.cardDone]}>
      {/* Header */}
      <View style={[s.header, isPreparing && s.headerNew]}>
        <View style={{ gap: 2 }}>
          <View style={s.row}>
            <Text style={[s.orderId, !isPreparing && s.dimText]}>
              {order.orderId}
            </Text>
            {isPreparing && (
              <View style={s.newPill}>
                <Text style={s.newPillText}>NEW</Text>
              </View>
            )}
          </View>
          <Text style={s.subText}>
            Student: {order.studentName} · {order.studentId}
          </Text>
        </View>
        <Text style={[s.totalAmt, !isPreparing && s.dimText]}>
          ₹{order.total.toFixed(2)}
        </Text>
      </View>

      {/* Items */}
      <View style={s.body}>
        {order.items.map((item, i) => (
          <View key={i} style={s.itemRow}>
            <View style={s.bullet} />
            <Text style={[s.itemText, !isPreparing && s.dimText]}>
              {item.qty}× {item.name}
            </Text>
          </View>
        ))}

        <Text style={s.ts}>{order.timestamp}</Text>

        {/* Toggle row */}
        <View style={s.toggleRow}>
          <Text style={[s.toggleLabel, !isPreparing && s.dimText]}>
            {toggled ? 'Completed ✓' : 'Mark Completed'}
          </Text>

          <TouchableOpacity
            onPress={handleToggle}
            activeOpacity={0.8}
            disabled={toggled}
          >
            <Animated.View style={[s.track, { backgroundColor: trackBg }]}>
              <Animated.View
                style={[
                  s.thumb,
                  { transform: [{ translateX: thumbTranslate }] }
                ]}
              />
            </Animated.View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.accent20,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: C.primary,
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3
  },
  cardDone: {
    borderColor: C.primary10,
    opacity: 0.7
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.primary5
  },
  headerNew: {
    backgroundColor: C.accent10
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  orderId: {
    fontSize: 18,
    fontWeight: '700',
    color: C.primary,
    fontVariant: ['tabular-nums']
  },
  dimText: { color: C.primary60 },

  newPill: {
    backgroundColor: C.secondary,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2
  },
  newPillText: {
    color: C.white,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5
  },
  subText: {
    fontSize: 11,
    color: C.primary40,
    marginTop: 2
  },
  totalAmt: {
    fontSize: 16,
    fontWeight: '700',
    color: C.accent
  },

  body: {
    padding: 16,
    gap: 8
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: C.primary40
  },
  itemText: {
    fontSize: 14,
    color: C.primary,
    fontWeight: '500'
  },
  ts: {
    fontSize: 11,
    color: C.primary40,
    marginTop: 2
  },

  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.primary10
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: C.primary
  },

  track: {
    width: 48,
    height: 26,
    borderRadius: 13,
    padding: 3,
    justifyContent: 'center'
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.white,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2
  }
});
