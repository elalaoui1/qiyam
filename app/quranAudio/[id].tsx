import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { Audio } from 'expo-av';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ArrowLeft} from 'lucide-react-native';

const QuranAudioDetails = () => {
  const { params } = useRoute();
  const { id } = params; // Get Surah ID from the route params
  const [surahDetails, setSurahDetails] = useState<any>(null);
  const [sound, setSound] = useState<any>(null);
  const [isPlayingIndex, setIsPlayingIndex] = useState<number | null>(null); // Track the index of the currently playing audio
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  useEffect(() => {
    const fetchSurahDetails = async () => {
      try {
        const response = await fetch(`https://quran.i8x.net/api/surah/${id}`);
        const data = await response.json();
        const filteredAudio = data.result.audio.filter(
          (audio: any) => audio.rewaya.ar === 'ورش عن نافع'
        );
        setSurahDetails({ ...data.result, audio: filteredAudio });
      } catch (error) {
        console.error('Error fetching Surah details:', error);
        setError('Could not fetch Surah details');
      } finally {
        setLoading(false);
      }
    };

    fetchSurahDetails();
  }, [id]);

  // Play the selected audio and stop the previous one
  const playAudio = async (uri: string, index: number) => {
    try {
      // Stop previous audio before playing the new one
      if (sound) {
        await sound.stopAsync();
      }

      const { sound: newSound } = await Audio.Sound.createAsync({ uri });
      setSound(newSound);
      await newSound.playAsync();
      setIsPlayingIndex(index); // Set the currently playing index
    } catch (error) {
      console.error('Error playing audio:', error);
      setError('Error playing the audio');
    }
  };

  const stopAudio = async () => {
    try {
      if (sound) {
        await sound.stopAsync();
        setIsPlayingIndex(null); // Reset the playing index
      }
    } catch (error) {
      console.error('Error stopping audio:', error);
      setError('Error stopping the audio');
    }
  };

  // Stop audio when navigating away
  useFocusEffect(
    React.useCallback(() => {
      return () => {
        stopAudio(); // Stop audio when the screen is about to be left
      };
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>جاري تحميل القراء...</Text>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  if (error) {
    return <Text>{error}</Text>;
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => {
          stopAudio(); // Stop the audio before going back
          navigation.goBack();
        }}
        style={styles.backButton}
      >
        <ArrowLeft color="#F3F4F6" size={24} />
         <Text style={styles.backButtonText}>العودة</Text>
      </TouchableOpacity>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.surahName}>{surahDetails?.name.ar}</Text>
        <Text style={styles.riwayaName}>{surahDetails?.audio?.[0]?.rewaya.ar}</Text>
        {surahDetails?.audio?.map((audio: any, index: number) => (
          <View key={index} style={styles.card}>
            <View style={styles.cardContent}>
              <Text style={styles.reciterName}>{audio.reciter.ar}</Text>
              <TouchableOpacity
                style={styles.playPauseButton}
                onPress={() => isPlayingIndex === index ? stopAudio() : playAudio(audio.link, index)} // Only toggle the audio at this index
              >
                <MaterialCommunityIcons
                  name={isPlayingIndex === index ? 'pause' : 'play'}
                  size={15}
                  color="#fff"
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111827',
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
  scrollView: {
    marginTop: 40,
  },
  surahName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#fff',
  },
  loadingText: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#F3F4F6',
    textAlign: 'center',
    marginTop: 20,
  },
  riwayaName: {
    fontSize: 18,
    textAlign: 'center',
    marginVertical: 10,
    color: '#ccc',
  },
  card: {
    backgroundColor: '#1F2937',
    borderRadius: 8,
    padding: 15,
    marginVertical: 10,
    width: '100%',
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reciterName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  playPauseButton: {
    padding: 10,
    backgroundColor: '#4CAF50',
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default QuranAudioDetails;
