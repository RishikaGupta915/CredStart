import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo } from 'react';
import {
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../constants/colors';
import { FIXED_MENU } from '../data/menuData';

export default function FixedMenuScreen() {
  const navigation = useNavigation();

  const sections = useMemo(() => {
    const byCategory = FIXED_MENU.reduce<Record<string, typeof FIXED_MENU>>(
      (acc, item) => {
        if (!acc[item.category]) {
          acc[item.category] = [];
        }
        acc[item.category].push(item);
        return acc;
      },
      {}
    );

    return Object.keys(byCategory).map((category) => ({
      title: category,
      data: byCategory[category]
    }));
  }, []);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={s.backBtn}
          activeOpacity={0.8}
        >
          <Ionicons name="arrow-back" size={20} color={C.primary} />
        </TouchableOpacity>
        <View>
          <Text style={s.title}>Fixed Menu</Text>
          <Text style={s.sub}>Read-only base menu from PRD</Text>
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={s.sectionTitle}>{title}</Text>
        )}
        renderItem={({ item }) => (
          <View style={s.itemCard}>
            <Text style={s.itemName}>{item.name}</Text>
            <Text style={s.price}>{item.credits} credits</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.cream },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 14,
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
  title: { fontSize: 20, fontWeight: '700', color: C.primary },
  sub: { fontSize: 12, color: C.primary60 },
  list: { paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 24 },
  sectionTitle: {
    marginTop: 8,
    marginBottom: 8,
    fontSize: 13,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: 0.6,
    textTransform: 'uppercase'
  },
  itemCard: {
    padding: 12,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.primary10,
    backgroundColor: C.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  itemName: {
    color: C.primary,
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
    marginRight: 10
  },
  price: { color: C.accent, fontSize: 13, fontWeight: '700' }
});
