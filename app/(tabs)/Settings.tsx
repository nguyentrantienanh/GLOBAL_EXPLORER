import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Pressable,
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
  const [isLanguageModalVisible, setLanguageModalVisible] = useState(false);
  const [rating, setRating] = useState(0);

const handleLink = async (url: string) => {
  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      console.log("Không thể mở link:", url);
      alert("Thiết bị của bạn không hỗ trợ mở đường dẫn này.");
    }
  } catch (error) {
    console.error("Lỗi mở link:", error);
    alert("Không thể mở ứng dụng Email.");
  }
};


  const handleSubmitRating = () => {
    if (rating === 0) return;
    setRatingModalVisible(false);
    const title = rating >= 4 ? 'Cảm ơn bạn!' : 'Cảm ơn bạn đã góp ý';
    const message =
      rating >= 4
        ? 'Sự ủng hộ của bạn là động lực lớn để chúng tôi phát triển ứng dụng tốt hơn.'
        : 'Chúng tôi sẽ ghi nhận và cố gắng cải thiện ứng dụng trong các phiên bản tới.';
    Alert.alert(title, message);
    setRating(0);
  };

  const handleLanguageChange = (lang: 'vi' | 'en') => {
    setLanguage(lang);
    setLanguageModalVisible(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <Feather name="settings" size={28} color={colors.primary} style={styles.headerIcon} />
        <Text style={[styles.title, { color: colors.text }]}>{language === 'vi' ? 'Cài đặt' : 'Settings'}</Text>
      </View>

      {/* Content */}
      <View style={styles.contentWrapper}>
        {/* Settings Card */}
        <Text style={[styles.cardTitle, { color: colors.subtitle }]}> {language === 'vi' ? 'Cài đặt chung' : 'General Settings'}</Text>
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
              thumbColor={'#fff'}
              trackColor={{ false: colors.border, true: colors.primary }}
              ios_backgroundColor={colors.border}
            />
          </View>

          <View style={[styles.separator, { backgroundColor: colors.border }]} />

          {/* Language */}
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <MaterialIcons name="language" size={22} color={colors.primary} />
              <Text style={[styles.rowLabel, { color: colors.text }]}>{text.language}</Text>
            </View>
            <TouchableOpacity
              style={[styles.languageButton, { backgroundColor: colors.chipBg }]}
              onPress={() => setLanguageModalVisible(true)}
            >
              <Text style={{ color: colors.text }}>{language === 'vi' ? 'Tiếng Việt' : 'English'}</Text>
              <Feather name="chevron-down" size={18} color={colors.text} style={{ marginLeft: 6 }} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Support Card... */}
        <Text style={[styles.cardTitle, { color: colors.subtitle }]}> {language === 'vi' ? 'Hỗ trợ & Phản hồi' : 'Support & Feedback'}</Text>
        <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow ?? '#000' }]}>
          <TouchableOpacity onPress={() => handleLink('mailto:nttanh0412@gmail.com')}>
  <View style={styles.row}>
    <View style={styles.rowLeft}>
      <Feather name="mail" size={20} color={colors.primary} />
      <Text style={[styles.rowLabel, { color: colors.text }]}>
        {language === 'vi' ? 'Gửi email phản hồi' : 'Send Feedback'}
      </Text>
    </View>
    <Feather name="chevron-right" size={22} color={colors.subtitle} />
  </View>
</TouchableOpacity>

          <View style={[styles.separator, { backgroundColor: colors.border }]} />
          <TouchableOpacity onPress={() => setRatingModalVisible(true)}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Feather name="star" size={20} color={colors.primary} />
                <Text style={[styles.rowLabel, { color: colors.text }]}> {language === 'vi' ? 'Đánh giá ứng dụng' : 'Rate the App'}</Text>
              </View>
              <Feather name="chevron-right" size={22} color={colors.subtitle} />
            </View>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.infoContainer}>
          <Text style={[styles.appAuthor, { color: colors.subtitle }]}> {language === 'vi' ? 'Phát triển bởi Nguyễn Trần Tiến Anh' : 'Developed by  Nguyen Tran Tien Anh'} </Text>
          <Text style={[styles.appVersion, { color: colors.subtitle }]}> {language === 'vi' ? 'Phiên bản ứng dụng 1.0.3' : 'App Version 1.0.3'} </Text>
        </View>
      </View>

      {/* Rating Modal */}
      <Modal visible={isRatingModalVisible} transparent animationType="fade">
        <Pressable style={styles.modalContainer} onPress={() => setRatingModalVisible(false)}>
          <Pressable style={[styles.modalView, { backgroundColor: colors.card }]} onPress={(e) => e.stopPropagation()}>
            {/* Close Icon */}
            <TouchableOpacity
              style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}
              onPress={() => setRatingModalVisible(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Feather name="x" size={28} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text, marginTop: 16 }]}> 
              {language === 'vi' ? 'Đánh giá ứng dụng' : 'Rate the App'}
            </Text>
            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => setRating(star)}>
                  <Feather
                    name={star <= rating ? 'star' : 'star'}
                    size={32}
                    color={star <= rating ? '#FFD700' : colors.border}
                    style={{ opacity: star <= rating ? 1 : 0.4 }}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: colors.primary }]}
              onPress={handleSubmitRating}
              disabled={rating === 0}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>
                {language === 'vi' ? 'Gửi đánh giá' : 'Submit'}
              </Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Language Selection Modal */}
      <Modal
        visible={isLanguageModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLanguageModalVisible(false)}
      >
        <Pressable style={styles.modalContainer} onPress={() => setLanguageModalVisible(false)}>
          <Pressable style={[styles.languageModalView, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}> {language === 'vi' ? 'Chọn ngôn ngữ' : 'Select Language'} </Text>
            <TouchableOpacity style={styles.languageOption} onPress={() => handleLanguageChange('vi')}>
              <Text style={[styles.languageOptionText, { color: colors.text }]}> {language === 'vi' ? 'Tiếng Việt' : 'Vietnamese'}</Text>
              {language === 'vi' && <Feather name="check" size={22} color={colors.primary} />}
            </TouchableOpacity>
            <View style={[styles.separator, { backgroundColor: colors.border, marginVertical: 4 }]} />
            <TouchableOpacity style={styles.languageOption} onPress={() => handleLanguageChange('en')}>
              <Text style={[styles.languageOptionText, { color: colors.text }]}> {language === 'vi' ? 'Tiếng Anh' : 'English'}</Text>
              {language === 'en' && <Feather name="check" size={22} color={colors.primary} />}
            </TouchableOpacity>
          </Pressable>
        </Pressable>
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
  languageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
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
  closeButton: { padding: 8 },

  // Language Modal Styles
  languageModalView: {
    width: '80%',
    maxWidth: 320,
    borderRadius: 16,
    padding: 16,
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  languageOptionText: {
    fontSize: 16,
  },
});
