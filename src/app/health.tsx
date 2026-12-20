import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  createHealthRecord,
  getHealthRecordsByDate,
} from '@/lib/database/healthRecords';
import type { HealthLevel, HealthRecord } from '@/types/health-record';

// 5段階の評価に使う顔文字です。左から低い評価、右に行くほど高い評価です。
const LEVELS: { value: HealthLevel; face: string }[] = [
  { value: 1, face: '😣' },
  { value: 2, face: '😟' },
  { value: 3, face: '😐' },
  { value: 4, face: '🙂' },
  { value: 5, face: '😄' },
];

// 今日の日付をSQLiteで使う YYYY-MM-DD 形式にします。
function getTodayString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 保存日時を画面で読みやすい時刻に変換します。
function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function HealthScreen() {
  const router = useRouter();
  const today = getTodayString();
  const [physicalCondition, setPhysicalCondition] = useState<HealthLevel | null>(null);
  const [mood, setMood] = useState<HealthLevel | null>(null);
  const [memo, setMemo] = useState('');
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [saving, setSaving] = useState(false);

  // 今日の健康記録をSQLiteから読み込みます。
  const loadRecords = useCallback(async () => {
    try {
      setRecords(await getHealthRecordsByDate(today));
    } catch (error) {
      Alert.alert('読み込みエラー', '健康記録を読み込めませんでした。');
    }
  }, [today]);

  // 画面を開くたびに、今日の記録を最新の状態にします。
  useFocusEffect(
    useCallback(() => {
      loadRecords();
    }, [loadRecords]),
  );

  // 入力した体調・気分・メモを1件の記録として保存します。
  const handleSave = async () => {
    if (physicalCondition === null && mood === null && !memo.trim()) {
      Alert.alert('入力してください', '体調・気分・メモのどれかを入力してください。');
      return;
    }

    setSaving(true);
    try {
      await createHealthRecord({
        date: today,
        physicalCondition,
        mood,
        memo,
      });

      // 保存後は入力欄を空にして、保存済みの一覧を更新します。
      setPhysicalCondition(null);
      setMood(null);
      setMemo('');
      await loadRecords();
      Alert.alert('保存しました', '今日の記録を追加しました。');
    } catch (error) {
      Alert.alert('保存エラー', '健康記録を保存できませんでした。');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>HIBINO COMPANY</Text>
        <Text style={styles.heading}>からだの記録</Text>
        <Text style={styles.description}>今日の体調や気分を、無理のない範囲で残しましょう。</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>体調</Text>
          <Text style={styles.hint}>今の体の調子はどう？</Text>
          <View style={styles.levelRow}>
            {LEVELS.map((level) => (
              <Pressable
                key={level.value}
                accessibilityRole="button"
                accessibilityLabel={`体調 ${level.value}`}
                accessibilityState={{ selected: physicalCondition === level.value }}
                onPress={() => setPhysicalCondition(level.value)}
                style={[styles.levelButton, physicalCondition === level.value && styles.selectedLevel]}
              >
                <Text style={styles.face}>{level.face}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.separator} />

          <Text style={styles.sectionTitle}>気分</Text>
          <Text style={styles.hint}>今の気持ちに近いものは？</Text>
          <View style={styles.levelRow}>
            {LEVELS.map((level) => (
              <Pressable
                key={level.value}
                accessibilityRole="button"
                accessibilityLabel={`気分 ${level.value}`}
                accessibilityState={{ selected: mood === level.value }}
                onPress={() => setMood(level.value)}
                style={[styles.levelButton, mood === level.value && styles.selectedLevel]}
              >
                <Text style={styles.face}>{level.face}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.separator} />

          <Text style={styles.sectionTitle}>メモ</Text>
          <Text style={styles.hint}>気になることや、今日の様子を書いておけます。</Text>
          <TextInput
            value={memo}
            onChangeText={setMemo}
            placeholder="自由に入力してください"
            placeholderTextColor="#A49B89"
            style={styles.memoInput}
            multiline
            textAlignVertical="top"
          />

          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={handleSave}
            style={[styles.saveButton, saving && styles.disabledButton]}
          >
            <Text style={styles.saveButtonText}>{saving ? '保存中...' : '記録を保存する'}</Text>
          </Pressable>
        </View>

        <View style={styles.historyHeader}>
          <Text style={styles.sectionTitle}>今日の記録</Text>
          <Text style={styles.count}>{records.length} 件</Text>
        </View>
        {records.length === 0 ? (
          <Text style={styles.emptyText}>今日の記録はまだありません。</Text>
        ) : (
          records.map((record) => (
            <View key={record.id} style={styles.recordCard}>
              <Text style={styles.recordTime}>{formatTime(record.createdAt)}</Text>
              <View style={styles.recordFaces}>
                {record.physicalCondition !== null && (
                  <Text style={styles.recordFace}>体調 {LEVELS[record.physicalCondition - 1].face}</Text>
                )}
                {record.mood !== null && (
                  <Text style={styles.recordFace}>気分 {LEVELS[record.mood - 1].face}</Text>
                )}
              </View>
              {!!record.memo && <Text style={styles.recordMemo}>{record.memo}</Text>}
            </View>
          ))
        )}

        <Pressable accessibilityRole="button" onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>戻る</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9E9' },
  container: { paddingHorizontal: 22, paddingTop: 24, paddingBottom: 40 },
  eyebrow: { color: '#8A7440', fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 8 },
  heading: { color: '#222222', fontSize: 30, fontWeight: '800' },
  description: { color: '#6F695D', fontSize: 14, lineHeight: 22, marginTop: 8, marginBottom: 22 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 18, borderWidth: 1, borderColor: '#F0E7D2' },
  sectionTitle: { color: '#29251D', fontSize: 18, fontWeight: '800' },
  hint: { color: '#8A8171', fontSize: 12, marginTop: 6 },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginTop: 14 },
  levelButton: { flex: 1, minHeight: 54, borderRadius: 12, backgroundColor: '#FFFCF5', borderWidth: 1.5, borderColor: '#E9DFC9', alignItems: 'center', justifyContent: 'center' },
  selectedLevel: { backgroundColor: '#FFF0B8', borderColor: '#C69B24' },
  face: { fontSize: 27 },
  separator: { height: 1, backgroundColor: '#F0E7D2', marginVertical: 20 },
  memoInput: { minHeight: 92, marginTop: 12, backgroundColor: '#FFFCF5', borderColor: '#E9DFC9', borderWidth: 1, borderRadius: 11, padding: 12, color: '#29251D', fontSize: 14 },
  saveButton: { backgroundColor: '#FFDA55', borderRadius: 12, alignItems: 'center', paddingVertical: 14, marginTop: 20 },
  disabledButton: { opacity: 0.6 },
  saveButtonText: { color: '#29251D', fontSize: 15, fontWeight: '800' },
  historyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, marginBottom: 12 },
  count: { color: '#81765F', fontSize: 13 },
  emptyText: { color: '#8A8171', textAlign: 'center', paddingVertical: 20 },
  recordCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: '#F0E7D2', padding: 14, marginBottom: 10 },
  recordTime: { color: '#8A7440', fontSize: 12, fontWeight: '700' },
  recordFaces: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 8 },
  recordFace: { color: '#29251D', fontSize: 14, fontWeight: '700' },
  recordMemo: { color: '#6F695D', fontSize: 13, lineHeight: 20, marginTop: 8 },
  backButton: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 12, marginTop: 22 },
  backButtonText: { color: '#75633B', fontSize: 14, fontWeight: '700' },
});
