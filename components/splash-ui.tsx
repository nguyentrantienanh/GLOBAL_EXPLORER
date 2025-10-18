import React from 'react';
import { Image, SafeAreaView, StyleSheet, View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Svg, Circle } from 'react-native-svg';

export default function SplashUI() {
  return (
    <View style={styles.wrapper}>
      {/* Gradient nền không gian */}
      <LinearGradient
        colors={['#0a0f2c', '#041437', '#001220']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Hiệu ứng ánh sáng mờ & hành tinh xa */}
      <Svg height="100%" width="100%" style={StyleSheet.absoluteFill}>
        <Circle cx="10%" cy="15%" r={120} fill="rgba(66,153,225,0.05)" />
        <Circle cx="90%" cy="70%" r={180} fill="rgba(99,179,237,0.05)" />
        <Circle cx="40%" cy="100%" r={140} fill="rgba(127,205,255,0.05)" />
      </Svg>

      <SafeAreaView style={styles.centerContainer}>
        {/* Logo nằm giữa */}
        <Image
          source={require('../assets/logo1.png')} // logo quả địa cầu
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={{ color: '#fff', marginTop: 20, fontSize: 18, fontWeight: '600' }}>
          GLOBAL EXPLORER
        </Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 220,
    height: 220,
  },
});
