import { Slot } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import BottomTabs from '../bottomTabs/BottomTabs';

export default function Layout() {
  return (
    <View style={styles.container}>
      <Slot />
      <BottomTabs />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
});
