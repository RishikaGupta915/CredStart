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

export default function StudentsScreen() {
  const navigation = useNavigation();
  const { students } = useApp();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return students;
    }
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q)
    );
  }, [query, students]);

  const totalCredits = useMemo(
    () => filtered.reduce((sum, s) => sum + s.credits, 0),
    [filtered]
  );

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Ionicons name="arrow-back" size={20} color={C.primary} />
        </TouchableOpacity>
        <Text style={s.title}>Students</Text>
      </View>

      <View style={s.searchWrap}>
        <Ionicons name="search-outline" size={18} color={C.primary40} />
        <TextInput
          style={s.searchInput}
          placeholder="Search by name, id or email"
          placeholderTextColor={C.primary40}
          value={query}
          onChangeText={setQuery}
        />
      </View>

      <View style={s.metaRow}>
        <Text style={s.metaText}>{filtered.length} student(s)</Text>
        <Text style={s.metaText}>Total credits: {totalCredits}</Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.studentId}
        contentContainerStyle={s.list}
        renderItem={({ item }) => (
          <View style={s.card}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>
                {item.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .toUpperCase()
                  .slice(0, 2)}
              </Text>
            </View>
            <View style={s.info}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.sub}>{item.studentId}</Text>
              <Text style={s.sub}>{item.email}</Text>
            </View>
            <View style={s.creditsPill}>
              <Text style={s.creditsText}>{item.credits}</Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={s.emptyWrap}>
            <Text style={s.emptyText}>No students found for this search.</Text>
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
  searchWrap: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: C.primary20,
    borderRadius: 12,
    backgroundColor: C.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8
  },
  searchInput: { flex: 1, height: 44, color: C.primary },
  metaRow: {
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  metaText: { color: C.primary60, fontSize: 12, fontWeight: '600' },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  card: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.primary10,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.accent10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: { color: C.accent, fontWeight: '700' },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 14, fontWeight: '700', color: C.primary },
  sub: { fontSize: 12, color: C.primary60 },
  creditsPill: {
    minWidth: 48,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: C.accent10,
    alignItems: 'center'
  },
  creditsText: { color: C.accent, fontSize: 12, fontWeight: '800' },
  emptyWrap: { alignItems: 'center', paddingTop: 20 },
  emptyText: { color: C.primary60, fontSize: 13 }
});
