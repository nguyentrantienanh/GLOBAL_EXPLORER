// components/splash-ui.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Svg, Defs, RadialGradient, Stop, Circle, Line } from 'react-native-svg';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Thời gian hiển thị + thời gian thoát (phóng to & mờ dần NGUYÊN TRANG)
const LOAD_TIME = 4000; // ms = 4 giây
const EXIT_TIME = 700;  // ms = 0.7 giây


type SplashUIProps = {
  onFinish?: () => void;
};

export default function SplashUI({ onFinish }: SplashUIProps) {
  const rotate = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  // Crossfade nebula
  const nebulaA = useRef(new Animated.Value(0)).current;
  const nebulaB = useRef(new Animated.Value(1)).current;

  // Aurora trôi chéo
  const auroraShift = useRef(new Animated.Value(0)).current;

  // Exit: 0 → 1 (scale logo + fade toàn trang)
  const exit = useRef(new Animated.Value(0)).current;

  const [dot, setDot] = useState(0);

  // ⭐️ twinkle
  const twinkles = useMemo(() => {
    const N = 40;
    return Array.from({ length: N }).map((_, i) => ({
      id: i,
      x: Math.random() * SCREEN_W,
      y: Math.random() * SCREEN_H,
      size: 1 + Math.random() * 2,
      delay: Math.random() * 1400,
      dur: 1000 + Math.random() * 1400,
      baseOpacity: 0.18 + Math.random() * 0.32,
    }));
  }, []);

  // chòm sao mờ
  const constellationLines = useMemo(() => {
    const pairs: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const picks = twinkles.slice(0, 12);
    for (let i = 0; i < picks.length - 1; i += 2) {
      const a = picks[i];
      const b = picks[i + 1];
      pairs.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
    }
    return pairs;
  }, [twinkles]);

  // Logo: xoay + nhịp thở
  useEffect(() => {
    Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 2800,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 900,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulse, rotate]);

  // Nebula crossfade
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(nebulaA, { toValue: 1, duration: 4500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(nebulaB, { toValue: 0, duration: 4500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(nebulaA, { toValue: 0, duration: 4500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(nebulaB, { toValue: 1, duration: 4500, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [nebulaA, nebulaB]);

  // Aurora shift
  useEffect(() => {
    Animated.loop(
      Animated.timing(auroraShift, {
        toValue: 1,
        duration: 9000,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      })
    ).start();
  }, [auroraShift]);

  // Loading dots
  useEffect(() => {
    const id = setInterval(() => setDot((d) => (d + 1) % 4), 350);
    return () => clearInterval(id);
  }, []);

  // EXIT: sau LOAD_TIME → fade toàn trang và onFinish
  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(exit, {
        toValue: 1,
        duration: EXIT_TIME,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished && typeof onFinish === 'function') onFinish();
      });
    }, LOAD_TIME);

    return () => clearTimeout(timer);
  }, [exit, onFinish]);

  // Interpolations
  const rotateDeg = rotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scalePulse = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] });
  const auroraTranslate = auroraShift.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_W * 0.25, SCREEN_W * 0.25],
  });

  // Toàn trang mờ dần
  const screenOpacity = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  // Logo phóng to nhẹ lúc thoát
  const exitScale = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });

  // ⭐️ Twinkle star
  const Twinkle = ({ x, y, size, delay, dur, baseOpacity }: any) => {
    const v = useRef(new Animated.Value(0)).current;
    useEffect(() => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(v, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }, [delay, dur, v]);
    const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [baseOpacity, 1] });
    return <Animated.View style={[styles.twinkle, { left: x, top: y, width: size, height: size, opacity }]} />;
  };

  return (
    // 🔴 Overlay toàn màn + opacity toàn bộ (mờ nguyên trang)
    <Animated.View style={[styles.overlay, { opacity: screenOpacity }]}>
      {/* Nền bầu trời */}
      <LinearGradient colors={['#070b1e', '#0a1232', '#061028']} style={StyleSheet.absoluteFillObject} />

      {/* Nebula layers */}
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: nebulaA }]} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="nebula1" cx="20%" cy="25%" r="60%">
              <Stop offset="0%" stopColor="#6aa6ff" stopOpacity="0.20" />
              <Stop offset="80%" stopColor="#6aa6ff" stopOpacity="0.0" />
            </RadialGradient>
            <RadialGradient id="nebula2" cx="85%" cy="75%" r="55%">
              <Stop offset="0%" stopColor="#7be4ff" stopOpacity="0.16" />
              <Stop offset="85%" stopColor="#7be4ff" stopOpacity="0.0" />
            </RadialGradient>
          </Defs>
          <Circle cx={SCREEN_W * 0.2} cy={SCREEN_H * 0.25} r={SCREEN_W * 0.6} fill="url(#nebula1)" />
          <Circle cx={SCREEN_W * 0.85} cy={SCREEN_H * 0.75} r={SCREEN_W * 0.55} fill="url(#nebula2)" />
        </Svg>
      </Animated.View>

      <Animated.View style={[StyleSheet.absoluteFill, { opacity: nebulaB }]} pointerEvents="none">
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="nebula3" cx="30%" cy="80%" r="50%">
              <Stop offset="0%" stopColor="#9aa6ff" stopOpacity="0.18" />
              <Stop offset="80%" stopColor="#9aa6ff" stopOpacity="0.0" />
            </RadialGradient>
            <RadialGradient id="nebula4" cx="75%" cy="30%" r="52%">
              <Stop offset="0%" stopColor="#35e0ff" stopOpacity="0.12" />
              <Stop offset="85%" stopColor="#35e0ff" stopOpacity="0.0" />
            </RadialGradient>
          </Defs>
          <Circle cx={SCREEN_W * 0.28} cy={SCREEN_H * 0.80} r={SCREEN_W * 0.5} fill="url(#nebula3)" />
          <Circle cx={SCREEN_W * 0.75} cy={SCREEN_H * 0.30} r={SCREEN_W * 0.52} fill="url(#nebula4)" />
        </Svg>
      </Animated.View>

      {/* Aurora bands */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.aurora,
          { transform: [{ translateX: auroraTranslate }, { translateY: -30 }, { rotateZ: '-18deg' }] },
        ]}
      >
        <LinearGradient
          colors={['rgba(120,200,255,0.05)', 'rgba(120,200,255,0.12)', 'rgba(120,200,255,0.05)']}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.View
        pointerEvents="none"
        style={[
          styles.aurora,
          { transform: [{ translateX: Animated.multiply(auroraTranslate, -1) }, { translateY: 80 }, { rotateZ: '18deg' }] },
        ]}
      >
        <LinearGradient
          colors={['rgba(80,180,255,0.04)', 'rgba(80,180,255,0.10)', 'rgba(80,180,255,0.04)']}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Twinkles */}
      {twinkles.map((s) => (
        <Twinkle key={s.id} {...s} />
      ))}

      {/* Chòm sao */}
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
        {constellationLines.map((l, idx) => (
          <Line key={idx} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke="rgba(180,210,255,0.12)" strokeWidth={1} />
        ))}
      </Svg>

      {/* Nội dung trung tâm */}
      <SafeAreaView style={styles.centerContainer}>
        <Animated.View style={{ transform: [{ scale: Animated.multiply(scalePulse, exitScale) }, { rotate: rotateDeg }] }}>
          <Image source={require('../assets/logo1.png')} style={styles.logo} resizeMode="contain" />
        </Animated.View>

        <View style={{ alignItems: 'center', marginTop: 24 }}>
          <Text style={styles.title}>GLOBAL EXPLORER</Text>
          <Text style={styles.loading}>Loading{'.'.repeat(dot % 4)}{' '.repeat(3 - (dot % 4))}</Text>
        </View>
      </SafeAreaView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // 🔴 Overlay toàn màn (che app bên dưới) để crossfade
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#000', // nền đen của splash (cũng fade theo)
    zIndex: 9999,
  },

  aurora: {
    position: 'absolute',
    width: SCREEN_W * 1.6,
    height: 140,
    left: -SCREEN_W * 0.3,
    zIndex: 1,
  },

  twinkle: {
    position: 'absolute',
    backgroundColor: '#e8f2ff',
    borderRadius: 2,
    zIndex: 1,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 3,
  },

  logo: { width: 220, height: 220 },

  title: { color: '#fff', fontSize: 18, fontWeight: '700', letterSpacing: 1 },

  loading: { marginTop: 6, color: '#a6b0ff', fontSize: 14, opacity: 0.9 },
});
