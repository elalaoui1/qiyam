import { View, StyleSheet, Image ,Text} from 'react-native';

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={require('@/assets/splash.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.text}>قيام اليل</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 200,
    height: 200,
  },
  text: {
    fontFamily: 'Amiri-Bold',
    fontSize: 32,
    color: '#10B981',
    marginTop: 20,
  },
});