import { MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { useAppContext } from '../components/AppContext';
import { localeText } from '../constants/locale';
import { themeColors } from '../constants/theme';
import { Country, fetchCountryByCCA3 } from '../lib/countries-api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const FAVORITES_KEY = 'favorite_countries';

export default function CountryDetail() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [country, setCountry] = useState<Country | null>(null);
  const [detailedCountry, setDetailedCountry] = useState<Country | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const scrollViewRef = React.useRef<ScrollView>(null);
  const { theme, language } = useAppContext();
  const colors: any = themeColors[theme as keyof typeof themeColors];
  const text = localeText[language];
  const isDark = theme === 'dark';

  useEffect(() => {
    if (params.country) {
      try {
        const countryData = JSON.parse(params.country as string);
        setCountry(countryData);
        checkIfFavorite(countryData);
      } catch (error) {
        console.error('Error parsing country data:', error);
        router.back();
      }
    }
  }, [params.country]);

    useEffect(() => {
      const fetchDetail = async () => {
        if (country?.cca3) {
          setLoading(true);
          try {
            const detail = await fetchCountryByCCA3(country.cca3);
            if (detail) setDetailedCountry(detail);
          } catch (error) {
            console.error('Error fetching country detail:', error);
          } finally {
            setLoading(false);
          }
        }
      };
      fetchDetail();
    }, [country]);

  const checkIfFavorite = async (countryData: Country) => {
    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const favorites = JSON.parse(stored);
        const isFav = favorites.some((fav: Country) => fav.cca3 === countryData.cca3);
        setIsFavorite(isFav);
      }
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const toggleFavorite = async () => {
    if (!country) return;

    try {
      const stored = await AsyncStorage.getItem(FAVORITES_KEY);
      let favorites: Country[] = stored ? JSON.parse(stored) : [];

      if (isFavorite) {
        favorites = favorites.filter(fav => fav.cca3 !== country.cca3);
        setIsFavorite(false);
      } else {
        favorites.push(country);
        setIsFavorite(true);
      }

      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

 const openMap = async () => {
  if (!country?.latlng || country.latlng.length < 2) {
    Alert.alert(language === 'vi' ? 'Lỗi' : 'Error',
                language === 'vi' ? 'Không thể tìm thấy tọa độ của quốc gia này'
                                   : 'Coordinates not available for this country');
    return;
  }

  const [lat, lng] = country.latlng;
  const zoom = 6; // có thể chỉnh 3–12 tùy bạn
  const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`;

  try {
    // mở trong trình duyệt in-app (Expo)
    await WebBrowser.openBrowserAsync(osmUrl);
  } catch {
    // fallback nếu WebBrowser lỗi
    Linking.openURL(osmUrl).catch(() => {
      Alert.alert(language === 'vi' ? 'Lỗi' : 'Error',
                  language === 'vi' ? 'Không thể mở OpenStreetMap'
                                     : 'Unable to open OpenStreetMap');
    });
  }
};


  const openWikipedia = async () => {
    if (!country?.name?.common) {
      Alert.alert('Lỗi', 'Không thể tìm thấy tên quốc gia');
      return;
    }

    const countryName = encodeURIComponent(country.name.common);
    const url = `https://en.wikipedia.org/wiki/Special:Search?search=${countryName}`;
    
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      Alert.alert('Lỗi', 'Không thể mở Wikipedia');
    }
  };

  if (!country) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle" size={64} color={colors.danger ?? "#EF4444"} />
          <Text style={[styles.errorText, { color: colors.subtitle }]}>
            {language === 'vi' ? 'Không thể tải thông tin quốc gia' : 'Unable to load country information'}
          </Text>
          <TouchableOpacity style={[styles.backButton, { backgroundColor: colors.primary }]} onPress={() => router.back()}>
            <Text style={[styles.backButtonText, { color: "#fff" }]}>
              {language === 'vi' ? 'Quay lại' : 'Go back'}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Computed values
  const data = detailedCountry || country;
  const lat = data.latlng?.[0] ?? 0;
  const lng = data.latlng?.[1] ?? 0;
  const prettyLangs = data.languages ? Object.values(data.languages).join(', ') : '—';
  const currencies = data.currencies
    ? Object.entries(data.currencies)
        .map(([k, v]) => `${v?.name || k}${v?.symbol ? ` (${v.symbol})` : ''}`)
        .join(' • ')
    : '—';
  const timezones = data.timezones?.slice(0, 3).join(' • ') || '—';
  const tlds = data.tld?.join(' • ') || '—';
  const borders = data.borders || [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border, shadowColor: colors.shadow ?? '#000' }]}>
        <TouchableOpacity style={[styles.backBtn, { backgroundColor: colors.chipBg }]} onPress={() => router.back()}>
          <MaterialCommunityIcons name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
            {data.name?.common || (language === 'vi' ? 'Chi tiết quốc gia' : 'Country Detail')}
          </Text>
        </View>
        <TouchableOpacity style={[styles.favoriteBtn, { backgroundColor: colors.chipBg }]} onPress={toggleFavorite}>
          <MaterialCommunityIcons
            name={isFavorite ? "heart" : "heart-outline"}
            size={24}
            color={isFavorite ? colors.danger ?? "#EF4444" : colors.subtitle}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* Header Card with Flag */}
        <View style={[styles.headerCard, { backgroundColor: colors.card, shadowColor: colors.shadow ?? '#000' }]}>
          <View style={[styles.flagContainer, { backgroundColor: colors.chipBg }]}>
            <Image source={{ uri: data.flags?.png }} style={styles.flagImage} />
          </View>
          <View style={styles.nameContainer}>
            <Text style={[styles.countryName, { color: colors.text }]}>{data.name?.common}</Text>
            <Text style={[styles.officialName, { color: colors.subtitle }]}>{data.name?.official}</Text>
            {/* Chip trạng thái độc lập/phụ thuộc */}
            {typeof data.independent === 'boolean' && (
              <View style={{ alignItems: 'center', marginTop: 8, marginBottom: 4 }}>
                  {/* Use neutral chip background and color the border/icon/text with success/danger so it looks consistent in both themes */}
                  <View style={[
                    styles.chip,
                    { backgroundColor: colors.chipBg, borderColor: data.independent ? (colors as any).success ?? '#10B981' : (colors as any).danger ?? '#EF4444' }
                  ]}>
                    <MaterialCommunityIcons
                      name={data.independent ? "check-circle" : "close-circle"}
                      size={14}
                      color={data.independent ? (colors as any).success ?? "#10B981" : (colors as any).danger ?? "#EF4444"}
                    />
                    <Text style={[styles.chipText, { marginLeft: 4, color: data.independent ? (colors as any).success ?? '#10B981' : (colors as any).danger ?? '#EF4444' }]}>
                      {data.independent
                        ? (language === 'vi' ? 'Độc lập' : 'Independent')
                        : (language === 'vi' ? 'Phụ thuộc' : 'Dependent')}
                    </Text>
                  </View>
                </View>
            )}
            {/* Chip mã quốc gia */}
            <View style={[styles.chipContainer, { justifyContent: 'center', marginTop: 4 }]}>
              {data.cca3 && (
                <View style={[styles.chip, { backgroundColor: colors.chipBg, borderColor: colors.border }]}>
                  <Text style={styles.chipText}>CCA3: {data.cca3}</Text>
                </View>
              )}
              {data.cca2 && (
                <View style={[styles.chip, { backgroundColor: colors.chipBg, borderColor: colors.border }]}>
                  <Text style={styles.chipText}>CCA2: {data.cca2}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
{/* Action Buttons */}
<View style={styles.actionButtons}>
 <TouchableOpacity
  style={[styles.actionButton, { backgroundColor: colors.primary }]}
  activeOpacity={0.8}
  onPress={openMap}
>
  <MaterialCommunityIcons name="map-marker-radius-outline" size={22} color="#fff" />
  <Text style={styles.actionText}>
    {language === "vi" ? "Mở bản đồ" : "Open Map"}
  </Text>
</TouchableOpacity>


  <TouchableOpacity
    style={[styles.actionButton, { backgroundColor: (colors as any).success ?? "#10B981" }]}
    activeOpacity={0.8}
    onPress={openWikipedia}
  >
    <MaterialCommunityIcons name="wikipedia" size={22} color="#fff" />
    <Text style={styles.actionText}>{language === "vi" ? "Xem Wikipedia" : "View Wikipedia"}</Text>
  </TouchableOpacity>
</View>

        {/* Geography Section */}
        <InfoSection
          title={language === 'vi' ? 'Địa lý' : 'Geography'}
          icon="earth"
          iconColor={colors.primary}
          colors={colors}
        >
          <InfoRow colors={colors} label={language === 'vi' ? 'Khu vực' : 'Region'} value={`${data.region}${data.subregion ? ` • ${data.subregion}` : ''}`} />
          <InfoRow colors={colors} label={language === 'vi' ? 'Thủ đô' : 'Capital'} value={data.capital?.[0] || '—'} />
          <InfoRow colors={colors} label={language === 'vi' ? 'Tọa độ' : 'Coordinates'} value={`${lat.toFixed(2)}, ${lng.toFixed(2)}`} />
          <InfoRow colors={colors} label={language === 'vi' ? 'Diện tích' : 'Area'} value={data.area ? `${data.area.toLocaleString()} km²` : '—'} />
        </InfoSection>

        {/* Population & Language Section */}
        <InfoSection
          title={language === 'vi' ? 'Dân cư & Ngôn ngữ' : 'Population & Language'}
          icon="account-group"
          iconColor={(colors as any).success ?? "#10B981"}
          colors={colors}
        >
          <InfoRow colors={colors} label={language === 'vi' ? 'Dân số' : 'Population'} value={data.population?.toLocaleString() || '—'} />
          <InfoRow colors={colors} label={language === 'vi' ? 'Ngôn ngữ' : 'Languages'} value={prettyLangs} />
        </InfoSection>

        {/* System Section */}
        <InfoSection
          title={language === 'vi' ? 'Hệ thống' : 'System'}
          icon="cog"
          iconColor={colors.secondary ?? "#8B5CF6"}
          colors={colors}
        >
          <InfoRow colors={colors} label={language === 'vi' ? 'Tiền tệ' : 'Currency'} value={currencies} />
          <InfoRow colors={colors} label={language === 'vi' ? 'Múi giờ' : 'Timezone'} value={timezones} />
          <InfoRow colors={colors} label={language === 'vi' ? 'Tên miền' : 'Domain'} value={tlds} />
          {data.car?.side && (
            <InfoRow
              colors={colors}
              label={language === 'vi' ? 'Làn xe' : 'Driving side'}
              value={data.car.side === 'left'
                ? (language === 'vi' ? 'Đi bên trái' : 'Drive on left')
                : (language === 'vi' ? 'Đi bên phải' : 'Drive on right')}
            />
          )}
        </InfoSection>

        {/* Borders Section */}
        <InfoSection
          title={language === 'vi' ? 'Quốc gia giáp biên' : 'Bordering countries'}
          icon="map-marker-multiple"
          iconColor={colors.warning ?? "#F59E0B"}
          colors={colors}
        >
          {borders.length > 0 ? (
            <View style={styles.bordersContainer}>
              {borders.map((border) => (
                <TouchableOpacity
                  key={border}
                  style={[styles.borderChip, { backgroundColor: colors.chipBg, borderColor: colors.border }]}
                  onPress={() => {
                    router.push({
                      pathname: '/CountryDetail',
                      params: { country: JSON.stringify({ cca3: border }) }
                    });
                  }}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.borderChipText, { color: colors.text }]}>{border}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <Text style={{ color: colors.subtitle, fontStyle: 'italic', textAlign: 'center', marginVertical: 8 }}>
              {language === 'vi' ? 'Không có quốc gia giáp biên' : 'No bordering countries'}
            </Text>
          )}
        </InfoSection>

        {/* Interactive Map */}
        <View style={styles.mapSection}>
          <View style={styles.mapHeader}>
            <MaterialCommunityIcons name="map" size={24} color={colors.danger ?? "#EF4444"} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {language === 'vi' ? 'Vị trí trên bản đồ' : 'Location on map'}
            </Text>
          </View>
          <View style={[styles.mapContainer, { backgroundColor: colors.mapBg || colors.card }]}>
            {Platform.OS === 'web' ? (
              <iframe
                title="OpenStreetMap"
                style={{ width: '100%', height: '100%', border: 0 }}
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${lng - 5}%2C${lat - 3}%2C${lng + 5}%2C${lat + 3}&layer=mapnik&marker=${lat}%2C${lng}`}
              />
            ) : (
              <WebView
                style={{ flex: 1 }}
                source={{
                  uri: `https://www.openstreetmap.org/export/embed.html?bbox=${lng - 5}%2C${lat - 3}%2C${lng + 5}%2C${lat + 3}&layer=mapnik&marker=${lat}%2C${lng}`,
                }}
                scrollEnabled={true}
                nestedScrollEnabled={false}
                onTouchStart={() => {
                  if (scrollViewRef.current) {
                    scrollViewRef.current.setNativeProps({ scrollEnabled: false });
                  }
                }}
                onTouchEnd={() => {
                  if (scrollViewRef.current) {
                    scrollViewRef.current.setNativeProps({ scrollEnabled: true });
                  }
                }}
              />
            )}
          </View>
        </View>

         
      </ScrollView>
    </SafeAreaView>
  );
}

