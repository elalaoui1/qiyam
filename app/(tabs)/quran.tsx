import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Link } from 'expo-router';
import { getSurahs, type Surah } from '@/utils/quran';

export default function QuranScreen() {
  const allSurahs = useMemo(() => getSurahs(), []);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSurahs = useMemo(() => {
    if (!searchQuery.trim()) return allSurahs;

    const query = searchQuery.toLowerCase();

    return allSurahs.filter((surah) => {
      const matchName =
        surah.name?.ar?.includes(query) ||
        (surah.name?.en || '').toLowerCase().includes(query) ||
        (surah.name?.transliteration || '').toLowerCase().includes(query);

      const matchAyah = surah.verses?.some((ayah) =>
        ayah.text?.ar?.includes(query) ||
        (ayah.text?.en || '').toLowerCase().includes(query)
      );

      return matchName || matchAyah;
    });
  }, [searchQuery, allSurahs]);

  const renderSurah = ({ item }: { item: Surah }) => (
    <Link
      key={item.number}
      href={{
        pathname: '/quran/[id]',
        params: { id: item.number },
      }}
      asChild
    >
      <TouchableOpacity style={styles.surahItem}>
        <View style={styles.surahInfo}>
          <Text style={styles.surahNumber}>{item.number}</Text>
          <Text style={styles.surahName}>{item.name.ar}</Text>
        </View>
        <View style={styles.surahMetadata}>
          <Text style={styles.versesCount}>{item.verses_count} آية</Text>
          <Text style={styles.revelationPlace}>{item.revelation_place.ar}</Text>
        </View>
      </TouchableOpacity>
    </Link>
  );

  return (
    <View style={styles.container}>
      <Image source={require('@/assets/quran.jpeg')} style={styles.image} />
      <Text style={styles.text}>قران برواية ورش</Text>

      <View style={styles.content}>
        {/* 🔍 Search Input */}
        <TextInput
          style={styles.searchInput}
          placeholder="ابحث عن سورة ..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        <FlatList
          data={filteredSurahs}
          renderItem={renderSurah}
          keyExtractor={(item) => item.number.toString()}
          initialNumToRender={10}
          ListEmptyComponent={
            <Text style={styles.noResults}>لم يتم العثور على نتائج</Text>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  content: {
    flex: 1,
    backgroundColor: '#111827',
    padding: 16,
    marginTop: -40,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  text: {
    position: 'absolute',
    left: 20,
    top: 75,
    color: '#C0C0C0',
    fontSize: 18,
    fontWeight: 'bold',
  },
  searchInput: {
    backgroundColor: '#1F2937',
    borderRadius: 10,
    padding: 12,
    color: '#F3F4F6',
    marginBottom: 16,
    fontFamily: 'Cairo-Regular',
  },
  noResults: {
    fontFamily: 'Cairo-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 30,
  },
  surahItem: {
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#374151',
  },
  surahInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  surahNumber: {
    fontFamily: 'Cairo-Bold',
    fontSize: 16,
    color: '#10B981',
    backgroundColor: '#064E3B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  surahName: {
    fontFamily: 'Amiri-Bold',
    fontSize: 20,
    color: '#F3F4F6',
  },
  surahMetadata: {
    alignItems: 'flex-end',
  },
  versesCount: {
    fontFamily: 'Cairo-Regular',
    fontSize: 14,
    color: '#9CA3AF',
  },
  revelationPlace: {
    fontFamily: 'Cairo-Regular',
    fontSize: 14,
    color: '#10B981',
  },
});
