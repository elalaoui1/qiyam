import { View, Text, StyleSheet, ScrollView, Image } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { PrayerTimes, Coordinates, CalculationMethod } from 'adhan';
import * as Notifications from 'expo-notifications';
import { format, subMinutes } from 'date-fns';
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';

// Notification handler to manage notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Background task definition to check for prayer times periodically
TaskManager.defineTask('background-task', async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return BackgroundFetch.Result.NoData;

  const location = await Location.getCurrentPositionAsync({});
  const coordinates = new Coordinates(location.coords.latitude, location.coords.longitude);
  const date = new Date();
  const prayerTimes = new PrayerTimes(coordinates, date, CalculationMethod.MuslimWorldLeague());

  // Custom wake-up time before Fajr
  const customTime = subMinutes(prayerTimes.fajr, 60); // Use 60 min as default, can change dynamically
  const currentTime = new Date();

  if (customTime > currentTime) {
    // Schedule the notification if time is in the future
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🕌 حان وقت التهجد",
        body: "استيقظ لصلاة الليل المباركة 🌙",
        sound: true,
      },
      trigger: { date: customTime },
    });
  }

  return BackgroundFetch.Result.NewData; // Signal completion
});

// Register the background task for periodic fetch
BackgroundFetch.registerTaskAsync('background-task', {
  minimumInterval: 60 * 15, // Check every 15 minutes (you can adjust this interval)
  stopOnTerminate: false,   // Keep running after app termination
  startOnBoot: true,        // Start task after device restart
});

const options = [
  { label: 'قبل الفجر بـ 30 دقيقة', value: 30 },
  { label: 'قبل الفجر بـ 1 ساعة', value: 60 },
  { label: 'قبل الفجر بـ 1 ساعة و 30 دقيقة', value: 90 },
  { label: 'قبل الفجر بـ 2 ساعة', value: 120 },
];

export default function TahajjudScreen() {
  const [tahajjudTime, setTahajjudTime] = useState<Date | null>(null);
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [selectedMinutesBeforeFajr, setSelectedMinutesBeforeFajr] = useState(60);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      const location = await Location.getCurrentPositionAsync({});
      const coordinates = new Coordinates(
        location.coords.latitude,
        location.coords.longitude
      );

      const date = new Date();
      const prayerTimes = new PrayerTimes(coordinates, date, CalculationMethod.MuslimWorldLeague());
      setPrayerTimes(prayerTimes);

      const fajrTime = prayerTimes.fajr;
      const customTime = subMinutes(fajrTime, selectedMinutesBeforeFajr);
      setTahajjudTime(customTime);

      // Schedule notification immediately if the custom time is in the future
      if (customTime > date) {
        await scheduleTahajjudNotification(customTime);
      }
    })();
  }, [selectedMinutesBeforeFajr]);

  async function scheduleTahajjudNotification(time: Date) {
    await Notifications.requestPermissionsAsync();
    await Notifications.cancelAllScheduledNotificationsAsync();
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🕌 حان وقت التهجد",
        body: "استيقظ لصلاة الليل المباركة 🌙",
        sound: true,
      },
      trigger: {
        date: time,
      },
    });
  }

  return (
    <ScrollView style={styles.container}>
      <Image
        source={require('@/assets/tahajjud.png')} // replace with your actual image path
        style={styles.image}
      />
      <View style={styles.content}>
        <Text style={styles.qiyamDefinition}>
          قيام الليل هو من أفضل العبادات، يتضمن الصلاة والدعاء في جوف الليل، ويقوي الصلة بين العبد وربه.
        </Text>

        <View style={styles.card}>
          <Text style={styles.title}>وقت التهجد</Text>
          {tahajjudTime && (
            <Text style={styles.time}>{format(tahajjudTime, 'HH:mm')}</Text>
          )}
          <Text style={styles.description}>
            يمكنك تعديل وقت الاستيقاظ حسب رغبتك.
          </Text>

          <Picker
            selectedValue={selectedMinutesBeforeFajr}
            onValueChange={(itemValue) => setSelectedMinutesBeforeFajr(itemValue)}
            style={styles.picker}
          >
            {options.map((opt) => (
              <Picker.Item key={opt.value} label={opt.label} value={opt.value} />
            ))}
          </Picker>
        </View>

        {prayerTimes && (
          <View style={styles.timingsCard}>
            <Text style={styles.subtitle}>نافذة الصلاة</Text>
            <View style={styles.timingRow}>
              <Text style={styles.label}>المغرب:</Text>
              <Text style={styles.timeText}>
                {format(prayerTimes.maghrib, 'HH:mm')}
              </Text>
            </View>
            <View style={styles.timingRow}>
              <Text style={styles.label}>الفجر:</Text>
              <Text style={styles.timeText}>
                {format(prayerTimes.fajr, 'HH:mm')}
              </Text>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  content: {
    flex: 1,
    padding: 20,
    marginTop: -40,
    backgroundColor: '#111827',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  qiyamDefinition: {
    color: '#9CA3AF',
    fontSize: 16,
    fontFamily: 'Cairo-Regular',
    textAlign: 'right',
    marginBottom: 20,
    lineHeight: 24,
  },
  card: {
    backgroundColor: '#1F2937',
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 20,
  },
  title: {
    fontFamily: 'Cairo-Bold',
    fontSize: 24,
    color: '#F3F4F6',
    marginBottom: 10,
    textAlign: 'right',
  },
  time: {
    fontFamily: 'Cairo-Bold',
    fontSize: 48,
    color: '#10B981',
    marginBottom: 15,
    textAlign: 'center',
  },
  description: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#9CA3AF',
    lineHeight: 24,
    textAlign: 'right',
  },
  picker: {
    marginTop: 10,
    color: '#F3F4F6',
  },
  timingsCard: {
    backgroundColor: '#1F2937',
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#374151',
  },
  subtitle: {
    fontFamily: 'Cairo-Bold',
    fontSize: 18,
    color: '#F3F4F6',
    marginBottom: 15,
    textAlign: 'right',
  },
  timingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  label: {
    fontFamily: 'Cairo-Regular',
    fontSize: 16,
    color: '#9CA3AF',
  },
  timeText: {
    fontFamily: 'Cairo-Bold',
    fontSize: 16,
    color: '#10B981',
  },
});
