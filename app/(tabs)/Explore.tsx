import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Image, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../components/AppContext';
import { localeText } from '../../constants/locale';
import { themeColors } from '../../constants/theme';
import { Country, fetchAllCountries, REGIONS } from '../../lib/countries-api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.75;

export default function ExplorePage() {
  const router = useRouter();
  const { theme, language } = useAppContext();
  const colors = themeColors[theme];
  const text = localeText[language];
  const isDark = theme === 'dark';

  const [countries, setCountries] = useState<Country[]>([]);
  const [dailyDiscovery, setDailyDiscovery] = useState<Country | null>(null);
  const [randomCountries, setRandomCountries] = useState<Country[]>([]);
  const [topCountriesByRegion, setTopCountriesByRegion] = useState<{ [key: string]: Country[] }>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadExploreData();
  }, []);

  const loadExploreData = async () => {
    try {
      setLoading(true);
      const data = await fetchAllCountries();
      
      if (!data || !Array.isArray(data) || data.length === 0) {
        console.log('No countries data received');
        setCountries([]);
        setLoading(false);
        return;
      }
      
      setCountries(data);
      
      // Daily discovery - same country for the whole day
      const today = new Date().toDateString();
      const storedDaily = await getStoredDailyDiscovery(today);
      if (storedDaily && storedDaily.name?.common) {
        setDailyDiscovery(storedDaily);
      } else {
        const newDaily = getRandomCountry(data);
        if (newDaily && newDaily.name?.common) {
          setDailyDiscovery(newDaily);
          await storeDailyDiscovery(today, newDaily);
        }
      }

      // Random suggestions
      setRandomCountries(getRandomCountries(data, 5));

      // Top countries by region
      const regionData: { [key: string]: Country[] } = {};
      REGIONS.forEach(region => {
        const regionCountries = data.filter(c => c && c.region === region);
        regionData[region] = regionCountries
          .sort((a, b) => (b.population || 0) - (a.population || 0))
          .slice(0, 3);
      });
      setTopCountriesByRegion(regionData);

    } catch (error) {
      console.error('Error loading explore data:', error);
      setCountries([]);
      setDailyDiscovery(null);
      setRandomCountries([]);
      setTopCountriesByRegion({});
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (countries && countries.length > 0) {
      setRandomCountries(getRandomCountries(countries, 5));
    }
    setRefreshing(false);
  };

  const getRandomCountry = (data: Country[]): Country | null => {
    if (!data || data.length === 0) return null;
    const validCountries = data.filter(c => c && c.name?.common);
    if (validCountries.length === 0) return null;
    return validCountries[Math.floor(Math.random() * validCountries.length)];
  };

  const getRandomCountries = (data: Country[], count: number): Country[] => {
    if (!data || data.length === 0) return [];
    const validCountries = data.filter(c => c && c.name?.common);
    const shuffled = [...validCountries].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, shuffled.length));
  };

  const getStoredDailyDiscovery = async (date: string): Promise<Country | null> => {
    try {
      const stored = await AsyncStorage.getItem(`daily_discovery_${date}`);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  };

  const storeDailyDiscovery = async (date: string, country: Country) => {
    try {
      await AsyncStorage.setItem(`daily_discovery_${date}`, JSON.stringify(country));
    } catch (error) {
      console.error('Error storing daily discovery:', error);
    }
  };

  const navigateToDetail = (country: Country) => {
    router.push({
      pathname: '/CountryDetail',
      params: { country: JSON.stringify(country) }
    });
  };

  const getRegionEmoji = (region: string) => {
    switch (region) {
      case 'Africa': return '🌍';
      case 'Americas': return '🌎';
      case 'Asia': return '🌏';
      case 'Europe': return '🇪🇺';
      case 'Oceania': return '🏝️';
      default: return '🌐';
    }
  };

  // Thay đổi các text cứng sang text động theo ngôn ngữ
    const renderDailyDiscovery = () => {
      if (!dailyDiscovery || !dailyDiscovery.name?.common) return null;
  
      return (
        <View style={[styles.section, { backgroundColor: colors.background }]}>
          <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name="calendar-today" size={24} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {language === 'vi' ? 'Khám phá hôm nay' : 'Today\'s Discovery'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.dailyCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}
            activeOpacity={0.8}
            onPress={() => navigateToDetail(dailyDiscovery)}
          >
            <Image
              source={{ uri: dailyDiscovery.flags?.png }}
              style={styles.dailyFlag}
              onError={() => console.log('Failed to load flag image')}
            />
            <View style={styles.dailyOverlay}>
              <Text style={styles.dailyCountryName}>{dailyDiscovery.name?.common}</Text>
              <Text style={styles.dailyCountryRegion}>{dailyDiscovery.region || (language === 'vi' ? 'Không rõ khu vực' : 'Unknown region')}</Text>
              <View style={styles.dailyStats}>
                <Text style={styles.dailyStatText}>
                  {language === 'vi' ? 'Dân số' : 'Population'}: {(dailyDiscovery.population || 0).toLocaleString()}
                </Text>
                <Text style={styles.dailyStatText}>
                  {language === 'vi' ? 'Diện tích' : 'Area'}: {(dailyDiscovery.area || 0).toLocaleString()} km²
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      );
    };
  
    const renderRandomSuggestions = () => (
      <View style={[styles.section, { backgroundColor: colors.background }]}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="dice-5" size={24} color={colors.secondary || '#8B5CF6'} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {language === 'vi' ? 'Gợi ý ngẫu nhiên' : 'Random Suggestions'}
          </Text>
          <TouchableOpacity
            style={[styles.refreshButton, { backgroundColor: colors.chipBg, borderColor: colors.border }]}
            onPress={() => setRandomCountries(getRandomCountries(countries, 5))}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons name="refresh" size={20} color={colors.secondary || '#8B5CF6'} />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalList}
          style={styles.horizontalScrollView}
        >
          {randomCountries.map((country, index) => {
            if (!country || !country.name?.common) return null;
            return (
              <TouchableOpacity
                key={`${country.cca3 || index}_${index}`}
                style={[
                  styles.randomCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    shadowColor: colors.shadow || '#000',
                  }
                ]}
                activeOpacity={0.8}
                onPress={() => navigateToDetail(country)}
              >
                <Image
                  source={{ uri: country.flags?.png }}
                  style={styles.randomFlag}
                  onError={() => {}}
                />
                <Text style={[styles.randomCountryName, { color: colors.text }]} numberOfLines={1}>
                  {country.name?.common}
                </Text>
                <Text style={[styles.randomCountryRegion, { color: colors.subtitle }]}>
                  {country.region || (language === 'vi' ? 'Không rõ' : 'Unknown')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  
    const renderTopByRegion = () => (
      <View style={[styles.section, { backgroundColor: colors.background }]}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="trophy" size={24} color={(colors as any).accent ?? '#EF4444'} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}
          >
            {language === 'vi' ? 'Top theo khu vực' : 'Top by Region'}
          </Text>
        </View>
        {REGIONS.map(region => {
          const regionCountries = topCountriesByRegion[region] || [];
          if (regionCountries.length === 0) return null;
          return (
            <View key={region} style={styles.regionSection}>
              <Text style={[styles.regionTitle, { color: colors.text }]}>
                {getRegionEmoji(region)} {language === 'vi' ? region : ((text as any).regionNames?.[region] || region)}
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.regionList}
                style={styles.horizontalScrollView}
              >
                {regionCountries.map((country, index) => {
                  if (!country || !country.name?.common) return null;
                  return (
                    <TouchableOpacity
                      key={country.cca3 || `${region}_${index}`}
                      style={[
                        styles.topCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                          shadowColor: colors.shadow ?? '#000',
                        }
                      ]}
                      activeOpacity={0.8}
                      onPress={() => navigateToDetail(country)}
                    >
                      <View style={[
                        styles.rankBadge,
                        {
                          backgroundColor: (colors as any).accent ?? '#EF4444',
                          borderColor: colors.card,
                          shadowColor: (colors as any).accent ?? '#EF4444',
                        }
                      ]}>
                        <Text style={styles.rankText}>{index + 1}</Text>
                      </View>
                      <Image
                        source={{ uri: country.flags?.png }}
                        style={styles.topFlag}
                        onError={() => {}}
                      />
                      <Text style={[styles.topCountryName, { color: colors.text }]} numberOfLines={2}>
                        {country.name?.common}
                      </Text>
                      <Text style={[styles.topPopulation, { color: colors.subtitle, backgroundColor: colors.chipBg }]}>
                        {((country.population || 0) / 1000000).toFixed(1)}M {language === 'vi' ? 'dân' : 'pop.'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          );
        })}
      </View>
    );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, shadowColor: colors.shadow }]}>
          <MaterialCommunityIcons name="compass" size={28} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>
            {language === 'vi' ? 'Khám phá' : 'Explore'}
          </Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.subtitle }]}>
            {language === 'vi' ? 'Đang tải dữ liệu khám phá...' : 'Loading explore data...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, shadowColor: colors.shadow }]}>
        <MaterialCommunityIcons name="compass" size={28} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>
          {language === 'vi' ? 'Khám phá' : 'Explore'}
        </Text>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: 120 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderDailyDiscovery()}
        {renderRandomSuggestions()}
        {renderTopByRegion()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // backgroundColor: '#F8FAFC', // dùng màu động ở component
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    // backgroundColor: '#FFFFFF', // dùng màu động ở component
    borderBottomWidth: 1,
    // borderBottomColor: '#E5E7EB', // dùng màu động ở component
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    // shadowColor: '#000', // dùng màu động ở component
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    // color: '#1F2937', // dùng màu động ở component
    marginLeft: 12,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
    paddingTop: 8,
    // backgroundColor: '#F8FAFC', // dùng màu động ở component
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    // color: '#1F2937', // dùng màu động ở component
    marginLeft: 12,
    flex: 1,
  },
  refreshButton: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    // backgroundColor: '#F3F4F6', // dùng màu động ở component
    // borderColor: '#E5E7EB', // dùng màu động ở component
  },
  dailyCard: {
    marginHorizontal: 24,
    height: 220,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
    // backgroundColor: '#FFFFFF', // dùng màu động ở component
    // shadowColor: '#000', // dùng màu động ở component
  },
  dailyFlag: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  dailyOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    padding: 20,
    paddingTop: 30,
  },
  dailyCountryName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  dailyCountryRegion: {
    fontSize: 16,
    color: '#E5E7EB',
    marginBottom: 8,
    fontWeight: '500',
  },
  dailyStats: {
    marginTop: 8,
    flexDirection: 'column',
    gap: 4,
  },
  dailyStatText: {
    fontSize: 14,
    color: '#D1D5DB',
    fontWeight: '500',
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  horizontalScrollView: {
    paddingVertical: 8,
  },
  horizontalList: {
    paddingHorizontal: 20,
    paddingRight: 24,
  },
  randomCard: {
    width: 140,
    height: 180,
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    // backgroundColor: '#FFFFFF', // dùng màu động ở component
    // borderColor: '#F1F5F9', // dùng màu động ở component
    justifyContent: 'space-between',
    // shadowColor: '#000', // dùng màu động ở component
  },
  randomFlag: {
    width: '100%',
    height: 80,
    borderRadius: 8,
    // backgroundColor: '#F8FAFC', // dùng màu động ở component
  },
  randomCountryName: {
    fontSize: 14,
    fontWeight: '700',
    // color: '#1F2937', // dùng màu động ở component
    marginTop: 8,
    lineHeight: 18,
  },
  randomCountryRegion: {
    fontSize: 12,
    // color: '#64748B', // dùng màu động ở component
    fontWeight: '500',
    marginTop: 4,
  },
  regionSection: {
    marginBottom: 20,
  },
  regionTitle: {
    fontSize: 16,
    fontWeight: '700',
    // color: '#374151', // dùng màu động ở component
    paddingHorizontal: 24,
    marginBottom: 12,
    letterSpacing: 0.3,
  },
  regionList: {
    paddingHorizontal: 20,
    paddingRight: 24,
  },
  topCard: {
    width: 120,
    height: 160,
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    position: 'relative',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    // backgroundColor: '#FFFFFF', // dùng màu động ở component
    // borderColor: '#F1F5F9', // dùng màu động ở component
    justifyContent: 'space-between',
    // shadowColor: '#000', // dùng màu động ở component
  },
  rankBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    // backgroundColor: '#EF4444', // dùng màu động ở component
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    // shadowColor: '#EF4444', // dùng màu động ở component
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
    borderWidth: 2,
    // borderColor: '#FFFFFF', // dùng màu động ở component
  },
  rankText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  topFlag: {
    width: '100%',
    height: 60,
    borderRadius: 8,
    // backgroundColor: '#F8FAFC', // dùng màu động ở component
  },
  topCountryName: {
    fontSize: 13,
    fontWeight: '700',
    // color: '#1F2937', // dùng màu động ở component
    marginTop: 6,
    lineHeight: 16,
    minHeight: 32,
  },
  topPopulation: {
    fontSize: 11,
    // color: '#64748B', // dùng màu động ở component
    fontWeight: '600',
    // backgroundColor: '#F8FAFC', // dùng màu động ở component
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 120,
    paddingHorizontal: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    // color: '#64748B', // dùng màu động ở component
    fontWeight: '600',
    textAlign: 'center',
  },
});