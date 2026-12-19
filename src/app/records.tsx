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
import { useRouter } from 'expo-router';
import { createTask, getAllTasks, setTaskCompleted } from '@/lib/database/tasks';
import type { Task, TaskCategory } from '@/types/task';

const CATEGORY_COLORS: Record<TaskCategory, { background: string; text: string }> = {
  housework: { background: '#FFE7A3', text: '#795600' },
  other: { background: '#DCEBFF', text: '#28558A' },
};

export default function RecordsScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('housework');
  const [dueDate, setDueDate] = useState('');
  const [memo, setMemo] = useState('');
  const [saving, setSaving] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      setTasks(await getAllTasks());
    } catch (error) {
      Alert.alert('読み込みエラー', 'タスクを読み込めませんでした。');
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleAddTask = async () => {
    if (!title.trim()) {
      Alert.alert('入力してください', 'タスク名を入力してください。');
      return;
    }
    const normalizedDate = dueDate.trim();
    if (normalizedDate && !/^\\d{4}-\\d{2}-\\d{2}$/.test(normalizedDate)) {
      Alert.alert('日付を確認してください', '期限は YYYY-MM-DD の形で入力してください。');
      return;
    }

    setSaving(true);
    try {
      await createTask({
        title,
        category,
        dueDate: normalizedDate || null,
        memo,
      });
      setTitle('');
      setDueDate('');
      setMemo('');
      await loadTasks();
      Alert.alert('保存しました', 'タスクを追加しました。');
    } catch (error) {
      Alert.alert('保存エラー', 'タスクを保存できませんでした。');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleTask = async (task: Task) => {
    try {
      await setTaskCompleted(task.id, !task.isCompleted);
      await loadTasks();
    } catch (error) {
      Alert.alert('更新エラー', 'タスクの状態を変更できませんでした。');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.eyebrow}>HIBINO COMPANY</Text>
        <Text style={styles.heading}>記録</Text>
        <Text style={styles.description}>タスクを追加して、日々の取り組みを管理します。</Text>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>新しいタスク</Text>
          <Text style={styles.label}>タスク名</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="例：部屋を掃除する"
            placeholderTextColor="#A49B89"
            style={styles.input}
            maxLength={100}
          />

          <Text style={styles.label}>カテゴリ</Text>
          <View style={styles.categoryRow}>
            <Pressable
              onPress={() => setCategory('housework')}
              style={[styles.categoryButton, { backgroundColor: CATEGORY_COLORS.housework.background }, category === 'housework' && styles.selectedCategory]}
            >
              <Text style={[styles.categoryText, { color: CATEGORY_COLORS.housework.text }]}>家事</Text>
            </Pressable>
            <Pressable
              onPress={() => setCategory('other')}
              style={[styles.categoryButton, { backgroundColor: CATEGORY_COLORS.other.background }, category === 'other' && styles.selectedCategory]}
            >
              <Text style={[styles.categoryText, { color: CATEGORY_COLORS.other.text }]}>その他</Text>
            </Pressable>
          </View>

          <Text style={styles.label}>期限（なくてもOK）</Text>
          <TextInput
            value={dueDate}
            onChangeText={setDueDate}
            placeholder="YYYY-MM-DD　例：2026-12-25"
            placeholderTextColor="#A49B89"
            style={styles.input}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
          />

          <Text style={styles.label}>メモ（任意）</Text>
          <TextInput
            value={memo}
            onChangeText={setMemo}
            placeholder="補足があれば入力"
            placeholderTextColor="#A49B89"
            style={[styles.input, styles.memoInput]}
            multiline
          />

          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={handleAddTask}
            style={[styles.addButton, saving && styles.disabledButton]}
          >
            <Text style={styles.addButtonText}>{saving ? '保存中...' : 'タスクを追加する'}</Text>
          </Pressable>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>タスク一覧</Text>
          <Text style={styles.count}>{tasks.filter((task) => !task.isCompleted).length} 件</Text>
        </View>
        {tasks.length === 0 ? (
          <Text style={styles.emptyText}>タスクはまだありません。</Text>
        ) : (
          tasks.map((task) => {
            const colors = CATEGORY_COLORS[task.category];
            return (
              <View key={task.id} style={[styles.taskCard, task.isCompleted && styles.completedCard]}>
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: task.isCompleted }}
                  onPress={() => handleToggleTask(task)}
                  style={[styles.check, task.isCompleted && styles.checked]}
                >
                  <Text style={styles.checkText}>{task.isCompleted ? '✓' : ''}</Text>
                </Pressable>
                <View style={styles.taskContent}>
                  <Text style={[styles.taskTitle, task.isCompleted && styles.completedTitle]}>{task.title}</Text>
                  <View style={styles.taskMeta}>
                    <Text style={[styles.categoryPill, { backgroundColor: colors.background, color: colors.text }]}>
                      {task.category === 'housework' ? '家事' : 'その他'}
                    </Text>
                    <Text style={styles.dueText}>{task.dueDate ?? 'いつでも'}</Text>
                  </View>
                  {!!task.memo && <Text style={styles.memoText}>{task.memo}</Text>}
                </View>
              </View>
            );
          })
        )}

        <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={styles.homeButton}>
          <Text style={styles.homeButtonText}>ホームに戻る</Text>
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
  label: { color: '#625B4E', fontSize: 13, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  input: { backgroundColor: '#FFFCF5', borderColor: '#E9DFC9', borderWidth: 1, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 12, color: '#29251D', fontSize: 15 },
  memoInput: { minHeight: 76, textAlignVertical: 'top' },
  categoryRow: { flexDirection: 'row', gap: 10 },
  categoryButton: { borderRadius: 10, paddingVertical: 10, paddingHorizontal: 22, borderWidth: 2, borderColor: 'transparent' },
  selectedCategory: { borderColor: '#51452C' },
  categoryText: { fontSize: 14, fontWeight: '800' },
  addButton: { backgroundColor: '#FFDA55', borderRadius: 12, alignItems: 'center', paddingVertical: 14, marginTop: 20 },
  disabledButton: { opacity: 0.6 },
  addButtonText: { color: '#29251D', fontSize: 15, fontWeight: '800' },
  listHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 28, marginBottom: 12 },
  count: { color: '#81765F', fontSize: 13 },
  emptyText: { color: '#8A8171', textAlign: 'center', paddingVertical: 24 },
  taskCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#F0E7D2' },
  completedCard: { opacity: 0.65 },
  check: { width: 24, height: 24, borderRadius: 7, borderWidth: 1.5, borderColor: '#B6A98D', alignItems: 'center', justifyContent: 'center', marginRight: 12, marginTop: 2 },
  checked: { backgroundColor: '#6C9B72', borderColor: '#6C9B72' },
  checkText: { color: '#FFFFFF', fontWeight: '800' },
  taskContent: { flex: 1 },
  taskTitle: { color: '#29251D', fontSize: 15, fontWeight: '700' },
  completedTitle: { textDecorationLine: 'line-through', color: '#8A8171' },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 8 },
  categoryPill: { overflow: 'hidden', borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4, fontSize: 11, fontWeight: '700' },
  dueText: { color: '#81796B', fontSize: 12 },
  memoText: { color: '#777064', fontSize: 12, marginTop: 7, lineHeight: 18 },
  homeButton: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 12, marginTop: 28 },
  homeButtonText: { color: '#75633B', fontSize: 14, fontWeight: '700' },
});
