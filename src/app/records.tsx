import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { createTask, getAllTasks, setTaskCompleted, updateTask, deleteTask } from '@/lib/database/tasks';
import type { Task, TaskCategory } from '@/types/task';

const CATEGORY_COLORS: Record<TaskCategory, { background: string; text: string }> = {
  housework: { background: '#FFE7A3', text: '#795600' },
  other: { background: '#DCEBFF', text: '#28558A' },
};


const WHEEL_ITEM_HEIGHT = 42;

type WheelColumnProps = {
  values: number[];
  selectedValue: number;
  suffix: string;
  onSelect: (value: number) => void;
};

function WheelColumn({ values, selectedValue, suffix, onSelect }: WheelColumnProps) {
  const selectedIndex = Math.max(0, values.indexOf(selectedValue));
  return (
    <View style={styles.wheelColumn}>
      <ScrollView
        key={`${suffix}-${selectedValue}`}
        showsVerticalScrollIndicator={false}
        snapToInterval={WHEEL_ITEM_HEIGHT}
        decelerationRate="fast"
        contentContainerStyle={styles.wheelContent}
        contentOffset={{ x: 0, y: selectedIndex * WHEEL_ITEM_HEIGHT }}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.y / WHEEL_ITEM_HEIGHT);
          const value = values[Math.max(0, Math.min(values.length - 1, index))];
          if (value !== undefined) onSelect(value);
        }}
      >
        {values.map((value) => (
          <View key={value} style={styles.wheelItem}>
            <Text style={[styles.wheelText, value === selectedValue && styles.wheelSelectedText]}>
              {value}{suffix}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

export default function RecordsScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('housework');
  const [dueDate, setDueDate] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [pickerYear, setPickerYear] = useState(new Date().getFullYear());
  const [pickerMonth, setPickerMonth] = useState(new Date().getMonth() + 1);
  const [pickerDay, setPickerDay] = useState(new Date().getDate());
  const [memo, setMemo] = useState('');
  const [saving, setSaving] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<TaskCategory>('housework');
  const [editDueDate, setEditDueDate] = useState('');
  const [editMemo, setEditMemo] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      setTasks(await getAllTasks());
    } catch {
      Alert.alert('読み込みエラー', 'タスクを読み込めませんでした。');
    }
  }, []);

  useEffect(() => {
    let isActive = true;
    getAllTasks()
      .then((items) => {
        if (isActive) setTasks(items);
      })
      .catch(() => {
        Alert.alert('読み込みエラー', 'タスクを読み込めませんでした。');
      });
    return () => {
      isActive = false;
    };
  }, []);

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const openDatePicker = (dateValue = dueDate) => {
    const initial = dateValue
      ? new Date(`${dateValue}T00:00:00`)
      : new Date();
    setPickerYear(initial.getFullYear());
    setPickerMonth(initial.getMonth() + 1);
    setPickerDay(initial.getDate());
    setShowDatePicker(true);
  };

  const daysInPickerMonth = new Date(pickerYear, pickerMonth, 0).getDate();
  const safePickerDay = Math.min(pickerDay, daysInPickerMonth);
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 31 }, (_, index) => currentYear - 10 + index);
  const monthOptions = Array.from({ length: 12 }, (_, index) => index + 1);
  const dayOptions = Array.from({ length: daysInPickerMonth }, (_, index) => index + 1);

  const handleAddTask = async () => {
    if (!title.trim()) {
      Alert.alert('入力してください', 'タスク名を入力してください。');
      return;
    }
    const normalizedDate = dueDate.trim();
    if (normalizedDate && !/^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)) {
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

  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditDueDate(task.dueDate ?? '');
    setEditMemo(task.memo ?? '');
  };

  const handleSaveEdit = async () => {
    if (!editingTask) return;
    if (!editTitle.trim()) {
      Alert.alert('入力してください', 'タスク名を入力してください。');
      return;
    }
    setSavingEdit(true);
    try {
      await updateTask(editingTask.id, {
        title: editTitle,
        category: editCategory,
        dueDate: editDueDate || null,
        memo: editMemo,
      });
      setEditingTask(null);
      await loadTasks();
      Alert.alert('保存しました', 'タスクを更新しました。');
    } catch (error) {
      Alert.alert('更新エラー', 'タスクを更新できませんでした。');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteTask = () => {
    if (!editingTask) return;
    Alert.alert('タスクを削除', 'このタスクを削除してもよろしいですか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除する',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask(editingTask.id);
            setEditingTask(null);
            await loadTasks();
          } catch (error) {
            Alert.alert('削除エラー', 'タスクを削除できませんでした。');
          }
        },
      },
    ]);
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
      <Modal
        visible={editingTask !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setEditingTask(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={styles.editModal} keyboardShouldPersistTaps="handled">
            <Text style={styles.dateModalTitle}>タスクを編集</Text>
            <Text style={styles.label}>タスク名</Text>
            <TextInput value={editTitle} onChangeText={setEditTitle} style={styles.input} maxLength={100} />
            <Text style={styles.label}>カテゴリ</Text>
            <View style={styles.categoryRow}>
              <Pressable onPress={() => setEditCategory('housework')} style={[styles.categoryButton, { backgroundColor: CATEGORY_COLORS.housework.background }, editCategory === 'housework' && styles.selectedCategory]}>
                <Text style={[styles.categoryText, { color: CATEGORY_COLORS.housework.text }]}>家事</Text>
              </Pressable>
              <Pressable onPress={() => setEditCategory('other')} style={[styles.categoryButton, { backgroundColor: CATEGORY_COLORS.other.background }, editCategory === 'other' && styles.selectedCategory]}>
                <Text style={[styles.categoryText, { color: CATEGORY_COLORS.other.text }]}>その他</Text>
              </Pressable>
            </View>
            <Text style={styles.label}>期限</Text>
            <View style={styles.dateRow}>
              <Pressable onPress={() => openDatePicker(editDueDate)} style={styles.dateButton}>
                <Text style={styles.dateButtonText}>{editDueDate ? editDueDate.replace(/-/g, ' / ') : '期限なし'}</Text>
                <Text style={styles.calendarMark}>▦</Text>
              </Pressable>
              {!!editDueDate && <Pressable onPress={() => setEditDueDate('')} style={styles.clearDateButton}><Text style={styles.clearDateText}>クリア</Text></Pressable>}
            </View>
            <Text style={styles.label}>メモ</Text>
            <TextInput value={editMemo} onChangeText={setEditMemo} style={[styles.input, styles.memoInput]} multiline />
            <Pressable disabled={savingEdit} onPress={handleSaveEdit} style={[styles.addButton, savingEdit && styles.disabledButton]}>
              <Text style={styles.addButtonText}>{savingEdit ? '保存中...' : '変更を保存'}</Text>
            </Pressable>
            <Pressable onPress={handleDeleteTask} style={styles.deleteButton}>
              <Text style={styles.deleteButtonText}>このタスクを削除</Text>
            </Pressable>
            <Pressable onPress={() => setEditingTask(null)} style={styles.homeButton}>
              <Text style={styles.homeButtonText}>キャンセル</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={showDatePicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDatePicker(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.dateModal}>
            <Text style={styles.dateModalTitle}>期限を選択</Text>
            <Text style={styles.datePreview}>
              {pickerYear}年 {String(pickerMonth).padStart(2, '0')}月 {String(safePickerDay).padStart(2, '0')}日
            </Text>
            <View style={styles.wheelLabels}>
              <Text style={styles.wheelLabel}>年</Text>
              <Text style={styles.wheelLabel}>月</Text>
              <Text style={styles.wheelLabel}>日</Text>
            </View>
            <View style={styles.wheelsRow}>
              <WheelColumn values={yearOptions} selectedValue={pickerYear} suffix="" onSelect={setPickerYear} />
              <WheelColumn values={monthOptions} selectedValue={pickerMonth} suffix="" onSelect={(value) => { setPickerMonth(value); setPickerDay((day) => Math.min(day, new Date(pickerYear, value, 0).getDate())); }} />
              <WheelColumn values={dayOptions} selectedValue={safePickerDay} suffix="" onSelect={setPickerDay} />
            </View>
            <View style={styles.dateModalActions}>
              <Pressable onPress={() => setShowDatePicker(false)} style={styles.cancelDateButton}>
                <Text style={styles.cancelDateText}>キャンセル</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  const selectedDate = formatDate(new Date(pickerYear, pickerMonth - 1, safePickerDay));
                  if (editingTask) setEditDueDate(selectedDate);
                  else setDueDate(selectedDate);
                  setShowDatePicker(false);
                }}
                style={styles.confirmDateButton}
              >
                <Text style={styles.confirmDateText}>この日にする</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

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
          <View style={styles.dateRow}>
            <Pressable onPress={() => openDatePicker()} style={styles.dateButton}>
              <Text style={styles.dateButtonText}>
                {dueDate ? dueDate.replace(/-/g, ' / ') : '日付を選択する'}
              </Text>
              <Text style={styles.calendarMark}>▦</Text>
            </Pressable>
            {dueDate !== '' && (
              <Pressable onPress={() => setDueDate('')} style={styles.clearDateButton}>
                <Text style={styles.clearDateText}>クリア</Text>
              </Pressable>
            )}
          </View>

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
                <Pressable style={styles.taskContent} onPress={() => openEditTask(task)}>
                  <Text style={[styles.taskTitle, task.isCompleted && styles.completedTitle]}>{task.title}</Text>
                  <View style={styles.taskMeta}>
                    <Text style={[styles.categoryPill, { backgroundColor: colors.background, color: colors.text }]}>
                      {task.category === 'housework' ? '家事' : 'その他'}
                    </Text>
                    <Text style={styles.dueText}>{task.dueDate ?? 'いつでも'}</Text>
                  </View>
                  {!!task.memo && <Text style={styles.memoText}>{task.memo}</Text>}
                  <Text style={styles.editHint}>タップして編集</Text>
                </Pressable>
              </View>
            );
          })
        )}

        {/* 健康記録の入力画面へ移動するボタンです。 */}
        <Pressable accessibilityRole="button" onPress={() => router.push('/health')} style={styles.addButton}>
          <Text style={styles.addButtonText}>体調・気分を記録する</Text>
        </Pressable>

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
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFCF5', borderColor: '#E9DFC9', borderWidth: 1, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 14 },
  dateButtonText: { color: '#29251D', fontSize: 15 },
  calendarMark: { color: '#8A7440', fontSize: 19 },
  clearDateButton: { paddingHorizontal: 10, paddingVertical: 12 },
  clearDateText: { color: '#8A7440', fontSize: 13, fontWeight: '700' },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' },
  dateModal: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 18, paddingTop: 20, paddingBottom: 30 },
  editModal: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 18, paddingTop: 20, paddingBottom: 30 },
  deleteButton: { alignItems: 'center', paddingVertical: 13, marginTop: 10 },
  deleteButtonText: { color: '#C44B43', fontSize: 14, fontWeight: '800' },
  dateModalTitle: { color: '#29251D', fontSize: 17, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  datePreview: { color: '#29251D', fontSize: 18, fontWeight: '800', textAlign: 'center', marginVertical: 8 },
  wheelLabels: { flexDirection: 'row', justifyContent: 'space-around', paddingHorizontal: 12 },
  wheelLabel: { width: '33.33%', color: '#8A7440', fontSize: 12, fontWeight: '700', textAlign: 'center' },
  wheelsRow: { flexDirection: 'row', height: 168, overflow: 'hidden', position: 'relative' },
  wheelColumn: { width: '33.33%', height: 168, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#E9DFC9' },
  wheelContent: { paddingVertical: 63 },
  wheelItem: { height: WHEEL_ITEM_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  wheelText: { color: '#9A927F', fontSize: 17 },
  wheelSelectedText: { color: '#29251D', fontSize: 21, fontWeight: '800' },
  dateModalActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12, marginTop: 12 },
  cancelDateButton: { paddingHorizontal: 14, paddingVertical: 12 },
  cancelDateText: { color: '#75633B', fontSize: 14, fontWeight: '700' },
  confirmDateButton: { backgroundColor: '#FFDA55', borderRadius: 11, paddingHorizontal: 18, paddingVertical: 12 },
  confirmDateText: { color: '#29251D', fontSize: 14, fontWeight: '800' },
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
  editHint: { color: '#A49B89', fontSize: 10, marginTop: 7 },
  homeButton: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 12, marginTop: 28 },
  homeButtonText: { color: '#75633B', fontSize: 14, fontWeight: '700' },
});
