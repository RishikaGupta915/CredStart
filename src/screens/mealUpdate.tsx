import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../constants/colors';
import { useApp } from '../context/appContext';
import { DAILY_MENU_CATEGORIES } from '../data/menuData';

export default function MealUpdateScreen() {
  const navigation = useNavigation();
  const { addDailyItem, removeDailyItem, dailyMenu } = useApp();

  const [name, setName] = useState('');
  const [credits, setCredits] = useState('');
  const [category, setCategory] = useState(DAILY_MENU_CATEGORIES[0]);
  const [error, setError] = useState('');

  const canSubmit = useMemo(
    () => name.trim().length > 1 && Number(credits) > 0,
    [credits, name]
  );

  async function handleAdd() {
    if (!canSubmit) {
      setError('Add valid item name and credits.');
      return;
    }

    try {
      await addDailyItem({
        id: `daily-${Date.now()}`,
        name: name.trim(),
        credits: Number(credits),
        category,
        isNew: true
      });

      setName('');
      setCredits('');
      setError('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to add daily item.'
      );
    }
  }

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
        <Text style={s.title}>Daily Menu Update</Text>
      </View>

      <View style={s.formCard}>
        <Text style={s.label}>Item Name</Text>
        <TextInput
          style={s.input}
          value={name}
          onChangeText={(v) => {
            setName(v);
            setError('');
          }}
          placeholder="Example: Choco Pastry"
          placeholderTextColor={C.primary40}
        />

        <Text style={s.label}>Credits</Text>
        <TextInput
          style={s.input}
          value={credits}
          onChangeText={(v) => {
            setCredits(v.replace(/[^0-9]/g, ''));
            setError('');
          }}
          keyboardType="number-pad"
          placeholder="120"
          placeholderTextColor={C.primary40}
        />

        <Text style={s.label}>Category</Text>
        <View style={s.categoryRow}>
          {DAILY_MENU_CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[s.catChip, category === cat && s.catChipActive]}
              onPress={() => setCategory(cat)}
              activeOpacity={0.85}
            >
              <Text style={[s.catText, category === cat && s.catTextActive]}>
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error ? <Text style={s.error}>{error}</Text> : null}

        <TouchableOpacity
          onPress={handleAdd}
          style={[s.submitBtn, !canSubmit && s.submitBtnDisabled]}
          activeOpacity={0.85}
        >
          <Ionicons name="add-circle-outline" size={18} color={C.white} />
          <Text style={s.submitText}>Add To Daily Menu</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={dailyMenu}
        keyExtractor={(item) => item.id}
        contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <View style={s.itemCard}>
            <View style={s.itemInfo}>
              <Text style={s.itemName}>{item.name}</Text>
              <Text style={s.itemMeta}>
                {item.category} - {item.credits} credits
              </Text>
            </View>
            <TouchableOpacity
              onPress={async () => {
                try {
                  await removeDailyItem(item.id);
                } catch (err) {
                  setError(
                    err instanceof Error
                      ? err.message
                      : 'Failed to remove daily item.'
                  );
                }
              }}
              style={s.removeBtn}
            >
              <Ionicons name="trash-outline" size={18} color={C.secondary} />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={s.emptyWrap}>
            <Text style={s.emptyText}>No daily items added yet.</Text>
          </View>
        }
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
  formCard: {
    margin: 16,
    padding: 16,
    backgroundColor: C.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.primary10,
    gap: 8
  },
  label: { fontSize: 13, fontWeight: '600', color: C.primary },
  input: {
    borderWidth: 1,
    borderColor: C.primary20,
    borderRadius: 12,
    backgroundColor: C.white,
    height: 44,
    paddingHorizontal: 12,
    color: C.primary,
    marginBottom: 6
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.primary10,
    backgroundColor: C.primary5
  },
  catChipActive: { backgroundColor: C.accent, borderColor: C.accent },
  catText: { color: C.primary60, fontSize: 12, fontWeight: '600' },
  catTextActive: { color: C.white },
  error: { color: C.secondary, fontSize: 12, marginTop: 2 },
  submitBtn: {
    marginTop: 4,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexDirection: 'row',
    backgroundColor: C.accent
  },
  submitBtnDisabled: { opacity: 0.55 },
  submitText: { color: C.white, fontSize: 14, fontWeight: '700' },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.primary10,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10
  },
  itemInfo: { flex: 1, gap: 2 },
  itemName: { fontSize: 15, fontWeight: '700', color: C.primary },
  itemMeta: { fontSize: 12, color: C.primary60 },
  removeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.secondary10
  },
  emptyWrap: { alignItems: 'center', paddingTop: 20 },
  emptyText: { color: C.primary60, fontSize: 13 }
});
