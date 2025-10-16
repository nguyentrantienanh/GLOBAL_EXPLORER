import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  content: {
    zIndex: 10,
    width: '100%',
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  globeImage: {
    width: width * 0.38,
    height: width * 0.38,
    marginBottom: 20,
    resizeMode: 'contain',
  },
  title: {
    marginBottom: 8,
    fontSize: 30,
    fontWeight: 'bold',
    letterSpacing: 2,
    color: '#2563eb', // text-blue-600
  },
  subtitle: {
    marginBottom: 32,
    fontSize: 16,
    color: '#6b7280', // text-gray-500
  },
  splashImage: {
    position: 'absolute',
    bottom: -60,
    left: 0,
    width: width,
    height: width * 1.1,
    resizeMode: 'contain',
    zIndex: 1,
  },
});

export default function SplashUI() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('../assets/globe.png')}
          style={styles.globeImage}
        />
        <Text style={styles.title}>
          TRA CỨU QUỐC GIA
        </Text>
        <Text style={styles.subtitle}>
          Khám phá thông tin các quốc gia trên thế giới
        </Text>
      </View>
      <Image
        source={require('../assets/splash.png')}
        style={styles.splashImage}
      />
    </View>
  );
}
