import { useState,useEffect } from 'react';
import { SplashScreen as ExpoSplashScreen } from 'expo-splash-screen';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { useFonts, Cairo_400Regular, Cairo_700Bold } from '@expo-google-fonts/cairo';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import Splash from './splash';

export default function RootLayout() {
  useFrameworkReady();
  const [appIsReady, setAppIsReady] = useState(false);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    async function prepare() {
      try {
        // Simulate loading time (2 seconds)
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
        // await ExpoSplashScreen.hideAsync();
      }
    }

    prepare();
  }, []);

  
  const [fontsLoaded] = useFonts({
    'Cairo-Regular': Cairo_400Regular,
    'Cairo-Bold': Cairo_700Bold,
    'Amiri-Regular': Amiri_400Regular,
    'Amiri-Bold': Amiri_700Bold,
  });

  // Request notification permissions
  useEffect(() => {
    async function registerForPushNotifications() {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      // Ask for permission if not granted
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Permission to receive notifications denied');
        return;
      }

      // Get the push notification token
      const token = await Notifications.getExpoPushTokenAsync();
      console.log("Expo push token:", token);
    }

    registerForPushNotifications();

    // Handle incoming notifications
    const subscription = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
      console.log("Notification received:", notification);
    });

    // Cleanup the listener when the component is unmounted
    return () => subscription.remove();
  }, []);

  if (!fontsLoaded) {
    return null;
  }
  if (!appIsReady || !fontsLoaded) {
    return <Splash />;
  }
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}