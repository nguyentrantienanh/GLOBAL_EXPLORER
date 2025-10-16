import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../components/AppContext';
import { localeText } from '../../constants/locale';
import { themeColors } from '../../constants/theme';
import { Country } from '../../lib/countries-api';

const FAVORITES_KEY = 'favorite_countries';

export default function FavoritesPage() {
  const router = useRouter();
  const [favorites, setFavorites] = useState<Country[]>([]);
  const [loading, setLoading] = useState(true);
  const { theme, language } = useAppContext();
  const colors = themeColors[theme];
  const text = localeText[language];

  useEffect(() => { loadFavorites(); }, []);
  useFocusEffect(useCallback(() => { loadFavorites(); }, []));

  const loadFavorites = async () => {
    try {
      setLoading(true);
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      if (stored) setFavorites(JSON.parse(stored));
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (cca3: string) => {
    Alert.alert(
      language === 'vi' ? 'Xóa khỏi yêu thích' : 'Remove from favorites',
      language === 'vi' ? 'Bạn có chắc muốn xóa quốc gia này khỏi danh sách yêu thích?' : 'Are you sure you want to remove this country from favorites?',
      [
        { text: language === 'vi' ? 'Hủy' : 'Cancel', style: 'cancel' },
        {
          text: language === 'vi' ? 'Xóa' : 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              const updated = favorites.filter(f => f.cca3 !== cca3);
              setFavorites(updated);
              await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
            } catch (error) {
              console.error('Error removing favorite:', error);
            }
          }
        }
      ]
    );
  };

  const navigateToDetail = (country: Country) => {
    router.push({ pathname: '/CountryDetail', params: { country: JSON.stringify(country) } });
  };

  const renderFavoriteItem = ({ item }: { item: Country }) => (
    <TouchableOpacity 
      style={[styles.favoriteCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      activeOpacity={0.7}
      onPress={() => navigateToDetail(item)}
    >
      <Image source={{ uri: item.flags?.png }} style={styles.flag} />
      <View style={styles.countryInfo}>
        <Text style={[styles.countryName, { color: colors.text }]}>{item.name?.common}</Text>
        <Text style={[styles.countryDetails, { color: colors.subtitle }]}>
          {item.capital?.[0]} • {item.region}
        </Text>
        <Text style={[styles.population, { color: colors.subtitle }]}>
          {language === 'vi' ? 'Dân số' : 'Population'}: {(item.population || 0).toLocaleString()}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={(e) => {
          e.stopPropagation();
          removeFavorite(item.cca3 || '');
        }}
        activeOpacity={0.7}
      >
        <MaterialCommunityIcons name="heart" size={24} color={colors.primary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={[styles.emptyContainer, { backgroundColor: colors.background }] }>
      <MaterialCommunityIcons name="heart-outline" size={64} color={colors.border} />
      <Text style={[styles.emptyTitle, { color: colors.subtitle }]}>{language === 'vi' ? 'Chưa có quốc gia yêu thích' : 'No favorite countries yet'}</Text>
      <Text style={[styles.emptySubtitle, { color: colors.subtitle }]}>
        {language === 'vi' ? 'Thêm các quốc gia vào danh sách yêu thích để xem tại đây' : 'Add countries to your favorites to view them here'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }] }>
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }] }>
        <MaterialCommunityIcons name="heart" size={24} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>{language === 'vi' ? 'Yêu thích' : 'Favorites'}</Text>
        <Text style={[styles.subtitle, { color: colors.subtitle }]}>{favorites.length} {language === 'vi' ? 'quốc gia' : 'countries'}</Text>
      </View>

      {favorites.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={favorites}
          renderItem={renderFavoriteItem}
          keyExtractor={(item) => item.cca3 || ''}
          style={styles.list}
          contentContainerStyle={{ paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  title: { fontSize: 24, fontWeight: '700', marginLeft: 12, flex: 1 },
  subtitle: { fontSize: 14 },
  list: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  favoriteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  flag: { width: 48, height: 32, borderRadius: 4, marginRight: 16 },
  countryInfo: { flex: 1 },
  countryName: { fontSize: 16, fontWeight: '600' },
  countryDetails: { fontSize: 14, marginTop: 2 },
  population: { fontSize: 12, marginTop: 4 },
  removeButton: { padding: 8 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40, paddingBottom: 120 },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginTop: 16, textAlign: 'center' },
  emptySubtitle: { fontSize: 14, marginTop: 8, textAlign: 'center', lineHeight: 20 },
});