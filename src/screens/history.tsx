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

export default function HistoryScreen() {
  const navigation = useNavigation<any>();
  const { user, getHistoryOrders } = useApp();
  const studentId = user && 'studentId' in user ? user.studentId : undefined;
  const history = getHistoryOrders(studentId);

  const totalSpent = history.reduce((s, o) => s + o.total, 0);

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
        <Text style={s.title}>Order History</Text>
      </View>

      {/* Stats banner */}
      {history.length > 0 && (
        <View style={s.statsBanner}>
          <View style={s.statItem}>
            <Text style={s.statValue}>{history.length}</Text>
            <Text style={s.statLabel}>Total Orders</Text>
          </View>
          <View style={s.statDivider} />
          <View style={s.statItem}>
            <Text style={s.statValue}>Rs {totalSpent.toFixed(2)}</Text>
            <Text style={s.statLabel}>Total Spent</Text>
          </View>
        </View>
      )}

      <FlatList
        data={history}
        keyExtractor={(o) => o.orderId}
        renderItem={({ item }) => <OrderCard order={item} />}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={s.empty}>
            <View style={s.emptyIcon}>
              <Ionicons name="receipt-outline" size={44} color={C.primary20} />
            </View>
            <Text style={s.emptyTitle}>No order history</Text>
            <Text style={s.emptySub}>
              Your completed orders will appear here.
            </Text>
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

  statsBanner: {
    flexDirection: 'row',
    backgroundColor: C.white,
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: C.primary10,
    shadowColor: C.primary,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 3
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: C.accent
  },
  statLabel: {
    fontSize: 12,
    color: C.primary60
  },
  statDivider: {
    width: 1,
    backgroundColor: C.primary10,
    marginVertical: 4
  },

  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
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
  }
});
