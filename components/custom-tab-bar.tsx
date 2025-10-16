// components/custom-tab-bar.tsx
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import { Dimensions, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: SCREEN_W } = Dimensions.get("window");
const COLORS = {
  primary: "#3B82F6",
  primary2: "#2563EB",
  bg: "#ffffff",
  border: "#e5e7eb",
  text: "#111827",
  muted: "#6B7280",
  muted2: "#94A3B8",
};

const CENTER_SIZE = 60; // kích thước nút giữa
const RAISE_OFFSET = 10; // nâng cao hơn các tab khác

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  const iconFor = (name: string) => {
    switch (name) {
      case "Explore": return "compass-outline";
      case "Compare": return "compare";
      case "index": return "home-variant";
      case "Favorites": return "heart-outline";
      case "Settings": return "cog-outline";
    
      default: return "circle-outline";
    }
  };

  const centerIndex = state.routes.findIndex((r) => r.name === "index");
  const ci = centerIndex >= 0 ? centerIndex : Math.floor(state.routes.length / 2);
  const leftRoutes  = state.routes.slice(0, ci);
  const rightRoutes = state.routes.slice(ci + 1);
  const isCenterFocused = state.index === ci;

  const renderItem = (route: any, indexInState: number) => {
    const isFocused = state.index === indexInState;
    const iconName  = iconFor(route.name);
    const label =
      descriptors[route.key]?.options?.tabBarLabel ??
      descriptors[route.key]?.options?.title ??
      route.name;

    const onPress = () => {
      const e = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
      if (!isFocused && !e.defaultPrevented) navigation.navigate(route.name);
    };

    return (
      <TouchableOpacity
        key={route.key}
        onPress={onPress}
        activeOpacity={0.8}
        style={styles.itemBtn}
      >
        <MaterialCommunityIcons
          name={iconName}
          size={22}
          color={isFocused ? COLORS.primary : COLORS.muted2}
        />
        <Text style={[styles.label, { color: isFocused ? COLORS.primary : COLORS.muted }]}>
          {String(label)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View
      style={[
        styles.wrap,
        { paddingBottom: Platform.OS === "android" ? 8 : 8 },
      ]}
    >
      {/* nền pill */}
      <View style={styles.pill} />

      {/* các tab bên trái */}
      <View style={styles.side}>{leftRoutes.map((r, idx) => renderItem(r, idx))}</View>

      {/* tab giữa (Trang chủ) */}
      <TouchableOpacity
        key="center"
        onPress={() => navigation.navigate(state.routes[ci].name)}
        activeOpacity={0.9}
        style={styles.centerWrap}
      >
        <LinearGradient
          colors={[COLORS.primary, COLORS.primary2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.centerBtn}
        >
          <MaterialCommunityIcons name={iconFor("index")} size={26} color="#fff" />
        </LinearGradient>
        <Text style={[styles.centerLabel, { color: isCenterFocused ? COLORS.primary : COLORS.muted }]}> 
          {String(
            descriptors[state.routes[ci].key]?.options?.tabBarLabel ??
            descriptors[state.routes[ci].key]?.options?.title ??
            "Trang chủ"
          )}
        </Text>
      </TouchableOpacity>

      {/* các tab bên phải */}
      <View style={styles.side}>
        {rightRoutes.map((r, i) => renderItem(r, ci + 1 + i))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 25,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  pill: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 8,
    height: 64,
    backgroundColor: COLORS.bg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 6,
  },
  side: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    flex: 1,
    height: 60,
  },
  itemBtn: {
    alignItems: "center",
    justifyContent: "center",
    height: 60,
    minWidth: 60,
  },
  label: {
    fontSize: 11,
    fontWeight: "900",
    marginTop: 2,
  },
  centerWrap: {
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: RAISE_OFFSET,
  },
  centerBtn: {
    width: CENTER_SIZE,
    height: CENTER_SIZE,
    borderRadius: CENTER_SIZE / 2,
    borderWidth: 4,
    borderColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  centerLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.primary,
    marginTop: 4,
  },
});
