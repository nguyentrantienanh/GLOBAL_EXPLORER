import { Tabs } from "expo-router";
import { useAppContext } from "../../components/AppContext";
import CustomTabBar from "../../components/custom-tab-bar";
import { localeText } from "../../constants/locale";

export default function TabLayout() {
  const { language, theme } = useAppContext();
  const text = localeText[language];
  const isDark = theme === 'dark';

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? "#18181b" : "#fff",
          borderTopColor: isDark ? "#27272a" : "#e5e7eb",
        }
      }}
    >
      <Tabs.Screen name="Explore" options={{ title: language === 'vi' ? "Khám phá" : "Explore" }} />
      <Tabs.Screen name="Compare" options={{ title: language === 'vi' ? "So sánh" : "Compare" }} />
      <Tabs.Screen name="index" options={{ title: language === 'vi' ? "Trang chủ" : "Home" }} />
      <Tabs.Screen name="Favorites" options={{ title: language === 'vi' ? "Yêu thích" : "Favorites" }} />
      <Tabs.Screen name="Settings" options={{ title: language === 'vi' ? "Cài đặt" : "Settings" }} />
    </Tabs>
  );
}
