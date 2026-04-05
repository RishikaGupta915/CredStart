import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';
import FoodItemCard from '../components/foodItemCard';
import { C } from '../constants/colors';
import { useApp } from '../context/appContext';
import { CATEGORIES, FIXED_MENU } from '../data/menuData';

export default function EatNowScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const {
    user,
    cart,
    cartTotal,
    cartCount,
    dailyMenu,
    addToCart,
    removeFromCart,
    placeOrder,
    nextOrderNum
  } = useApp();

  const studentCredits = user && 'credits' in user ? user.credits : 0;

  const [activeCategory, setCategory] = useState('All');
  const [showSuccess, setSuccess] = useState(false);
  const [lastOrderId, setLastOrderId] = useState('');

  const successOpacity = useRef(new Animated.Value(0)).current;
  const successScale = useRef(new Animated.Value(0.85)).current;
  const checkBounce = useRef(new Animated.Value(0)).current;

  // Merge fixed + daily menu
  const allItems = [
    ...dailyMenu.map((i) => ({ ...i, isNew: true })),
    ...FIXED_MENU
  ];

  const filteredItems =
    activeCategory === 'All'
      ? allItems
      : allItems.filter((i) => i.category === activeCategory);

  // Include 'Daily' in category tabs if any exist
  const cats =
    dailyMenu.length > 0
      ? ['All', 'Daily', ...CATEGORIES.filter((c) => c !== 'All')]
      : CATEGORIES;

  const getQty = (id: string) => cart.find((c) => c.id === id)?.quantity ?? 0;

  // Place order

  async function handlePlaceOrder() {
    if (cartCount === 0) return;
    const orderId = `#${nextOrderNum}`;

    try {
      const placed = await placeOrder();
      if (!placed) {
        return;
      }

      setLastOrderId(orderId);
      showSuccessOverlay();
    } catch {
      // Error state is managed by shared context.
    }
  }

  function showSuccessOverlay() {
    setSuccess(true);
    Animated.parallel([
      Animated.timing(successOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true
      }),
      Animated.spring(successScale, {
        toValue: 1,
        tension: 80,
        friction: 8,
        useNativeDriver: true
      })
    ]).start();

    // Bounce icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(checkBounce, {
          toValue: -10,
          duration: 400,
          useNativeDriver: true
        }),
        Animated.timing(checkBounce, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true
        })
      ]),
      { iterations: 3 }
    ).start();

    setTimeout(() => {
      Animated.timing(successOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true
      }).start(() => {
        setSuccess(false);
        navigation.navigate('InProgress');
      });
    }, 2400);
  }

  // Render

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <View style={s.headerLeft}>
          <Text style={s.headerTitle}>Eat Now</Text>
        </View>
        <View style={s.balanceChip}>
          <Ionicons name="wallet-outline" size={14} color={C.accent} />
          <Text style={s.balanceText}>Rs {studentCredits.toFixed(2)}</Text>
        </View>
      </View>

      {/* Category tabs */}
      <View style={s.catWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.catScroll}
          style={s.catBar}
        >
          {cats.map((cat) => (
            <TouchableOpacity
              key={cat}
              onPress={() =>
                setCategory(
                  cat === 'Daily'
                    ? 'All' // show all with daily items first
                    : cat
                )
              }
              style={[s.catChip, activeCategory === cat && s.catChipActive]}
              activeOpacity={0.8}
            >
              <Text
                style={[s.catText, activeCategory === cat && s.catTextActive]}
              >
                {cat}
                {cat === 'Daily' ? ` (${dailyMenu.length})` : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Food list */}
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <FoodItemCard
            item={item}
            quantity={getQty(item.id)}
            onAdd={() => addToCart(item)}
            onRemove={() => removeFromCart(item.id)}
          />
        )}
        contentContainerStyle={[
          s.list,
          { paddingBottom: cartCount > 0 ? 140 : 24 }
        ]}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="restaurant-outline" size={48} color={C.primary20} />
            <Text style={s.emptyText}>No items in this category</Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Cart bar */}
      {cartCount > 0 && (
        <View style={[s.cartBar, { paddingBottom: insets.bottom + 12 }]}>
          <View style={s.cartInfo}>
            <View style={s.cartCountBadge}>
              <Text style={s.cartCountText}>{cartCount}</Text>
            </View>
            <Text style={s.cartLabel}>
              {cartCount} item{cartCount !== 1 ? 's' : ''}
            </Text>
          </View>
          <View style={s.cartRight}>
            <Text style={s.cartTotal}>Rs {cartTotal.toFixed(2)}</Text>
            <TouchableOpacity
              style={s.orderBtn}
              onPress={handlePlaceOrder}
              activeOpacity={0.85}
            >
              <Text style={s.orderBtnText}>Submit Order</Text>
              <Ionicons name="arrow-forward" size={16} color={C.white} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Success overlay */}
      {showSuccess && (
        <Animated.View style={[s.overlay, { opacity: successOpacity }]}>
          <Animated.View
            style={[s.successBox, { transform: [{ scale: successScale }] }]}
          >
            <Animated.View
              style={[
                s.checkCircle,
                { transform: [{ translateY: checkBounce }] }
              ]}
            >
              <Ionicons
                name="checkmark-done-outline"
                size={48}
                color={C.accent}
              />
            </Animated.View>
            <Text style={s.successTitle}>Order Placed!</Text>
            <Text style={s.successSub}>Your order number is</Text>
            <View style={s.orderIdBox}>
              <Text style={s.orderIdText}>{lastOrderId}</Text>
            </View>
            <Text style={s.successNote}>Taking you to order tracking...</Text>
          </Animated.View>
        </Animated.View>
      )}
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
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.primary10
  },
  headerLeft: { gap: 2 },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: C.primary,
    letterSpacing: -0.4
  },
  balanceChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.accent10,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12
  },
  balanceText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.accent
  },

  catWrap: {
    paddingVertical: 4,
    overflow: 'visible'
  },
  catBar: {
    flexGrow: 0,
    overflow: 'visible'
  },
  catScroll: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    gap: 8,
    alignItems: 'center'
  },
  catChip: {
    paddingHorizontal: 16,
    minHeight: 38,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.primary10,
    justifyContent: 'center',
    marginVertical: 2
  },
  catChipActive: {
    backgroundColor: C.accent,
    borderColor: C.accent,
    shadowColor: C.accent,
    shadowOpacity: 0.25,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3
  },
  catText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
    color: C.primary60,
    includeFontPadding: false
  },
  catTextActive: {
    color: C.white
  },

  list: {
    paddingHorizontal: 16,
    paddingTop: 8
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12
  },
  emptyText: {
    fontSize: 15,
    color: C.primary40
  },

  // Cart bar
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: C.white,
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: C.primary10,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: C.primary,
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 10,
    gap: 12
  },
  cartInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  cartCountBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.accent,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cartCountText: {
    color: C.white,
    fontSize: 11,
    fontWeight: '800'
  },
  cartLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: C.primary60
  },
  cartRight: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cartTotal: {
    fontSize: 17,
    fontWeight: '700',
    color: C.primary
  },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.accent,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: C.accent,
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4
  },
  orderBtnText: {
    color: C.white,
    fontSize: 14,
    fontWeight: '700'
  },

  // Success overlay
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(253,251,212,0.97)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100
  },
  successBox: {
    alignItems: 'center',
    gap: 14,
    padding: 24
  },
  checkCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: C.accent10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  successTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: C.primary,
    letterSpacing: -0.5
  },
  successSub: {
    fontSize: 14,
    color: C.primary60
  },
  orderIdBox: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.primary10,
    borderRadius: 16,
    paddingHorizontal: 28,
    paddingVertical: 12,
    shadowColor: C.primary,
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  orderIdText: {
    fontSize: 24,
    fontWeight: '800',
    color: C.accent,
    fontVariant: ['tabular-nums'],
    letterSpacing: 2
  },
  successNote: {
    fontSize: 13,
    color: C.primary40
  }
});
