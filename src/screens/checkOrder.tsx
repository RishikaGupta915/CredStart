import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AdminOrderCard from '../components/AdminOrderCard';
import { C } from '../constants/colors';
import { useApp } from '../context/appContext';

const FILTERS = ['All', 'New', 'Completed'];

export default function CheckOrdersScreen() {
  const navigation = useNavigation();
  const { orders } = useApp();
  const [filter, setFilter] = useState('All');

  const filtered = orders.filter((o) => {
    if (filter === 'New') return o.status === 'preparing';
    if (filter === 'Completed') return o.status === 'completed';
    return true;
  });

  const newCount = orders.filter((o) => o.status === 'preparing').length;

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.backBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={C.primary} />
        </TouchableOpacity>
        <Text style={s.title}>Live Orders</Text>
        {newCount > 0 && (
          <View style={s.liveChip}>
            <View style={s.liveDot} />
            <Text style={s.liveChipText}>{newCount} new</Text>
          </View>
        )}
      </View>

      {/* Filter tabs */}
      <View style={s.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[s.filterChip, filter === f && s.filterChipActive]}
            activeOpacity={0.8}
          >
            <Text style={[s.filterText, filter === f && s.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Order list */}
      <FlatList
        data={filtered}
        keyExtractor={(o) => o.orderId}
        renderItem={({ item }) => <AdminOrderCard order={item} />}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons
              name="checkmark-done-circle-outline"
              size={52}
              color={C.primary20}
            />
            <Text style={s.emptyTitle}>No {filter.toLowerCase()} orders</Text>
            <Text style={s.emptySub}>All orders are cleared!</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.cream
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: C.primary10
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.primary5
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    color: C.primary,
    letterSpacing: -0.3
  },
  liveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.secondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.white
  },
  liveChipText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '700'
  },

  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.primary10
  },
  filterChipActive: {
    backgroundColor: C.primary,
    borderColor: C.primary
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: C.primary60
  },
  filterTextActive: {
    color: C.white
  },

  list: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 24,
    flexGrow: 1
  },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 10
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.primary
  },
  emptySub: {
    fontSize: 13,
    color: C.primary60
  }
});
