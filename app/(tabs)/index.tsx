import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { PrayerTimes, Coordinates, CalculationMethod } from 'adhan';
import { format } from 'date-fns';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as TaskManager from 'expo-task-manager';
import * as BackgroundFetch from 'expo-background-fetch';
import moment from 'moment-hijri';  // Import moment-hijri


const BACKGROUND_PRAYER_TASK = 'background-prayer-check';

const hadithBooks = [
  { id: 'abu-daud', available: 4419 , ar_name: 'أبو داود'},
  { id: 'ahmad', available: 4305 , ar_name: 'أحمد'},
  { id: 'bukhari', available: 6638  , ar_name: 'البخاري'},
  { id: 'darimi', available: 2949 , ar_name: 'الدارمي'},
  { id: 'ibnu-majah', available: 4285  , ar_name: 'ابن ماجه'},
  { id: 'malik', available: 1587  , ar_name: 'مالك'},
  { id: 'muslim', available: 4930 , ar_name: 'مسلم'},
  { id: 'nasai', available: 5364  , ar_name: 'النسائي'},
  { id: 'tirmidzi', available: 3625  , ar_name: 'الترمذي'},
];


Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function HomeScreen() {
  const [location, setLocation] = useState(null);
  const [prayerTimes, setPrayerTimes] = useState(null);
  const [currentHadith, setCurrentHadith] = useState(0);
  const [nextPrayer, setNextPrayer] = useState(null);
  const [hadith, setHadith] = useState(null); // State to store current hadith
  const [loading, setLoading] = useState(false); // State to track loading status
  const [sound, setSound] = useState(null);
  const [hijriDate, setHijriDate] = useState('');  // State to store Hijri date


  useEffect(() => {
    loadLocationAndPrayerTimes();
    // get random hadith per day
    const { bookId, number } = getRandomHadith();
    fetchHadith(bookId, number);

     // Load the sound
     const loadSound = async () => {
      const { sound } = await Audio.Sound.createAsync(
        require('@/assets/adan.mp3') // You can use the sound of Adhan here
      );
      setSound(sound);
    };
    loadSound();


    // Set Hijri date
    const currentHijriDate = moment().format('iD iMMMM iYYYY'); // Get Hijri date
    setHijriDate(currentHijriDate);  // Set it in the state
  }, []); // Empty dependency array means this runs once on mount


  useEffect(() => {
    const registerBackgroundTask = async () => {
      const status = await BackgroundFetch.getStatusAsync();
      if (status === BackgroundFetch.Status.Available) {
        await BackgroundFetch.registerTaskAsync(BACKGROUND_PRAYER_TASK, {
          minimumInterval: 60 * 15, // كل 15 دقيقة
          stopOnTerminate: false,
          startOnBoot: true,
        });
      }
    };
  
    registerBackgroundTask();
  }, []);

  const getRandomHadith = () => {
    const randomBook = hadithBooks[Math.floor(Math.random() * hadithBooks.length)];
    const randomNumber = Math.floor(Math.random() * randomBook.available) + 1;
    return { bookId: randomBook.id, number: randomNumber };
  };
  
  // Function to fetch hadith based on the given number
  const fetchHadith = async (bookId, number) => {
    setLoading(true);
    try {
      const response = await fetch(`https://api.hadith.gading.dev/books/${bookId}/${number}`);
      const data = await response.json();
      if (data.code === 200) {
        setHadith(data.data);
      } else {
        console.error('Failed to fetch hadith');
      }
    } catch (error) {
      console.error('Error fetching hadith:', error);
    }
    setLoading(false);
  };
  

  const handleNext = () => {
    const { bookId, number } = getRandomHadith();
    fetchHadith(bookId, number);
  };
  
  const handlePrevious = () => {
    const { bookId, number } = getRandomHadith();
    fetchHadith(bookId, number);
  };
  

 

  const loadLocationAndPrayerTimes = async () => {
    try {
      const savedLocation = await AsyncStorage.getItem('userLocation');
      if (savedLocation) {
        const locationData = JSON.parse(savedLocation);
        setLocation(locationData);
        calculatePrayerTimes(locationData);
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({});
          await AsyncStorage.setItem('userLocation', JSON.stringify(location));
          setLocation(location);
          calculatePrayerTimes(location);
        }
      }
    } catch (error) {
      console.error('Error loading location:', error);
    }
  };

  const calculatePrayerTimes = async (location) => {
    const coordinates = new Coordinates(
      location.coords.latitude,
      location.coords.longitude
    );
    const date = new Date();
    const prayerTimes = new PrayerTimes(coordinates, date, CalculationMethod.MuslimWorldLeague());
    setPrayerTimes(prayerTimes);

      // Save to AsyncStorage
  try {
    await AsyncStorage.setItem('prayerTimes', JSON.stringify({
      fajr: prayerTimes.fajr,
      dhuhr: prayerTimes.dhuhr,
      asr: prayerTimes.asr,
      maghrib: prayerTimes.maghrib,
      isha: prayerTimes.isha
    }));
  } catch (error) {
    console.error('Error saving prayer times:', error);
  }
    // Calculate next prayer
    const prayers = [
      { name: 'الفجر', time: prayerTimes.fajr },
      { name: 'الظهر', time: prayerTimes.dhuhr },
      { name: 'العصر', time: prayerTimes.asr },
      { name: 'المغرب', time: prayerTimes.maghrib },
      { name: 'العشاء', time: prayerTimes.isha }
    ];
    
    const now = new Date();
    const next = prayers.find(prayer => prayer.time > now) || prayers[0];
    setNextPrayer(next);

    // Calculate the remaining time until the next prayer
    const nextPrayerTime = new Date(next.time);
    const timeUntilNextPrayer = nextPrayerTime - now;

    // Schedule the notification
    schedulePrayerNotification(timeUntilNextPrayer);
  };

  const schedulePrayerNotification = (timeUntilNextPrayer) => {
    setTimeout(async () => {
      // Show notification when the prayer time is about to arrive
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `وقت صلاة ${nextPrayer.name}`,
          body: `حان الآن وقت صلاة ${nextPrayer.name}`,
          sound: true,
        },
        trigger: {
          seconds: 1, // Notify right away
        },
      });

      // Play the Adhan sound when the notification is triggered
      if (sound) {
        await sound.playAsync();
      }
    }, timeUntilNextPrayer - 10000); // 10 seconds before the prayer time
  };

  // تعريف التاسك
  TaskManager.defineTask(BACKGROUND_PRAYER_TASK, async () => {
    try {
      const now = new Date();
      const prayerTimesString = await AsyncStorage.getItem('prayerTimes');
      if (!prayerTimesString) return BackgroundFetch.BackgroundFetchResult.NoData;
  
      const prayerTimes = JSON.parse(prayerTimesString);
      const prayers = [
        { name: 'الفجر', time: new Date(prayerTimes.fajr) },
        { name: 'الظهر', time: new Date(prayerTimes.dhuhr) },
        { name: 'العصر', time: new Date(prayerTimes.asr) },
        { name: 'المغرب', time: new Date(prayerTimes.maghrib) },
        { name: 'العشاء', time: new Date(prayerTimes.isha) },
      ];
  
      const nextPrayer = prayers.find(p => p.time > now);
      if (nextPrayer) {
        const diffMinutes = Math.floor((nextPrayer.time - now) / 60000);
        if (diffMinutes === 10) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `حان وقت ${nextPrayer.name} تقريباً`,
              body: 'باقي 10 دقائق على موعد الصلاة',
              sound: true,
            },
            trigger: { seconds: 1 }, // يسيفط دابا
          });
        }
      }
  
      return BackgroundFetch.BackgroundFetchResult.NewData;
    } catch (error) {
      console.error('Error in background prayer task', error);
      return BackgroundFetch.BackgroundFetchResult.Failed;
    }
  });


  return (
    <ScrollView style={styles.container}>
      <Image
     source={require('@/assets/home.png')}
        // source={{ uri: 'https://images.unsplash.com/photo-1542816417-0983c9c9ad53?q=80&w=1000' }}
        style={styles.headerImage}
      />
      
      <View style={styles.content}>
        <Text style={styles.title}>مواقيت الصلاة</Text>
        <Text style={styles.hijriDate}>{hijriDate}</Text>

        {prayerTimes && (
  <View style={styles.prayerTimesContainer}>
    <PrayerTimeCard 
      name="الفجر" 
      time={format(prayerTimes.fajr, 'HH:mm')} 
      isNext={nextPrayer?.name === 'الفجر'}
      icon={<MaterialCommunityIcons name="weather-night" size={24} color="#4c669f" />}
    />
    <PrayerTimeCard 
      name="الظهر" 
      time={format(prayerTimes.dhuhr, 'HH:mm')} 
      isNext={nextPrayer?.name === 'الظهر'}
      icon={<MaterialCommunityIcons name="white-balance-sunny" size={24} color="#f39c12" />}
    />
    <PrayerTimeCard 
      name="العصر" 
      time={format(prayerTimes.asr, 'HH:mm')} 
      isNext={nextPrayer?.name === 'العصر'}
      icon={<MaterialCommunityIcons name="weather-partly-cloudy" size={24} color="#d35400" />}
    />
    <PrayerTimeCard 
      name="المغرب" 
      time={format(prayerTimes.maghrib, 'HH:mm')} 
      isNext={nextPrayer?.name === 'المغرب'}
      icon={<MaterialCommunityIcons name="weather-sunset" size={24} color="#e67e22" />}
    />
    <PrayerTimeCard 
      name="العشاء" 
      time={format(prayerTimes.isha, 'HH:mm')} 
      isNext={nextPrayer?.name === 'العشاء'}
      icon={<MaterialCommunityIcons name="moon-waning-crescent" size={24} color="#2c3e50" />}
    />
  </View>
)}


        {hadith && hadith.contents && (
          <View style={styles.hadithContainer}>
            <Text style={styles.hadithTitle}>حديث اليوم</Text>
            <Text style={styles.arabicHadith}>{hadith.contents.arab}</Text>

            {(() => {
                const currentBook = hadithBooks.find(book => book.id === hadith.id);
                return (
                  <Text style={styles.hadithSource}>
                    رواه {currentBook?.ar_name ?? "غير معروف"} رحمه الله
                  </Text>
                );
              })()}

            <View style={styles.hadithNavigation}>
              <TouchableOpacity onPress={handlePrevious} style={styles.navigationButton}>
                <Text style={styles.navigationButtonText}>السابق</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleNext} style={styles.navigationButton}>
                <Text style={styles.navigationButtonText}>التالي</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}


function PrayerTimeCard({ name, time, isNext ,icon}: { name: string; time: string; isNext: boolean }) {
  const colors = {
    "الفجر": { bg: "#1F2937", border: "#10B981", activeBg: "#065F46" },
    "الظهر": { bg: "#1F2937", border: "#FACC15", activeBg: "#A16207" },
    "العصر": { bg: "#1F2937", border: "#F87171", activeBg: "#7F1D1D" },
    "المغرب": { bg: "#1F2937", border: "#3B82F6", activeBg: "#1E40AF" },
    "العشاء": { bg: "#1F2937", border: "#A855F7", activeBg: "#6B21A8" },
  };

  const bgColor = isNext ? colors[name].activeBg : colors[name].bg;
  const borderColor = isNext ? colors[name].border : "#1F2937";

  return (
    <View style={[styles.prayerTimeCard, isNext && styles.nextPrayerCard ,{ backgroundColor: bgColor, borderColor: borderColor, borderWidth: 1 }]}>
    <View style={styles.iconContainer}>{icon}</View>

      <Text style={[styles.prayerName, isNext && styles.nextPrayerText]}>{name}</Text>
      <Text style={[styles.prayerTime, isNext && styles.nextPrayerText]}>{time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  headerImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  hijriDate: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#F3F4F6',
  },
  content: {
    flex: 1,
    padding: 20,
    marginTop: -40,
    backgroundColor: '#111827',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  title: {
    fontFamily: 'Cairo-Bold',
    fontSize: 24,
    color: '#F3F4F6',
    marginBottom: 20,
    textAlign: 'right',
  },
  prayerTimesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  prayerTimeCard: {
    backgroundColor: '#1F2937',
    padding: 15,
    borderRadius: 12,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  nextPrayerCard: {
    backgroundColor: '#065F46',
    borderColor: '#10B981',
    borderWidth: 1,
  },
  prayerName: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'right',
  },
  prayerTime: {
    fontFamily: 'Cairo-Bold',
    fontSize: 20,
    color: '#F3F4F6',
    marginTop: 4,
    textAlign: 'right',
  },
  nextPrayerText: {
    color: '#FFFFFF',
  },
  hadithContainer: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#1F2937',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  hadithTitle: {
    fontFamily: 'Cairo-Bold',
    fontSize: 18,
    color: '#F3F4F6',
    marginBottom: 10,
    textAlign: 'right',
  },
  arabicHadith: {
    fontFamily: 'Amiri-Bold',
    fontSize: 22,
    color: '#F3F4F6',
    lineHeight: 36,
    textAlign: 'right',
    marginBottom: 10,
  },
  hadithTranslation: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#9CA3AF',
    lineHeight: 24,
    textAlign: 'right',
  },
  hadithSource: {
    fontFamily: 'Cairo-Regular',
    fontSize: 14,
    color: '#6B7280',
    marginTop: 10,
    textAlign: 'right',
  },
  hadithNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  navigationButton: {
    backgroundColor: '#374151',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  navigationButtonText: {
    fontFamily: 'Cairo-Bold',
    color: '#F3F4F6',
    fontSize: 14,
  },
});