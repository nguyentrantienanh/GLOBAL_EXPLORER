import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppContext } from '../../components/AppContext';
import { localeText } from '../../constants/locale';
import { themeColors } from '../../constants/theme';
import { Country, fetchAllCountries, fetchCountryByCCA3 } from '../../lib/countries-api';

 

const CompareScreen = () => {
  const [selected, setSelected] = useState<string[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [countryList, setCountryList] = useState<Country[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [isComparing, setIsComparing] = useState(false);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const { theme, language } = useAppContext();
  const colors = themeColors[theme];
  const text = localeText[language];

  // Định nghĩa màu động cho dark mode
  const isDark = theme === 'dark';

  // Lấy danh sách quốc gia từ API nội bộ khi mount
  useEffect(() => {
    const getCountries = async () => {
      setLoadingCountries(true);
      try {
        const data = await fetchAllCountries();
        setCountryList(
          data.map((c: any) => ({
            cca3: c.cca3 || '',
            name: c.name && typeof c.name.common === 'string' ? c.name : { common: '' },
            flag: typeof c.flag === 'string' && c.flag
              ? c.flag
              : (c.flags?.png || c.flags?.svg || ''),
            population: typeof c.population === 'number' ? c.population : 0,
            area: typeof c.area === 'number' ? c.area : 0,
            timezones: Array.isArray(c.timezones) ? c.timezones : [],
          }))
        );
      } catch (e) {
        setCountryList([]);
      } finally {
        setLoadingCountries(false);
      }
    };
    getCountries();
  }, []);

  // Chỉ cho phép chọn quốc gia khi countryList đã có dữ liệu
  const toggleSelect = (cca3: string) => {
    if (loadingCountries || !countryList.find(c => c.cca3 === cca3)) return;
    setSelected(prev => {
      if (prev.includes(cca3)) {
        return prev.filter(code => code !== cca3);
      } else if (prev.length < 3) {
        return [...prev, cca3];
      } else {
        return prev;
      }
    });
  };

  // Khi nhấn So sánh, nếu thiếu trường flag thì lấy từ countryList
  const handleCompare = async () => {
    setLoading(true);
    setIsComparing(true);
    try {
      const results: Country[] = [];
      for (const code of selected) {
        let detail = await fetchCountryByCCA3(code);
        if (detail) {
          // Chuẩn hóa dữ liệu trả về
          (detail as any).flag = typeof (detail as any).flag === 'string' && (detail as any).flag
            ? (detail as any).flag
            : (detail.flags?.png || detail.flags?.svg || (countryList.find(c => c.cca3 === code) as any)?.flag || '');
          detail.name = detail.name && typeof detail.name.common === 'string'
            ? detail.name
            : (countryList.find(c => c.cca3 === code)?.name || { common: '' });
          detail.population = typeof detail.population === 'number' ? detail.population : 0;
          detail.area = typeof detail.area === 'number' ? detail.area : 0;
          detail.timezones = Array.isArray(detail.timezones) ? detail.timezones : [];
          results.push(detail);
        }
      }
      setCountries(results);
    } catch (e) {
      setCountries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetCompare = () => {
    setIsComparing(false);
    setCountries([]);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }] }>
      <View style={{ flex: 1, paddingBottom: 24, backgroundColor: colors.background }}>
        <View style={[
          styles.header,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            shadowColor: isDark ? '#222' : colors.text,
            shadowOpacity: isDark ? 0.18 : 0.08,
            shadowRadius: isDark ? 7 : 3,
            elevation: 3,
            justifyContent: 'flex-start', // căn về trái
          }
        ]}>
          <MaterialCommunityIcons name="layers" size={24} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text, marginLeft: 8 }]}>
            {language === 'vi' ? 'So sánh quốc gia' : 'Compare countries'}
          </Text>
        </View>
        <Text style={[
          styles.subtitle,
          {
            color: colors.subtitle,
            fontWeight: isDark ? '500' : '400',
            letterSpacing: isDark ? 0.2 : 0,
          }
        ]}>
          {language === 'vi'
            ? 'Chọn 2–3 quốc gia để so sánh thông tin: dân số, diện tích, múi giờ...'
            : 'Select 2–3 countries to compare: population, area, timezone...'}
        </Text>
        {!isComparing ? (
          <View>
            <View style={[
              styles.searchRow,
              { backgroundColor: colors.background } // chỉnh màu nền ngoài ô tìm kiếm
            ]}>
              <View style={[
                styles.searchBox,
                {
                  backgroundColor: isDark ? '#23263a' : colors.chipBg,
                  borderColor: isDark ? colors.border : '#E2E8F0',
                  borderWidth: 1,
                }
              ]}>
                <MaterialCommunityIcons name="magnify" size={18} color={colors.subtitle} />
                <TextInput
                  style={[
                    styles.searchInput,
                    {
                      color: colors.text,
                      backgroundColor: 'transparent',
                      fontWeight: isDark ? '500' : '400',
                    }
                  ]}
                  placeholder={language === 'vi' ? 'Tìm kiếm quốc gia...' : 'Search country...'}
                  value={search}
                  onChangeText={setSearch}
                  placeholderTextColor={isDark ? '#94a3b8' : colors.subtitle}
                />
              </View>
            </View>
            {selected.length > 0 && (
              <View style={styles.selectedList}>
                {selected.map(code => {
                  const country = countryList.find(c => c.cca3 === code);
                  if (!country) return null;
                  return (
                    <View style={[
                      styles.selectedChip,
                      {
                        backgroundColor: isDark ? '#2e3350' : colors.chipBg,
                        borderColor: colors.primary,
                        shadowColor: isDark ? '#222' : colors.primary,
                        shadowOpacity: isDark ? 0.13 : 0.09,
                        shadowRadius: isDark ? 6 : 3,
                        elevation: 2,
                      }
                    ]} key={code}>
                      <View style={[
                        styles.flagCircle,
                        {
                          backgroundColor: isDark ? '#23263a' : colors.card,
                          borderColor: colors.border,
                        }
                      ]}>
                        {(country as any).flag
                          ? <Image source={{ uri: (country as any).flag }} style={styles.flagImg} />
                          : <View style={[styles.flagImg, { backgroundColor: '#eee' }]} />}
                      </View>
                      <Text style={[
                        styles.selectedChipText,
                        { color: isDark ? '#fff' : colors.text }
                      ]}>{country.name?.common || ''}</Text>
                      <TouchableOpacity onPress={() => toggleSelect(code)} style={styles.removeBtn}>
                        <MaterialCommunityIcons name="close" size={16} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            )}
            <View style={[
              styles.selectList,
              { backgroundColor: colors.background } // chỉnh màu nền ngoài list nước
            ]}>
              {loadingCountries ? (
                <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 12 }} />
              ) : countryList.length === 0 ? (
                <Text style={{ textAlign: 'center', color: colors.subtitle, marginVertical: 12 }}>
                  {language === 'vi' ? 'Không thể tải danh sách quốc gia.' : 'Unable to load country list.'}
                </Text>
              ) : (
                <FlatList
                  data={countryList.filter(c => c.name?.common?.toLowerCase().includes(search.toLowerCase()))}
                  keyExtractor={item => item.cca3 ?? ''}
                  renderItem={({ item }) => {
                    const id = item.cca3 ?? '';
                    const selectedForItem = selected.includes(id);
                    return (
                      <TouchableOpacity
                        style={[
                          styles.countryChip,
                          {
                            backgroundColor: selectedForItem
                              ? colors.primary
                              : (isDark ? '#23263a' : colors.chipBg),
                            borderColor: selectedForItem
                              ? colors.primary
                              : colors.border,
                            shadowColor: isDark ? '#222' : colors.primary,
                            shadowOpacity: isDark ? 0.13 : 0.09,
                            shadowRadius: isDark ? 6 : 3,
                            elevation: selectedForItem ? 2 : 0,
                          }
                        ]}
                        onPress={() => toggleSelect(id)}
                        activeOpacity={0.7}
                        disabled={loadingCountries || !item.cca3}
                      >
                          <View style={styles.chipFlagRow}>
                          <View style={[
                            styles.flagCircle,
                            {
                              backgroundColor: isDark ? '#23263a' : colors.card,
                              borderColor: colors.border,
                            }
                          ]}>
                            {(item as any).flag
                              ? <Image source={{ uri: (item as any).flag }} style={styles.flagImg} />
                              : <View style={[styles.flagImg, { backgroundColor: '#eee' }]} />}
                          </View>
                          <Text style={[
                            styles.chipText,
                            {
                              color: selectedForItem
                                ? (isDark ? '#fff' : colors.card)
                                : colors.text,
                              fontWeight: selectedForItem ? '700' : '600',
                            }
                          ]}>{item.name?.common || ''}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  }}
                  showsVerticalScrollIndicator={true}
                  style={{ maxHeight: 110 }}
                />
              )}
            </View>
            <TouchableOpacity
              style={[
                styles.compareBtn,
                {
                  backgroundColor: colors.primary,
                  shadowColor: isDark ? '#222' : colors.primary,
                  opacity: (selected.length < 2 || loadingCountries || countryList.length === 0) ? 0.5 : 1,
                }
              ]}
              disabled={selected.length < 2 || loadingCountries || countryList.length === 0}
              onPress={handleCompare}
            >
              <MaterialCommunityIcons name="chart-bar" size={20} color="#fff" />
              <Text style={[
                styles.compareBtnText,
                { color: '#fff' } // chữ luôn trắng
              ]}>{language === 'vi' ? 'So sánh' : 'Compare'}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[
            styles.selectedListCompare,
            { backgroundColor: colors.background } // sửa background cùng màu background chính
          ]}>
            {selected.map(code => {
              const country = countryList.find(c => c.cca3 === code);
              if (!country) return null;
              return (
                <View style={[
                  styles.selectedChipCompare,
                  {
                    borderColor: colors.primary,
                    backgroundColor: isDark ? '#23263a' : colors.chipBg,
                    shadowColor: isDark ? '#222' : colors.primary,
                    shadowOpacity: isDark ? 0.13 : 0.09,
                    shadowRadius: isDark ? 6 : 3,
                    elevation: 2,
                  }
                ]} key={code}>
                  <View style={[
                    styles.flagCircle,
                    {
                      backgroundColor: isDark ? '#23263a' : colors.card,
                      borderColor: colors.border,
                    }
                  ]}>
                    {(country as any).flag
                      ? <Image source={{ uri: (country as any).flag }} style={styles.flagImg} />
                      : <View style={[styles.flagImg, { backgroundColor: '#eee' }]} />}
                  </View>
                  <Text style={[
                    styles.selectedChipTextCompare,
                    { color: colors.primary }
                  ]}>{country.name?.common || ''}</Text>
                </View>
              );
            })}
            <TouchableOpacity
              onPress={handleResetCompare}
              style={[
                styles.resetBtn,
                {
                  borderColor: colors.primary,
                  backgroundColor: isDark ? '#23263a' : colors.chipBg,
                  shadowColor: isDark ? '#222' : colors.primary,
                  shadowOpacity: isDark ? 0.13 : 0.09,
                  shadowRadius: isDark ? 6 : 3,
                  elevation: 2,
                }
              ]}
            >
              <MaterialCommunityIcons name="refresh" size={18} color={colors.primary} />
              <Text style={[
                styles.resetBtnText,
                { color: colors.primary }
              ]}>{language === 'vi' ? 'Đặt lại' : 'Reset'}</Text>
            </TouchableOpacity>
          </View>
        )}
        <View style={{ flex: 1, marginTop: 12 }}>
          {loading ? (
            <ActivityIndicator size="large" color={colors.primary} />
          ) : countries.length > 0 ? (
            <View
              style={[
                styles.resultTable,
                {
                  backgroundColor: isDark ? '#23263a' : colors.card,
                  borderWidth: 1,
                  borderColor: isDark ? '#374151' : colors.border,
                  shadowColor: isDark ? '#222' : colors.text,
                  shadowOpacity: isDark ? 0.18 : 0.08,
                  shadowRadius: isDark ? 7 : 3,
                  elevation: 3,
                  paddingVertical: 16,
                  paddingHorizontal: 10,
                },
              ]}
            >
              <View style={styles.tableHeader}>
                <MaterialCommunityIcons name="scale" size={20} color={colors.primary} />
                <Text style={[
                  styles.tableTitle,
                  { color: colors.primary }
                ]}>{language === 'vi' ? 'Kết quả so sánh' : 'Comparison result'}</Text>
              </View>
              <View style={[
                styles.tableRow,
                {
                  borderBottomColor: isDark ? '#374151' : colors.chipBg,
                  borderBottomWidth: 1,
                  paddingVertical: 10,
                  alignItems: 'center',
                }
              ]}>
                <Text style={[
                  styles.tableLabel,
                  { color: isDark ? '#fff' : colors.subtitle, textAlign: 'center' }
                ]}>{language === 'vi' ? 'Quốc gia' : 'Country'}</Text>
                {countries.map(c => (
                  <Text style={[
                    styles.tableValue,
                    { color: isDark ? '#fff' : colors.text, textAlign: 'center' }
                  ]} key={c.cca3}>{c.name?.common || ''}</Text>
                ))}
              </View>
              <View style={[
                styles.tableRow,
                {
                  borderBottomColor: isDark ? '#374151' : colors.chipBg,
                  borderBottomWidth: 1,
                  paddingVertical: 10,
                  alignItems: 'center',
                }
              ]}>
                <Text style={[
                  styles.tableLabel,
                  { color: isDark ? '#fff' : colors.subtitle, textAlign: 'center' }
                ]}>{language === 'vi' ? 'Dân số' : 'Population'}</Text>
                {countries.map(c => (
                  <Text style={[
                    styles.tableValue,
                    { color: isDark ? '#fff' : colors.text, textAlign: 'center' }
                  ]} key={c.cca3}>{c.population?.toLocaleString() || '—'}</Text>
                ))}
              </View>
              <View style={[
                styles.tableRow,
                {
                  borderBottomColor: isDark ? '#374151' : colors.chipBg,
                  borderBottomWidth: 1,
                  paddingVertical: 10,
                  alignItems: 'center',
                }
              ]}>
                <Text style={[
                  styles.tableLabel,
                  { color: isDark ? '#fff' : colors.subtitle, textAlign: 'center' }
                ]}>{language === 'vi' ? 'Diện tích' : 'Area'}</Text>
                {countries.map(c => (
                  <Text style={[
                    styles.tableValue,
                    { color: isDark ? '#fff' : colors.text, textAlign: 'center' }
                  ]} key={c.cca3}>{c.area ? `${c.area.toLocaleString()} km²` : '—'}</Text>
                ))}
              </View>
              <View style={[
                styles.tableRow,
                {
                  borderBottomColor: isDark ? '#374151' : colors.chipBg,
                  borderBottomWidth: 0,
                  paddingVertical: 10,
                  alignItems: 'center',
                }
              ]}>
                <Text style={[
                  styles.tableLabel,
                  { color: isDark ? '#fff' : colors.subtitle, textAlign: 'center' }
                ]}>{language === 'vi' ? 'Múi giờ' : 'Timezone'}</Text>
                {countries.map(c => (
                  <Text style={[
                    styles.tableValue,
                    { color: isDark ? '#fff' : colors.text, textAlign: 'center' }
                  ]} key={c.cca3}>{c.timezones?.join(' • ') || '—'}</Text>
                ))}
              </View>
            </View>
          ) : (
            <Text style={{ textAlign: 'center', color: colors.subtitle, marginTop: 24, fontSize: 15 }}>
              {language === 'vi' ? 'Hãy chọn 2–3 quốc gia và nhấn So sánh để xem kết quả.' : 'Select 2–3 countries and press Compare to see results.'}
            </Text>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

export default CompareScreen;

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 6,
    justifyContent: 'flex-start', // căn về trái
  },
  title: { fontSize: 24, fontWeight: '700', marginLeft: 6 },
  subtitle: { marginTop: 2, textAlign: 'center', paddingHorizontal: 16, fontSize: 16 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 3,
    flex: 1,
    // backgroundColor: colors.chipBg, // chuyển sang inline style ở component
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 6,
    paddingVertical: 3,
    // color: colors.text, // chuyển sang inline style ở component
  },
  selectedList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 16,
    marginTop: 6,
    marginBottom: 2,
    minHeight: 36,
    justifyContent: 'center',
  },
  selectedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
    marginBottom: 2,
    // backgroundColor: colors.chipBg, // chuyển sang inline style ở component
    // borderColor: colors.primary, // chuyển sang inline style ở component
  },
  selectedChipText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 5,
    marginRight: 2,
    // color: colors.text, // chuyển sang inline style ở component
  },
  removeBtn: {
    marginLeft: 3,
    padding: 2,
  },
  selectList: {
    flexDirection: 'row',
    marginTop: 12,
    paddingHorizontal: 10,
    minHeight: 40,
    // backgroundColor: colors.card, // chuyển sang inline style ở component
  },
  countryChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 10,
    marginBottom: 10,
    // backgroundColor: colors.chipBg, // chuyển sang inline style ở component
    // borderColor: colors.border, // chuyển sang inline style ở component
  },
  chipFlagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  flagCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    marginRight: 3,
    // backgroundColor: colors.card, // chuyển sang inline style ở component
    // borderColor: colors.border, // chuyển sang inline style ở component
  },
  flagImg: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  chipText: {
    fontSize: 16,
    fontWeight: '600',
    // color: colors.text, // chuyển sang inline style ở component
  },
  compareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 12,
    gap: 6,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 5,
    elevation: 2,
    // backgroundColor: colors.primary, // chuyển sang inline style ở component
    // shadowColor: colors.primary, // chuyển sang inline style ở component
  },
  compareBtnText: {
    fontSize: 18,
    fontWeight: '700',
    // color: colors.card, // chuyển sang inline style ở component
  },
  resultTable: {
    marginHorizontal: 8,
    borderRadius: 10,
    padding: 7,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
    // backgroundColor: colors.card, // chuyển sang inline style ở component
    // shadowColor: colors.text, // chuyển sang inline style ở component
  },
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 15,
    justifyContent: 'center',
  },
  tableTitle: {
    fontSize: 17,
    height: 24,
    fontWeight: '700',
    // color: colors.primary, // chuyển sang inline style ở component
  },
  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingVertical: 5,
    // borderBottomColor: colors.chipBg, // chuyển sang inline style ở component
  },
  tableLabel: {
    width: 70,
    fontSize: 15,
    fontWeight: '600',
    // color: colors.subtitle, // chuyển sang inline style ở component
  },
  tableValue: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    // color: colors.text, // chuyển sang inline style ở component
  },
  selectedListCompare: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
    minHeight: 36,
    flexWrap: 'wrap',
    // backgroundColor: colors.card, // chuyển sang inline style ở component
  },
  selectedChipCompare: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 6,
    marginBottom: 2,
    // backgroundColor: colors.chipBg, // chuyển sang inline style ở component
    // borderColor: colors.primary, // chuyển sang inline style ở component
  },
  selectedChipTextCompare: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 5,
    marginRight: 2,
    // color: colors.primary, // chuyển sang inline style ở component
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginLeft: 8,
    // backgroundColor: colors.chipBg, // chuyển sang inline style ở component
    // borderColor: colors.primary, // chuyển sang inline style ở component
  },
  resetBtnText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 4,
    // color: colors.primary, // chuyển sang inline style ở component
  },
});

