import React from 'react';
import { Image, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Circle, Svg } from 'react-native-svg';

export default function SplashUI() {
  return (
    <View style={styles.wrapper}>
      {/* SVG Background Pattern */}
      <Svg height="100%" width="100%" style={{ position: 'absolute' }}>
        {/* Abstract circles with low opacity */}
        <Circle cx="-5%" cy="20%" r={160} fill="rgba(66, 153, 225, 0.07)" />
        <Circle cx="95%" cy="65%" r={220} fill="rgba(99, 179, 237, 0.07)" />
        <Circle cx="30%" cy="105%" r={150} fill="rgba(127, 205, 255, 0.07)" />
      </Svg>

      {/* Content layered on top */}
      <SafeAreaView style={styles.contentContainer}>
        <View style={styles.topSection}>
        
          <Image
            source={require('../assets/logo1.png')}  
            style={styles.icon}
            resizeMode="contain"
          />
          <Text style={styles.appName}>Tra Cứu Quốc Gia</Text>
        </View>

        
        <Image
          source={require('../assets/splash1.png')}  
          style={styles.splashImage}
          resizeMode="contain"
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topSection: {
    alignItems: 'center',
    paddingTop: 155,
  },
  icon: {
    width: 120,
    height: 120,
  },
  appName: {
    marginTop: 20,
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  splashImage: {
    width: '200%',
    height: 300,
    marginBottom: -40,
  },
});