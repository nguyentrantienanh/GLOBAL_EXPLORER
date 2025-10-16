import { Picker } from '@react-native-picker/picker';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useAppContext } from '../../components/AppContext';
import { localeText } from '../../constants/locale';
import { themeColors } from '../../constants/theme';

export default function SettingsPage() {
  const { theme, setTheme, language, setLanguage } = useAppContext();
  const colors = themeColors[theme];
  const text = localeText[language];

  const [isRatingModalVisible, setRatingModalVisible] = useState(false);
  const [rating, setRating] = useState(0);

  const handleLink = (url: string) => {
    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      }
    });
  };

  const handleSubmitRating = () => {
    if (rating === 0) return; // Prevent submission if no rating is given

    setRatingModalVisible(false);

    const title = rating >= 4 ? 'Cảm ơn bạn!' : 'Cảm ơn bạn đã góp ý';
    const message = rating >= 4
        ? 'Sự ủng hộ của bạn là động lực lớn để chúng tôi phát triển ứng dụng tốt hơn.'
        : 'Chúng tôi sẽ ghi nhận và cố gắng cải thiện ứng dụng trong các phiên bản tới.';

    Alert.alert(title, message);
    setRating(0); // Reset rating for the next time
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header: Top-left aligned */}
      <View style={styles.headerContainer}>
        <Feather name="settings" size={28} color={colors.primary} style={styles.headerIcon} />
        <Text style={[styles.title, { color: colors.text }]}>Cài đặt</Text>
      </View>

      {/* Content */}
      <View style={styles.contentWrapper}>
        {/* Settings Card */}
        <Text style={[styles.cardTitle, { color: colors.subtitle }]}>Cài đặt chung</Text>
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow ?? '#000' }]}>
          {/* Dark mode */}
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Feather name="moon" size={20} color={colors.primary} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>{text.darkMode}</Text>
            </View>
            <Switch
              value={theme === 'dark'}
              onValueChange={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              thumbColor={theme === 'dark' ? colors.text : '#fff'}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          <View style={[styles.separator, { backgroundColor: colors.border }]} />

          {/* Language */}
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="language" size={22} color={colors.primary} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>{text.language}</Text>
            </View>
            <View style={{ minWidth: 140, width: 180 }}>
              <Picker
                selectedValue={language}
                onValueChange={(itemValue: 'vi' | 'en') => setLanguage(itemValue)}
                style={{ color: colors.text, backgroundColor: 'transparent' }}
                dropdownIconColor={colors.text}
              >
                <Picker.Item label="Tiếng Việt" value="vi" color={colors.text} />
                <Picker.Item label="English" value="en" color={colors.text} />
              </Picker>
            </View>
          </View>
        </View>

        {/* Support Card */}
        <Text style={[styles.cardTitle, { color: colors.subtitle }]}>Hỗ trợ</Text>
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow ?? '#000' }]}>
          {/* Send Feedback */}
          <TouchableOpacity onPress={() => handleLink('mailto:nttanh0412@gmail.com')}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Feather name="mail" size={20} color={colors.primary} />
                <Text style={[styles.rowLabel, { color: colors.text }]}>Gửi phản hồi</Text>
              </View>
              <Feather name="chevron-right" size={22} color={colors.subtitle} />
            </View>
          </TouchableOpacity>

          <View style={[styles.separator, { backgroundColor: colors.border }]} />

          {/* Rate App */}
          <TouchableOpacity onPress={() => setRatingModalVisible(true)}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Feather name="star" size={20} color={colors.primary} />
                <Text style={[styles.rowLabel, { color: colors.text }]}>Đánh giá ứng dụng</Text>
              </View>
              <Feather name="chevron-right" size={22} color={colors.subtitle} />
            </View>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.infoContainer}>
          <Text style={[styles.appAuthor, { color: colors.subtitle }]}>Phát triển bởi Nguyễn Trần Tiến Anh</Text>
          <Text style={[styles.appVersion, { color: colors.subtitle }]}>Phiên bản 1.0.0</Text>
        </View>
      </View>

      {/* Rating Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isRatingModalVisible}
        onRequestClose={() => setRatingModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={[styles.modalView, { backgroundColor: colors.card, shadowColor: colors.shadow ?? '#000' }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Bạn thấy ứng dụng này thế nào?</Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map(star => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                  <MaterialIcons
                    name={star <= rating ? 'star' : 'star-border'}
                    size={40}
                    color="#FFC107" // Gold color for stars
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: rating > 0 ? colors.primary : colors.border }]}
              onPress={handleSubmitRating}
              disabled={rating === 0}
            >
              <Text style={[styles.submitButtonText, { color: rating > 0 ? '#fff' : colors.subtitle }]}>Gửi đánh giá</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeButton} onPress={() => setRatingModalVisible(false)}>
                <Text style={{color: colors.subtitle}}>Để sau</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 16,
  },
  headerIcon: { marginRight: 16 },
  title: { fontSize: 24, fontWeight: 'bold' },
  contentWrapper: { alignItems: 'center', paddingHorizontal: 16 },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    alignSelf: 'flex-start',
    marginLeft: 12,
    marginBottom: 8,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  card: {
    width: '100%',
    maxWidth: 500,
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 18,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  rowLabel: { fontSize: 16, fontWeight: '600' },
  separator: { height: 1, width: '100%', opacity: 0.3 },
  infoContainer: { alignItems: 'center', marginTop: 32, marginBottom: 16 },
  appAuthor: { fontSize: 14, marginBottom: 4 },
  appVersion: { fontSize: 13 },

  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  modalView: {
    width: '85%',
    maxWidth: 340,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  starsContainer: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 24 },
  submitButton: {
    width: '100%',
    padding: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 8,
  },
  submitButtonText: { fontSize: 16, fontWeight: 'bold' },
  closeButton: {padding: 8}
})