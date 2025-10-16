import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../components/AppContext';
import { localeText } from '../../constants/locale';
import { themeColors } from '../../constants/theme';
import { Country, fetchAllCountries, filterCountries, REGIONS } from '../../lib/countries-api';

const FAVORITES_KEY = 'favorite_countries';

export default function HomePage() {
  const router = useRouter();
  const { theme, language } = useAppContext();
  const colors = themeColors[theme];
  const text = localeText[language];
  const isDark = theme === 'dark';

  const [countries, setCountries] = useState<Country[]>([]);
  const [filteredCountries, setFilteredCountries] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadCountries();
    loadFavorites();
  }, []);

  useEffect(() => {
    const filtered = filterCountries(
      countries,
      searchQuery,
      selectedRegion,
      null,
      sortBy,
     
    );
    setFilteredCountries(filtered);
  }, [countries, searchQuery, selectedRegion, sortBy, sortOrder]);

  const loadCountries = async () => {
    try {
      setLoading(true);
      const data = await fetchAllCountries();
      setCountries(data || []);
    } catch (error) {
      console.error('Error loading countries:', error);
      setCountries([]);
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const favoriteCountries = JSON.parse(stored);
        const favoriteIds = new Set<string>(favoriteCountries.map((c: Country) => c.cca3 || '').filter(Boolean));
        setFavorites(favoriteIds);
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const toggleFavorite = async (country: Country) => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      let favoriteCountries: Country[] = stored ? JSON.parse(stored) : [];
      
      const isCurrentlyFavorite = favoriteCountries.some(fav => fav.cca3 === country.cca3);
      
      if (isCurrentlyFavorite) {
        // Remove from favorites
        favoriteCountries = favoriteCountries.filter(fav => fav.cca3 !== country.cca3);
        setFavorites(prev => {
          const newSet = new Set(prev);
          newSet.delete(country.cca3 || '');
          return newSet;
        });
      } else {
        // Add to favorites
        favoriteCountries.push(country);
        setFavorites(prev => new Set([...prev, country.cca3 || '']));
      }
      
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteCountries));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const navigateToDetail = (country: Country) => {
    router.push({
      pathname: '/CountryDetail',
      params: { country: JSON.stringify(country) }
    });
  };

  const renderCountryItem = ({ item }: { item: Country }) => {
    const isFavorite = favorites.has(item.cca3 || '');
    return (
      <TouchableOpacity
        style={[
          styles.countryCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            shadowColor: colors.shadow ?? '#000',
          }
        ]}
        activeOpacity={0.7}
        onPress={() => navigateToDetail(item)}
      >
        <Image
          source={{ uri: item.flags?.png }}
          style={styles.flag}
          defaultSource={require('../../assets/poster.png')}
        />
        <View style={styles.countryInfo}>
          <Text style={[styles.countryName, { color: colors.text }]}>{item.name?.common || (language === 'vi' ? 'Không rõ' : 'Unknown')}</Text>
          <Text style={[styles.countryDetails, { color: colors.subtitle }]}>
            {item.capital?.[0] || (language === 'vi' ? 'Không có thủ đô' : 'No capital')} • {item.region || (language === 'vi' ? 'Không rõ khu vực' : 'Unknown region')}
          </Text>
          <Text style={[styles.population, { color: colors.subtitle }]}>
            {language === 'vi' ? 'Dân số' : 'Population'}: {(item.population || 0).toLocaleString()}
          </Text>
        </View>
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[
              styles.favoriteButton,
              { backgroundColor: colors.chipBg, borderColor: colors.border }
            ]}
            onPress={(e) => {
              e.stopPropagation();
              toggleFavorite(item);
            }}
            activeOpacity={0.7}
          >
            <MaterialCommunityIcons
              name={isFavorite ? "heart" : "heart-outline"}
              size={24}
              color={isFavorite ? colors.danger ?? "#EF4444" : colors.subtitle}
            />
          </TouchableOpacity>
          <MaterialCommunityIcons name="chevron-right" size={24} color={colors.subtitle} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderRegionFilter = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={[
        styles.regionChipModern,
        selectedRegion === item && styles.regionChipModernActive
      ]}
      onPress={() => setSelectedRegion(selectedRegion === item ? '' : item)}
      activeOpacity={0.85}
    >
      <MaterialCommunityIcons
        name="map-marker-radius"
        size={18}
        color={selectedRegion === item ? "#fff" : "#2563EB"}
        style={{ marginRight: 6 }}
      />
      <Text style={[
        styles.regionChipTextModern,
        selectedRegion === item && styles.regionChipTextModernActive
      ]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.subtitle }]}>
            {language === 'vi' ? 'Đang tải dữ liệu...' : 'Loading data...'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[
        styles.headerRow,
        { backgroundColor: colors.card, borderBottomColor: colors.border, shadowColor: colors.shadow ?? '#000' }
      ]}>
        <View style={styles.headerLeft}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.chipBg, alignItems: 'center', justifyContent: 'center' }}>
            <MaterialCommunityIcons name="earth" size={22} color={colors.primary} />
          </View>
        </View>
        <View style={styles.headerCenter}>
          <Text style={[styles.titleSmall, { color: colors.text }]}>
            {language === 'vi' ? 'Tra cứu quốc gia' : 'Country Lookup'}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={[styles.subtitleSmall, { color: colors.subtitle }]}>
              {filteredCountries.length}
            </Text>
            <MaterialCommunityIcons name="flag" size={18} color={colors.primary} />
          </View>
        </View>
      </View>

      {/* Thanh tìm kiếm hiện đại */}
      <View style={[
        styles.searchContainerModern,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          shadowColor: colors.primary
        }
      ]}>
        <MaterialCommunityIcons name="magnify" size={22} color={colors.primary} style={styles.searchIconModern} />
        <TextInput
          style={[styles.searchInputModern, { color: colors.text }]}
          placeholder={language === 'vi' ? 'Tìm kiếm quốc gia, thủ đô...' : 'Search country, capital...'}
          placeholderTextColor={colors.subtitle}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialCommunityIcons name="close-circle" size={20} color={colors.subtitle} />
          </TouchableOpacity>
        )}
      </View>

      {/* Lọc khu vực hiện đại */}
      <View style={styles.filtersContainerModern}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={REGIONS}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.regionChipModern,
                { backgroundColor: selectedRegion === item ? colors.primary : colors.chipBg, borderColor: selectedRegion === item ? colors.primary : colors.border, shadowColor: selectedRegion === item ? colors.primary : colors.shadow ?? '#000' },
                selectedRegion === item && styles.regionChipModernActive
              ]}
              onPress={() => setSelectedRegion(selectedRegion === item ? '' : item)}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons
                name="map-marker-radius"
                size={18}
                color={selectedRegion === item ? "#fff" : colors.primary}
                style={{ marginRight: 6 }}
              />
              <Text style={[
                    styles.regionChipTextModern,
                    { color: selectedRegion === item ? "#fff" : colors.primary }
                  ]}>
                    {language === 'vi' ? item : ((text as any).regionNames?.[item] || item)}
                  </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
          style={styles.regionListModern}
        />
      </View>

      <View style={styles.sortContainer}>
        <Text style={[styles.sortLabel, { color: colors.subtitle }]}>
          {language === 'vi' ? 'Sắp xếp:' : 'Sort:'}
        </Text>
        <TouchableOpacity
          style={[
            styles.sortOption,
            { backgroundColor: sortBy === 'name' ? colors.primary : colors.card, borderColor: sortBy === 'name' ? colors.primary : colors.border, shadowColor: sortBy === 'name' ? colors.primary : colors.shadow ?? '#000' },
            sortBy === 'name' && styles.sortOptionActive
          ]}
          onPress={() => {
            setSortBy('name');
            setSortOrder('asc');
          }}
        >
          <Text style={[
            styles.sortOptionText,
            { color: sortBy === 'name' ? '#fff' : colors.subtitle }
          ]}>
            {language === 'vi' ? 'Tên (A-Z)' : 'Name (A-Z)'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.sortOption,
            { backgroundColor: sortBy === 'population' ? colors.primary : colors.card, borderColor: sortBy === 'population' ? colors.primary : colors.border, shadowColor: sortBy === 'population' ? colors.primary : colors.shadow ?? '#000', flexDirection: 'row', alignItems: 'center' },
            sortBy === 'population' && styles.sortOptionActive
          ]}
          onPress={() => {
            setSortBy('population');
            setSortOrder('asc');
          }}
        >
          <MaterialCommunityIcons
            name="arrow-up"
            size={16}
            color={sortBy === 'population' ? "#fff" : colors.subtitle}
            style={{ marginRight: 4 }}
          />
          <Text style={[
            styles.sortOptionText,
            { color: sortBy === 'population' ? '#fff' : colors.subtitle }
          ]}>
            {language === 'vi' ? 'Dân số' : 'Population'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.sortOption,
            { backgroundColor: sortBy === 'area' ? colors.primary : colors.card, borderColor: sortBy === 'area' ? colors.primary : colors.border, shadowColor: sortBy === 'area' ? colors.primary : colors.shadow ?? '#000', flexDirection: 'row', alignItems: 'center' },
            sortBy === 'area' && styles.sortOptionActive
          ]}
          onPress={() => {
            setSortBy('area');
            setSortOrder('asc');
          }}
        >
          <MaterialCommunityIcons
            name="arrow-up"
            size={16}
            color={sortBy === 'area' ? "#fff" : colors.subtitle}
            style={{ marginRight: 4 }}
          />
          <Text style={[
            styles.sortOptionText,
            { color: sortBy === 'area' ? '#fff' : colors.subtitle }
          ]}>
            {language === 'vi' ? 'Diện tích' : 'Area'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredCountries}
        renderItem={renderCountryItem}
        keyExtractor={(item) => item.cca3 || ''}
        style={styles.list}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 120,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 17,
    color: '#64748B',
    fontWeight: '600',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    //
    backgroundColor: '#EFF6FF',
    
    margin: 10,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  headerLeft: {
    width: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRight: {
    minWidth: 70,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  titleSmall: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2563EB',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  subtitleSmall: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '500',
    textAlign: 'right',
  },
  searchContainerModern: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 24,
    marginVertical: 18,
    paddingHorizontal: 18,
    borderRadius: 24,
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 8,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    minHeight: 54,
    gap: 8,
  },
  searchIconModern: {
    marginRight: 8,
  },
  searchInputModern: {
    flex: 1,
    fontSize: 17,
    color: '#1F2937',
    fontWeight: '500',
    paddingVertical: 8,
    backgroundColor: 'transparent',
  },
  filtersContainerModern: {
    paddingHorizontal: 18,
    marginBottom: 10,
    marginTop: 2,
  },
  regionListModern: {
    flexGrow: 0,
  },
  regionChipModern: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#E0E7FF',
    shadowColor: '#2563EB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  regionChipModernActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
    shadowColor: '#2563EB',
    shadowOpacity: 0.18,
  },
  regionChipTextModern: {
    fontSize: 15,
    color: '#2563EB',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  regionChipTextModernActive: {
    color: '#fff',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  sortLabel: {
    fontSize: 15,
    color: '#64748B',
    marginRight: 16,
    fontWeight: '600',
  },
  sortOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginRight: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  sortOptionActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
    shadowColor: '#3B82F6',
    shadowOpacity: 0.2,
  },
  sortOptionText: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  sortOptionTextActive: {
    color: '#FFFFFF',
  },
  list: {
    flex: 1,
    paddingHorizontal: 24,
  },
  countryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  flag: {
    width: 56,
    height: 40,
    borderRadius: 8,
    marginRight: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  countryInfo: {
    flex: 1,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  favoriteButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  countryName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  countryDetails: {
    fontSize: 15,
    color: '#64748B',
    fontWeight: '500',
    marginBottom: 6,
  },
  population: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '600',
  },
});

