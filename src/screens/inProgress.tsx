import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import OrderCard from '../components/orderCard';
import { C } from '../constants/colors';
import { useApp } from '../context/appContext';

export default function InProgressScreen() {
  const navigation = useNavigation<any>();
  const { user, getActiveOrders } = useApp();
  const studentId = user && 'studentId' in user ? user.studentId : undefined;
  const activeOrders = getActiveOrders(studentId);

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
        <Text style={s.title}>In Progress</Text>
        {activeOrders.length > 0 && (
          <View style={s.badge}>
            <Text style={s.badgeText}>{activeOrders.length}</Text>
          </View>
        )}
      </View>

      <FlatList
        data={activeOrders}
        keyExtractor={(o) => o.orderId}
        renderItem={({ item }) => <OrderCard order={item} />}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <View style={s.emptyIcon}>
              <Ionicons name="time-outline" size={44} color={C.primary20} />
            </View>
            <Text style={s.emptyTitle}>No active orders</Text>
            <Text style={s.emptySub}>
              Your orders in progress will appear here.
            </Text>
            <TouchableOpacity
              style={s.eatBtn}
              onPress={() => navigation.navigate('Order')}
              activeOpacity={0.85}
            >
              <Text style={s.eatBtnText}>Place an Order</Text>
            </TouchableOpacity>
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
  badge: {
    backgroundColor: C.secondary,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 3
  },
  badgeText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '800'
  },

  list: {
    padding: 16,
    flexGrow: 1
  },

  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 12
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: C.primary5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.primary
  },
  emptySub: {
    fontSize: 14,
    color: C.primary60,
    textAlign: 'center',
    maxWidth: 240
  },
  eatBtn: {
    marginTop: 12,
    backgroundColor: C.accent,
    borderRadius: 14,
    paddingHorizontal: 28,
    paddingVertical: 12,
    shadowColor: C.accent,
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3
  },
  eatBtnText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14
  }
});
