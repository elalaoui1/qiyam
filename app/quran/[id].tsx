import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Animated } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { getSurahByNumber } from '@/utils/quran';
import { ArrowLeft } from 'lucide-react-native';
import { useFonts } from 'expo-font'; // Import useFonts hook

export default function SurahScreen() {
  const { id } = useLocalSearchParams();
  const surah = getSurahByNumber(Number(id));

  const slideAnim = useState(new Animated.Value(0))[0]; // For the sliding up effect

  const [selectedAyah, setSelectedAyah] = useState<{
    number: number;
    meaning: string;
    text: string;
  } | null>(null);

  // Load custom font from assets
  const [fontsLoaded] = useFonts({
    QuranSurah: require('@/assets/Aalmaghribi-pg74r.ttf'), // Path to your custom font
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>جاري تحميل الخط...</Text>
        <ActivityIndicator size="large" color="#4CAF50" />
        
      </View>
    );
  }

  const handleAyahClick = (verse: any) => {
    setSelectedAyah({
      number: verse.number,
      meaning: (verse.meaning || "معنى غير متوفر").replace(/\\n|\n/g, ''),
      text: verse.text.ar,
    });

    // Trigger the slide-up animation
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  // Close the details container
  const handleClose = () => {
    Animated.spring(slideAnim, {
      toValue: 0, // Hide the details container
      useNativeDriver: true,
    }).start();
  };

  if (!surah) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>السورة غير موجودة</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft color="#F3F4F6" size={24} />
          <Text style={styles.backButtonText}>العودة</Text>
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <Text style={styles.surahName}>{surah.name.ar}</Text>
          <Text style={styles.surahInfo}>
            {surah.revelation_place} • {surah.verses_count} آية
          </Text>
        </View>
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
       
        <View style={styles.versesContainer}>
          {surah.verses.map((verse, index) => (
            <TouchableOpacity key={verse.number} onPress={() => handleAyahClick(verse)}>
              <Text style={styles.verseInline}>
                {verse.text.ar}
                <Text style={styles.verseNumber}> ﴿{verse.number}﴾ </Text>
                {(index + 1) % 3 === 0 && '\n'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Meaning and details container */}
      {selectedAyah && (
        <Animated.View
          style={[
            styles.detailsContainer,
            {
              transform: [{ translateY: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [400, 0], // The div starts from bottom (400px) and slides up to top (0)
              })}],
            },
          ]}
        >
          {/* Close button */}
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>X</Text>
          </TouchableOpacity>

          <Text style={styles.ayahText}>{selectedAyah.text}</Text>
          <Text style={styles.ayahMeaning}>{selectedAyah.meaning}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    backgroundColor: '#1F2937',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: -20,
    marginTop: 25,
  },
  backButtonText: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#F3F4F6',
    marginLeft: 8,
  },
  titleContainer: {
    alignItems: 'center',
  },
  surahName: {
    fontFamily: 'Amiri-Bold',
    fontSize: 28,
    color: '#F3F4F6',
    marginBottom: 4,
  },
  surahInfo: {
    fontFamily: 'Cairo-Regular',
    fontSize: 14,
    color: '#9CA3AF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 10,
  },
  scrollContainer: {
    paddingBottom: 40,
  },

  versesContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    paddingTop: 20,
  },
  verseInline: {
    flexShrink: 1,
    flexWrap: 'wrap',
    color: '#F3F4F6',
    fontFamily: 'QuranSurah', // Custom font applied here
    fontSize: 22,
    lineHeight: 40,
    textAlign: 'center',
    marginVertical: 4,
    marginHorizontal: 2,
  },
  verseNumber: {
    fontFamily: 'QuranSurah', // Custom font applied here
    fontSize: 24,
    color: '#10B981',
    borderRadius: 50,
    paddingHorizontal: 8,
    marginHorizontal: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#374151',
  },
  errorText: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#EF4444',
    textAlign: 'center',
    marginTop: 20,
  },
  detailsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1F2937',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#374151',
    borderRadius: 20,
    alignItems: 'center',
    zIndex: 10, // To ensure the details div stays above the content
  },
  closeButton: {
    position: 'absolute',
    top: 0,
    right: 10,
    padding: 8,
  },
  closeButtonText: {
    color: '#878589',
    fontSize: 16,
    fontFamily: 'Cairo-Bold',
  },
  ayahText: {
    fontFamily: 'QuranSurah', // Apply the custom font
    fontSize: 22,
    color: '#DBDCDE',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 20,
  },
  ayahMeaning: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    marginBottom: 20,
    color: '#F3F4F6',
    textAlign: 'center',
  },
  loadingText: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#F3F4F6',
    textAlign: 'center',
    marginTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111827',
  },
});
