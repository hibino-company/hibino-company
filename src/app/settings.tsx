import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { clearAllData } from '@/lib/database';

export default function SettingsScreen() {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const confirmDeleteAllData = () => {
    Alert.alert(
      'すべてのデータを削除',
      '端末内に保存された予定・タスク・体調・気分の記録をすべて削除します。この操作は取り消せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: 'すべて削除',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await clearAllData();
              Alert.alert('削除しました', '端末内のデータをすべて削除しました。', [
                { text: 'OK', onPress: () => router.replace('/') },
              ]);
            } catch (error) {
              Alert.alert('削除エラー', 'データを削除できませんでした。もう一度お試しください。');
            } finally {
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>HIBINO COMPANY</Text>
        <Text style={styles.title}>設定</Text>
        <Text style={styles.description}>
          データはこの端末内のSQLiteに保存されます。体調・気分の記録を外部AIへ送信する処理はありません。
        </Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>データ管理</Text>
          <Text style={styles.sectionDescription}>
            予定・タスク・体調・気分の記録をすべて削除します。
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="端末内の全データを削除"
            disabled={deleting}
            onPress={confirmDeleteAllData}
            style={[styles.deleteButton, deleting && styles.disabledButton]}
          >
            {deleting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.deleteButtonText}>全データを削除する</Text>
            )}
          </Pressable>
        </View>

        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>戻る</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9E9' },
  container: { flex: 1, paddingHorizontal: 22, paddingTop: 28 },
  eyebrow: { color: '#8A7440', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  title: { color: '#222222', fontSize: 30, fontWeight: '900', marginTop: 8 },
  description: { color: '#6F695D', fontSize: 14, lineHeight: 22, marginTop: 12 },
  section: {
    backgroundColor: '#FFFEF8',
    borderColor: '#E8DFCE',
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    marginTop: 28,
  },
  sectionTitle: { color: '#222222', fontSize: 17, fontWeight: '800' },
  sectionDescription: { color: '#6F695D', fontSize: 13, lineHeight: 20, marginTop: 8 },
  deleteButton: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#B94B43',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  deleteButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  disabledButton: { opacity: 0.6 },
  backButton: { alignSelf: 'center', padding: 16, marginTop: 20 },
  backButtonText: { color: '#75633B', fontSize: 14, fontWeight: '700' },
});
