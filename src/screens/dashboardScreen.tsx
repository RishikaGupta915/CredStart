import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../constants/colors';
import { useApp } from '../context/appContext';

export default function StudentDashboard() {
  const navigation = useNavigation<any>();
  const { user, getActiveOrders, getHistoryOrders } = useApp();
  const welcomeOpacity = useRef(new Animated.Value(0)).current;
  const welcomeTranslate = useRef(new Animated.Value(10)).current;
  const welcomeScale = useRef(new Animated.Value(0.96)).current;
  const welcomeFloat = useRef(new Animated.Value(0)).current;
  const welcomeFlip = useRef(new Animated.Value(0)).current;
  const welcomePulse = useRef(new Animated.Value(0)).current;
  const [typedName, setTypedName] = useState('');

  const studentId = user && 'studentId' in user ? user.studentId : undefined;
  const studentCredits = user && 'credits' in user ? user.credits : 0;
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? 'Student';

  const activeOrders = getActiveOrders(studentId);
  const historyOrders = getHistoryOrders(studentId);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    setTypedName('');
    let i = 0;
    const typeInterval = setInterval(() => {
      setTypedName(firstName.slice(0, i + 1));
      i += 1;
      if (i >= firstName.length) {
        clearInterval(typeInterval);
      }
    }, 70);

    return () => clearInterval(typeInterval);
  }, [firstName]);

  useEffect(() => {
    let floatingAnimation: Animated.CompositeAnimation | null = null;
    let pulseAnimation: Animated.CompositeAnimation | null = null;

    Animated.parallel([
      Animated.timing(welcomeOpacity, {
        toValue: 1,
        duration: 520,
        useNativeDriver: true
      }),
      Animated.spring(welcomeTranslate, {
        toValue: 0,
        tension: 70,
        friction: 9,
        useNativeDriver: true
      }),
      Animated.spring(welcomeScale, {
        toValue: 1,
        tension: 75,
        friction: 9,
        useNativeDriver: true
      }),
      Animated.spring(welcomeFlip, {
        toValue: 1,
        tension: 60,
        friction: 8,
        useNativeDriver: true
      }),
      Animated.timing(welcomePulse, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true
      })
    ]).start(() => {
      floatingAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(welcomeFloat, {
            toValue: -4,
            duration: 1000,
            useNativeDriver: true
          }),
          Animated.timing(welcomeFloat, {
            toValue: 3,
            duration: 1000,
            useNativeDriver: true
          })
        ])
      );
      floatingAnimation.start();

      pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(welcomePulse, {
            toValue: 0,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true
          }),
          Animated.timing(welcomePulse, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true
          })
        ])
      );
      pulseAnimation.start();
    });

    return () => {
      floatingAnimation?.stop();
      pulseAnimation?.stop();
    };
  }, [
    welcomeFloat,
    welcomeOpacity,
    welcomeScale,
    welcomeTranslate,
    welcomeFlip,
    welcomePulse
  ]);

  const pulsingScale = Animated.multiply(
    welcomeScale,
    welcomePulse.interpolate({
      inputRange: [0, 1],
      outputRange: [0.98, 1.08]
    })
  );

  return (
    <SafeAreaView style={s.safe}>
      {/* Header */}
      <View style={s.header}>
        <View>
          <Animated.Text
            style={[
              s.welcomeText,
              {
                opacity: welcomeOpacity,
                transform: [
                  { perspective: 600 },
                  { translateY: welcomeTranslate },
                  { scale: pulsingScale },
                  {
                    rotateY: welcomeFlip.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['-80deg', '0deg']
                    })
                  },
                  { translateY: welcomeFloat }
                ]
              }
            ]}
          >
            Welcome {typedName || firstName}
          </Animated.Text>
          <Text style={s.greet}>{greeting},</Text>
          <Text style={s.name}>{user?.name}</Text>
        </View>
        <View style={s.avatarCircle}>
          <Text style={s.avatarText}>
            {user?.name
              ?.split(' ')
              .map((w) => w[0])
              .join('')
              .toUpperCase()
              .slice(0, 2)}
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Credits card */}
        <View style={s.creditsCard}>
          <View style={s.creditsInner}>
            <View style={s.creditsLabel}>
              <Ionicons name="wallet-outline" size={18} color={C.accent} />
              <Text style={s.creditsLabelText}>Credits Left</Text>
            </View>
            <Text style={s.creditsAmt}>Rs {studentCredits.toFixed(2)}</Text>
            <Text style={s.creditsSub}>Resets at end of month</Text>
          </View>
          <Ionicons
            name="star-outline"
            size={120}
            color="rgba(212,126,48,0.2)"
            style={s.bgIcon}
          />
        </View>

        {/* Quick actions grid */}
        <View style={s.grid}>
          {/* Eat Now */}
          <TouchableOpacity
            style={[s.card, s.cardSmall]}
            onPress={() => navigation.navigate('Order')}
            activeOpacity={0.85}
          >
            <View style={[s.cardIcon, { backgroundColor: C.accent10 }]}>
              <Ionicons name="fast-food-outline" size={22} color={C.accent} />
            </View>
            <Text style={s.cardTitle}>Eat Now</Text>
            <Text style={s.cardSub}>Place order</Text>
          </TouchableOpacity>

          {/* In Progress */}
          <TouchableOpacity
            style={[s.card, s.cardSmall]}
            onPress={() => navigation.navigate('InProgress')}
            activeOpacity={0.85}
          >
            <View style={[s.cardIcon, { backgroundColor: C.secondary10 }]}>
              <Ionicons name="time-outline" size={22} color={C.secondary} />
            </View>
            <View style={s.cardTitleRow}>
              <Text style={s.cardTitle}>In Progress</Text>
              {activeOrders.length > 0 && (
                <View style={s.countBadge}>
                  <Text style={s.countBadgeText}>{activeOrders.length}</Text>
                </View>
              )}
            </View>
            <Text style={s.cardSub}>Active orders</Text>
          </TouchableOpacity>

          {/* History */}
          <TouchableOpacity
            style={[s.card, s.cardFull]}
            onPress={() => navigation.navigate('History')}
            activeOpacity={0.85}
          >
            <View>
              <Text style={s.cardTitle}>History</Text>
              <Text style={s.cardSub}>
                {historyOrders.length} completed order
                {historyOrders.length !== 1 ? 's' : ''}
              </Text>
            </View>
            <View style={[s.cardIcon, { backgroundColor: C.primary10 }]}>
              <Ionicons name="time-outline" size={22} color={C.primary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Recent activity (if any active orders) */}
        {activeOrders.length > 0 && (
          <View style={s.recentSection}>
            <Text style={s.sectionTitle}>Active Order</Text>
            <TouchableOpacity
              style={s.recentCard}
              onPress={() => navigation.navigate('InProgress')}
              activeOpacity={0.85}
            >
              <View style={s.recentLeft}>
                <Text style={s.recentOrderId}>{activeOrders[0].orderId}</Text>
                <Text style={s.recentItems}>
                  {activeOrders[0].items.map((i) => i.name).join(', ')}
                </Text>
              </View>
              <View style={s.recentRight}>
                <Text style={s.recentAmt}>
                  Rs {activeOrders[0].total.toFixed(2)}
                </Text>
                <View style={s.preparingBadge}>
                  <View style={s.dot} />
                  <Text style={s.preparingText}>Preparing</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}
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
  greet: {
    fontSize: 15,
    color: C.primary60,
    fontWeight: '500'
  },
  welcomeText: {
    fontSize: 26,
    fontWeight: '700',
    color: C.accent,
    letterSpacing: -0.3,
    marginBottom: 4,
    textShadowColor: 'rgba(212,126,48,0.35)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    color: C.primary,
    letterSpacing: -0.3
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.primary10,
    shadowColor: C.primary,
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.accent
  },

  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 16
  },

  // Credits card
  creditsCard: {
    backgroundColor: C.primary,
    borderRadius: 24,
    padding: 24,
    overflow: 'hidden',
    shadowColor: C.primary,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6
  },
  creditsInner: { zIndex: 1 },
  creditsLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8
  },
  creditsLabelText: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(253,251,212,0.9)'
  },
  creditsAmt: {
    fontSize: 38,
    fontWeight: '700',
    color: C.white,
    letterSpacing: -1,
    marginBottom: 4
  },
  creditsSub: {
    fontSize: 12,
    color: 'rgba(253,251,212,0.6)'
  },
  bgIcon: {
    position: 'absolute',
    right: -30,
    bottom: -30
  },

  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.primary10,
    padding: 18,
    shadowColor: C.primary,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  cardSmall: {
    flex: 1,
    minWidth: 140
  },
  cardFull: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cardIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: C.primary
  },
  cardSub: {
    fontSize: 12,
    color: C.primary60,
    marginTop: 2
  },
  countBadge: {
    backgroundColor: C.secondary,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 1
  },
  countBadgeText: {
    color: C.white,
    fontSize: 11,
    fontWeight: '700'
  },

  // Recent
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 10
  },
  recentSection: { gap: 8 },
  recentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: C.accent20,
    shadowColor: C.accent,
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  recentLeft: { flex: 1, gap: 4 },
  recentOrderId: {
    fontSize: 16,
    fontWeight: '700',
    color: C.primary,
    fontVariant: ['tabular-nums']
  },
  recentItems: {
    fontSize: 12,
    color: C.primary60,
    marginRight: 8
  },
  recentRight: { alignItems: 'flex-end', gap: 6 },
  recentAmt: {
    fontSize: 15,
    fontWeight: '700',
    color: C.accent
  },
  preparingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: C.accent10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: C.accent
  },
  preparingText: {
    fontSize: 11,
    fontWeight: '600',
    color: C.accent
  }
});
