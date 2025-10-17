// app/tabs/quran-audio.tsx
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Link } from 'expo-router';
import { getSurahs } from '@/utils/quran';  // Assuming a utility function to get Surahs

export default function QuranAudioScreen() {
  const allSurahs = useMemo(() => getSurahs(), []);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSurahs = useMemo(() => {
    if (!searchQuery.trim()) return allSurahs;

    const query = searchQuery.toLowerCase();

    return allSurahs.filter((surah) => {
      const matchName =
        surah.name?.ar?.includes(query) ||
        (surah.name?.en || '').toLowerCase().includes(query);

      return matchName;
    });
  }, [searchQuery, allSurahs]);

  const renderSurah = ({ item }) => (
    <Link
      key={item.number}
      href={{
        pathname: '/quranAudio/[id]',
        params: { id: item.number },
      }}
      asChild
    >
      <TouchableOpacity style={styles.surahItem}>
        <Text style={styles.surahName}>{item.name.ar}</Text>
      </TouchableOpacity>
    </Link>
  );

  return (
    <View style={styles.container}>
       <Image source={require('@/assets/quran.jpeg')} style={styles.image} />
        <Text style={styles.text}>قران برواية ورش</Text>
       <Image source={require('@/assets/headphones.png')} style={styles.headphones} />
      <View style={styles.content} >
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
        ListEmptyComponent={<Text style={styles.noResults}>لم يتم العثور على نتائج</Text>}
      />
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    // padding: 20,
  },
  content: {
    padding: 16,
    flex: 1,
    backgroundColor: '#111827',
    marginTop: -40,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  headphones: {
    position: 'absolute',
    top: 92,
    left: 50,
    width: 70,
    height: 70,
    resizeMode: 'contain',
    transform: [{ rotate: '-20deg' }],
  },
  text: {
    position: 'absolute',
    left: 20,
    top: 70,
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
  },
  surahItem: {
    backgroundColor: '#1F2937',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  surahName: {
    fontSize: 18,
    color: '#F3F4F6',
  },
  noResults: {
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 20,
  },
});