interface InfoSectionProps {
  title: string;
  icon: string;
  iconColor: string;
  children: React.ReactNode;
  colors?: any;
}

function InfoSection({ title, icon, iconColor, children, colors }: InfoSectionProps) {
  return (
    <View style={[styles.infoSection, { backgroundColor: colors?.card }]}>
      <View style={styles.sectionHeader}>
        <MaterialCommunityIcons name={icon as any} size={24} color={iconColor} />
        <Text style={[styles.sectionTitle, { color: colors?.text }]}>{title}</Text>
      </View>
      <View style={styles.sectionContent}>
        {children}
      </View>
    </View>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({ label, value, colors }: InfoRowProps & { colors?: any }) {
  return (
    <View style={styles.infoRow}>
      <Text style={[styles.infoLabel, { color: colors?.subtitle }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors?.text }]} numberOfLines={4}>{value}</Text>
    </View>
  );
}

interface DetailRowProps {
  icon: string;
  label: string;
  value: string;
  iconColor: string;
}

function DetailRow({ icon, label, value, iconColor, colors }: DetailRowProps & { colors?: any }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <MaterialCommunityIcons name={icon as any} size={20} color={iconColor} />
      </View>
      <View style={styles.detailContent}>
        {/* colors prop is optional; when provided it controls text colors */}
        <Text style={[styles.detailLabel, { color: colors?.subtitle }]}>{label}</Text>
        <Text style={[styles.detailValue, { color: colors?.text }]}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  errorText: {
    fontSize: 18,
    color: '#64748B',
    marginTop: 16,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#3B82F6',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    textAlign: 'center',
    marginHorizontal: 16,
  },
  favoriteBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  flagContainer: {
    height: 200,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  flagImage: {
    width: '80%',
    height: '80%',
    borderRadius: 12,
  },
  nameContainer: {
    padding: 24,
    alignItems: 'center',
  },
  countryName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  officialName: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipIndependent: {
    backgroundColor: '#ECFDF5',
    borderColor: '#10B981',
  },
  chipDependent: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
  },
  chipText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    marginLeft: 12,
  },
  sectionContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  infoLabel: {
    width: 120,
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  infoValue: {
    flex: 1,
    fontSize: 14,
    color: '#1F2937',
    fontWeight: '600',
  },
  bordersContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  borderChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  borderChipText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  mapSection: {
    marginHorizontal: 20,
    marginTop: 16,
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  mapContainer: {
    height: 300,
    backgroundColor: '#000',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
 
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  wikiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 8,
  },
  // Legacy styles for compatibility
  flagSection: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#FFFFFF',
    marginBottom: 20,
  },
  quickInfoContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  infoCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  detailsSection: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 16,
    color: '#1F2937',
    fontWeight: '600',
    marginTop: 2,
  },
  actionButtons: {
    marginHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  actionText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
    letterSpacing: 0.3,
  },

});