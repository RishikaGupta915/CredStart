import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../constants/colors';
import { useApp } from '../context/appContext';

export default function AdminDashboard() {
  const navigation = useNavigation<any>();
  const { logout, students, getAllActiveOrders } = useApp();

  const activeOrders = getAllActiveOrders();
  const totalCredits = students.reduce(
    (sum, student) => sum + student.credits,
    0
  );

  return (
    <SafeAreaView style={s.safe}>
      <View style={s.header}>
        <View>
          <Text style={s.headerSub}>Overview</Text>
          <Text style={s.headerTitle}>Admin Dashboard</Text>
        </View>
        <View style={s.headerRight}>
          <View style={s.adminBadge}>
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={C.white}
            />
          </View>
          <TouchableOpacity
            onPress={() => {
              void logout();
            }}
            style={s.logoutBtn}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={18} color={C.primary60} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={s.studentsCard}
          onPress={() => navigation.navigate('Students')}
          activeOpacity={0.88}
        >
          <View>
            <View style={s.cardLabelRow}>
              <Ionicons
                name="people-outline"
                size={16}
                color="rgba(253,251,212,0.85)"
              />
              <Text style={s.cardLabelText}>Total Enrolled</Text>
            </View>
            <Text style={s.bigNum}>{students.length.toLocaleString()}</Text>
            <Text style={s.cardSub}>Tap to view all</Text>
          </View>
          <Ionicons
            name="chevron-forward"
            size={22}
            color="rgba(253,251,212,0.6)"
          />
        </TouchableOpacity>

        <View style={s.statsRow}>
          <View style={s.statBox}>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color={C.accent}
            />
            <Text style={s.statNum}>{activeOrders.length}</Text>
            <Text style={s.statLabel}>Live Orders</Text>
          </View>
          <View style={[s.statBox, s.statBoxMid]}>
            <Ionicons name="wallet-outline" size={20} color={C.secondary} />
            <Text style={s.statNum}>Rs {totalCredits.toLocaleString()}</Text>
            <Text style={s.statLabel}>Total Credits</Text>
          </View>
          <View style={s.statBox}>
            <Ionicons name="restaurant-outline" size={20} color={C.primary} />
            <Text style={s.statNum}>33</Text>
            <Text style={s.statLabel}>Menu Items</Text>
          </View>
        </View>

        <TouchableOpacity
          style={s.actionFull}
          onPress={() => navigation.navigate('CheckOrders')}
          activeOpacity={0.88}
        >
          <View style={[s.actionIcon, { backgroundColor: C.accent10 }]}>
            <Ionicons name="list-outline" size={24} color={C.accent} />
          </View>
          <View style={s.actionText}>
            <Text style={s.actionTitle}>Check Orders</Text>
            <Text style={s.actionSub}>View and manage live student orders</Text>
          </View>
          {activeOrders.length > 0 && (
            <View style={s.liveBadge}>
              <View style={s.liveDot} />
              <Text style={s.liveBadgeText}>{activeOrders.length} New</Text>
            </View>
          )}
        </TouchableOpacity>

        <View style={s.grid}>
          <TouchableOpacity
            style={[s.gridCard, { flex: 1 }]}
            onPress={() => navigation.navigate('MealUpdate')}
            activeOpacity={0.88}
          >
            <View style={[s.gridIcon, { backgroundColor: C.secondary10 }]}>
              <Ionicons
                name="add-circle-outline"
                size={22}
                color={C.secondary}
              />
            </View>
            <Text style={s.gridTitle}>Meal Update</Text>
            <Text style={s.gridSub}>Add daily specials</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.gridCard, { flex: 1 }]}
            onPress={() => navigation.navigate('FixedMenu')}
            activeOpacity={0.88}
          >
            <View style={[s.gridIcon, { backgroundColor: C.primary10 }]}>
              <Ionicons name="book-outline" size={22} color={C.primary} />
            </View>
            <Text style={s.gridTitle}>Fixed Menu</Text>
            <Text style={s.gridSub}>View item list</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={s.studentsShortcut}
          onPress={() => navigation.navigate('Students')}
          activeOpacity={0.88}
        >
          <View style={[s.gridIcon, { backgroundColor: C.primary10 }]}>
            <Ionicons
              name="people-circle-outline"
              size={22}
              color={C.primary}
            />
          </View>
          <View style={s.actionText}>
            <Text style={s.actionTitle}>Enrolled Students</Text>
            <Text style={s.actionSub}>Search, view credits and profiles</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={C.primary40} />
        </TouchableOpacity>
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 12
  },
  headerSub: {
    fontSize: 12,
    fontWeight: '500',
    color: C.primary60
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: C.primary,
    letterSpacing: -0.3
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  adminBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: C.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  logoutBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: C.primary5,
    alignItems: 'center',
    justifyContent: 'center'
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    gap: 14
  },
  studentsCard: {
    backgroundColor: C.primary,
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: C.primary,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6
  },
  cardLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 6
  },
  cardLabelText: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(253,251,212,0.85)'
  },
  bigNum: {
    fontSize: 34,
    fontWeight: '800',
    color: C.white,
    letterSpacing: -1,
    marginBottom: 4
  },
  cardSub: {
    fontSize: 12,
    color: 'rgba(253,251,212,0.55)'
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: C.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.primary10,
    overflow: 'hidden'
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    gap: 4
  },
  statBoxMid: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: C.primary10
  },
  statNum: {
    fontSize: 16,
    fontWeight: '700',
    color: C.primary
  },
  statLabel: {
    fontSize: 11,
    color: C.primary60
  },
  actionFull: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.primary10,
    gap: 14,
    shadowColor: C.primary,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  actionText: { flex: 1, gap: 2 },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.primary
  },
  actionSub: {
    fontSize: 12,
    color: C.primary60
  },
  liveBadge: {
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
  liveBadgeText: {
    color: C.white,
    fontSize: 12,
    fontWeight: '700'
  },
  grid: {
    flexDirection: 'row',
    gap: 12
  },
  gridCard: {
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: C.primary10,
    shadowColor: C.primary,
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    gap: 10
  },
  gridIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  gridTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.primary
  },
  gridSub: {
    fontSize: 12,
    color: C.primary60
  },
  studentsShortcut: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.primary10,
    gap: 14,
    shadowColor: C.primary,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  }
});
