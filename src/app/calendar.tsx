import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { createSchedule, deleteSchedule, getSchedulesByDate, updateSchedule } from '@/lib/database/schedules';
import { createTask, getTasksByDate, updateTask } from '@/lib/database/tasks';
import type { Task, TaskCategory } from '@/types/task';
import type { Schedule } from '@/types/schedule';
import { useLocalDateKey } from '@/hooks/use-local-date';

const COLORS = {
  cream: '#FFF9E9',
  paper: '#FFFEF8',
  honey: '#FFDA55',
  ink: '#222222',
  muted: '#8A8172',
  line: '#E8DFCE',
};

const WEEKDAYS = ['月', '火', '水', '木', '金', '土', '日'];

function getLocalDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getMonthDays(date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPreviousMonth = new Date(year, month, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const dayNumber = index - startOffset + 1;
    if (dayNumber < 1) {
      return {
        date: new Date(year, month - 1, daysInPreviousMonth + dayNumber),
        inCurrentMonth: false,
      };
    }
    if (dayNumber > daysInMonth) {
      return {
        date: new Date(year, month + 1, dayNumber - daysInMonth),
        inCurrentMonth: false,
      };
    }
    return {
      date: new Date(year, month, dayNumber),
      inCurrentMonth: true,
    };
  });
}

function TimeWheel({ value, onChange, label }: { value: string; onChange: (value: string) => void; label: string }) {
  const hourScroll = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const minuteScroll = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const [hourText, minuteText] = (value || '09:00').split(':');
  const selectedHour = Math.min(23, Math.max(0, Number(hourText) || 0));
  const selectedMinute = Math.round((Number(minuteText) || 0) / 5) * 5 % 60;
  const hours = Array.from({ length: 24 }, (_, index) => index);
  const minutes = Array.from({ length: 12 }, (_, index) => index * 5);

  useEffect(() => {
    hourScroll.current?.scrollTo({ y: selectedHour * 40, animated: false });
    minuteScroll.current?.scrollTo({ y: (selectedMinute / 5) * 40, animated: false });
  }, [selectedHour, selectedMinute]);

  const updateHour = (offset: number) => {
    const hour = hours[Math.min(23, Math.max(0, Math.round(offset / 40)))];
    onChange(`${String(hour).padStart(2, '0')}:${String(selectedMinute).padStart(2, '0')}`);
  };
  const updateMinute = (offset: number) => {
    const minute = minutes[Math.min(11, Math.max(0, Math.round(offset / 40)))];
    onChange(`${String(selectedHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`);
  };

  return (
    <View style={styles.timePicker}>
      <Text style={styles.timePickerLabel}>{label}</Text>
      <View style={styles.timeWheelGroup}>
        <View style={styles.timeWheelColumn}>
          <Text style={styles.timeWheelUnit}>時</Text>
          <ScrollView
            ref={hourScroll}
            style={styles.timeWheel}
            contentContainerStyle={styles.timeWheelContent}
            showsVerticalScrollIndicator={false}
            snapToInterval={40}
            decelerationRate="fast"
            onMomentumScrollEnd={(event) => updateHour(event.nativeEvent.contentOffset.y)}
          >
            {hours.map((hour) => (
              <View key={hour} style={styles.timeWheelItem}>
                <Text style={[styles.timeWheelText, hour === selectedHour && styles.timeWheelSelected]}>
                  {String(hour).padStart(2, '0')}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
        <Text style={styles.timeSeparator}>:</Text>
        <View style={styles.timeWheelColumn}>
          <Text style={styles.timeWheelUnit}>分</Text>
          <ScrollView
            ref={minuteScroll}
            style={styles.timeWheel}
            contentContainerStyle={styles.timeWheelContent}
            showsVerticalScrollIndicator={false}
            snapToInterval={40}
            decelerationRate="fast"
            onMomentumScrollEnd={(event) => updateMinute(event.nativeEvent.contentOffset.y)}
          >
            {minutes.map((minute) => (
              <View key={minute} style={styles.timeWheelItem}>
                <Text style={[styles.timeWheelText, minute === selectedMinute && styles.timeWheelSelected]}>
                  {String(minute).padStart(2, '0')}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}

function sameDate(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

export default function CalendarScreen() {
  const router = useRouter();
  const { openSchedule } = useLocalSearchParams<{ openSchedule?: string }>();
  const todayKey = useLocalDateKey();
  const today = useMemo(() => new Date(`${todayKey}T00:00:00`), [todayKey]);
  const previousTodayKey = useRef(todayKey);
  const [displayMonth, setDisplayMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(today);

  // 日付が変わったとき、選択日が旧「今日」のままなら新しい今日へ進める。
  useEffect(() => {
    const previousKey = previousTodayKey.current;
    if (previousKey === todayKey) return;
    previousTodayKey.current = todayKey;

    setSelectedDate((current) => (
      getLocalDateString(current) === previousKey ? new Date(`${todayKey}T00:00:00`) : current
    ));
    const [previousYear, previousMonth] = previousKey.split('-').map(Number);
    setDisplayMonth((current) => (
      current.getFullYear() === previousYear && current.getMonth() + 1 === previousMonth
        ? new Date(today.getFullYear(), today.getMonth(), 1)
        : current
    ));
  }, [today, todayKey]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isTaskFormVisible, setIsTaskFormVisible] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('housework');
  const [taskMemo, setTaskMemo] = useState('');
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTaskTitle, setEditTaskTitle] = useState('');
  const [editTaskCategory, setEditTaskCategory] = useState<TaskCategory>('housework');
  const [editTaskMemo, setEditTaskMemo] = useState('');
  const [isSavingTaskEdit, setIsSavingTaskEdit] = useState(false);
  const [isLoadingSchedules, setIsLoadingSchedules] = useState(true);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [location, setLocation] = useState('');
  const [memo, setMemo] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const calendarDays = useMemo(() => getMonthDays(displayMonth), [displayMonth]);
  const selectedDateKey = getLocalDateString(selectedDate);

  const isScheduleFormVisible = isFormVisible || openSchedule === '1';

  useEffect(() => {
    let isActive = true;

    async function loadSchedules() {
      setIsLoadingSchedules(true);
      try {
        const [scheduleItems, taskItems] = await Promise.all([
          getSchedulesByDate(selectedDateKey),
          getTasksByDate(selectedDateKey),
        ]);
        if (isActive) {
          setSchedules(scheduleItems);
          setTasks(taskItems);
        }
      } catch (error) {
        console.error('予定の読み込みに失敗しました。', error);
        if (isActive) {
          Alert.alert('読み込みエラー', '予定とタスクを読み込めませんでした。アプリを再起動して、もう一度お試しください。');
        }
      } finally {
        if (isActive) setIsLoadingSchedules(false);
      }
    }

    loadSchedules();
    return () => {
      isActive = false;
    };
  }, [selectedDateKey]);

  const moveMonth = (amount: number) => {
    setDisplayMonth(current => new Date(
      current.getFullYear(),
      current.getMonth() + amount,
      1,
    ));
  };

  const resetForm = () => {
    setEditingSchedule(null);
    setTitle('');
    setStartTime('09:00');
    setEndTime('10:00');
    setLocation('');
    setMemo('');
  };

  const closeScheduleForm = () => {
    setIsFormVisible(false);
    if (openSchedule === '1') router.setParams({ openSchedule: undefined });
  };

  const openEditForm = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    setTitle(schedule.title);
    setStartTime(schedule.startTime ?? '09:00');
    setEndTime(schedule.endTime ?? '10:00');
    setLocation(schedule.location ?? '');
    setMemo(schedule.memo ?? '');
    setIsFormVisible(true);
  };

  const removeSchedule = (schedule: Schedule) => {
    Alert.alert(
      '予定を削除',
      '「' + schedule.title + '」を削除しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除する',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSchedule(schedule.id);
              setSchedules(await getSchedulesByDate(selectedDateKey));
            } catch (error) {
              console.error('予定の削除に失敗しました。', error);
              Alert.alert('削除エラー', '予定を削除できませんでした。もう一度お試しください。');
            }
          },
        },
      ],
    );
  };

  const saveSchedule = async () => {
    if (!title.trim()) {
      Alert.alert('入力してください', '予定のタイトルを入力してください。');
      return;
    }

    setIsSaving(true);
    try {
      const input = {
        title,
        date: selectedDateKey,
        startTime: startTime.trim() || null,
        endTime: endTime.trim() || null,
        location,
        memo,
      };
      if (editingSchedule) {
        await updateSchedule(editingSchedule.id, input);
      } else {
        await createSchedule(input);
      }
      const items = await getSchedulesByDate(selectedDateKey);
      setSchedules(items);
      setIsFormVisible(false);
      if (openSchedule === '1') router.setParams({ openSchedule: undefined });
      resetForm();
    } catch (error) {
      console.error('予定の保存に失敗しました。', error);
      Alert.alert('保存エラー', '予定を保存できませんでした。もう一度お試しください。');
    } finally {
      setIsSaving(false);
    }
  };

  const saveTask = async () => {
    if (!taskTitle.trim()) {
      Alert.alert('入力してください', 'タスク名を入力してください。');
      return;
    }

    setIsSavingTask(true);
    try {
      await createTask({
        title: taskTitle,
        category: taskCategory,
        dueDate: selectedDateKey,
        memo: taskMemo,
      });
      setTasks(await getTasksByDate(selectedDateKey));
      setTaskTitle('');
      setTaskCategory('housework');
      setTaskMemo('');
      setIsTaskFormVisible(false);
      Alert.alert('保存しました', 'この日のタスクを追加しました。');
    } catch (error) {
      console.error('タスクの保存に失敗しました。', error);
      Alert.alert('保存エラー', 'タスクを追加できませんでした。もう一度お試しください。');
    } finally {
      setIsSavingTask(false);
    }
  };

  const openTaskEdit = (task: Task) => {
    setEditingTask(task);
    setEditTaskTitle(task.title);
    setEditTaskCategory(task.category);
    setEditTaskMemo(task.memo ?? '');
  };

  const saveTaskEdit = async () => {
    if (!editingTask) return;
    if (!editTaskTitle.trim()) {
      Alert.alert('入力してください', 'タスク名を入力してください。');
      return;
    }

    setIsSavingTaskEdit(true);
    try {
      await updateTask(editingTask.id, {
        title: editTaskTitle,
        category: editTaskCategory,
        memo: editTaskMemo,
      });
      setTasks(await getTasksByDate(selectedDateKey));
      setEditingTask(null);
      Alert.alert('保存しました', 'タスクを更新しました。');
    } catch (error) {
      console.error('タスクの更新に失敗しました。', error);
      Alert.alert('更新エラー', 'タスクを更新できませんでした。もう一度お試しください。');
    } finally {
      setIsSavingTaskEdit(false);
    }
  };

  const monthLabel = `${displayMonth.getFullYear()}年 ${displayMonth.getMonth() + 1}月`;
  const selectedDateLabel = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
  }).format(selectedDate);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.topRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="ホームに戻る"
            onPress={() => router.replace('/')}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>‹ ホーム</Text>
          </Pressable>
          <Text style={styles.eyebrow}>HIBINO COMPANY</Text>
        </View>

        <Text style={styles.title}>カレンダー</Text>

        <View style={styles.monthHeader}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="前の月"
            onPress={() => moveMonth(-1)}
            style={styles.monthArrow}
          >
            <Text style={styles.monthArrowText}>‹</Text>
          </Pressable>
          <Text style={styles.monthTitle}>{monthLabel}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="次の月"
            onPress={() => moveMonth(1)}
            style={styles.monthArrow}
          >
            <Text style={styles.monthArrowText}>›</Text>
          </Pressable>
        </View>

        <View style={styles.calendarCard}>
          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((weekday, index) => (
              <View key={weekday} style={styles.weekdayCell}>
                <Text style={[
                  styles.weekdayText,
                  index === 5 && styles.saturdayText,
                  index === 6 && styles.sundayText,
                ]}>{weekday}</Text>
              </View>
            ))}
          </View>

          {Array.from({ length: calendarDays.length / 7 }, (_, weekIndex) => (
            <View key={weekIndex} style={styles.weekRow}>
              {calendarDays.slice(weekIndex * 7, weekIndex * 7 + 7).map((item, dayIndex) => {
                const isToday = sameDate(item.date, today);
                const isSelected = sameDate(item.date, selectedDate);
                return (
                  <Pressable
                    key={getLocalDateString(item.date)}
                    accessibilityRole="button"
                    accessibilityLabel={`${item.date.getMonth() + 1}月${item.date.getDate()}日を選択`}
                    onPress={() => {
                      setSelectedDate(item.date);
                      if (!item.inCurrentMonth) {
                        setDisplayMonth(new Date(item.date.getFullYear(), item.date.getMonth(), 1));
                      }
                    }}
                    style={styles.dayCell}
                  >
                    <View style={[styles.dayNumberCircle, isSelected && styles.selectedCircle, isToday && !isSelected && styles.todayCircle]}>
                      <Text style={[
                        styles.dayNumber,
                        !item.inCurrentMonth && styles.otherMonthText,
                        isToday && styles.todayText,
                        dayIndex === 5 && item.inCurrentMonth && styles.saturdayText,
                        dayIndex === 6 && item.inCurrentMonth && styles.sundayText,
                      ]}>{item.date.getDate()}</Text>
                    </View>
                    {isToday ? <View style={styles.todayDot} /> : null}
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        <View style={styles.legendRow}>
          <View style={styles.legendDot} />
          <Text style={styles.legendText}>今日</Text>
        </View>

        <View style={styles.schedulePanel}>
          <View style={styles.scheduleHeader}>
            <View style={styles.scheduleHeading}>
              <Text style={styles.selectedDateTitle}>{selectedDateLabel}</Text>
              <Text style={styles.emptyTitle}>この日の予定</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => setIsFormVisible(true)}
              style={styles.addButton}
            >
              <Text style={styles.addButtonText}>＋ 予定を追加</Text>
            </Pressable>
          </View>

          {isLoadingSchedules ? (
            <ActivityIndicator color="#9A7AB8" style={styles.loading} />
          ) : schedules.length === 0 ? (
            <Text style={styles.emptyDescription}>予定はまだありません。「予定を追加」から登録できます。</Text>
          ) : (
            <View style={styles.scheduleList}>
              {schedules.map(schedule => (
                <View key={schedule.id} style={styles.scheduleItem}>
                  <View style={[styles.scheduleColor, { backgroundColor: schedule.color }]} />
                  <View style={styles.scheduleDetails}>
                    <Text style={styles.scheduleTitle}>{schedule.title}</Text>
                    {(schedule.startTime || schedule.endTime) ? (
                      <Text style={styles.scheduleMeta}>
                        {[schedule.startTime, schedule.endTime].filter(Boolean).join('〜')}
                      </Text>
                    ) : null}
                    {schedule.location ? <Text style={styles.scheduleMeta}>場所：{schedule.location}</Text> : null}
                    {schedule.memo ? <Text style={styles.scheduleMemo}>{schedule.memo}</Text> : null}
                    <View style={styles.scheduleActions}>
                      <Pressable accessibilityRole="button" onPress={() => openEditForm(schedule)} style={styles.editButton}>
                        <Text style={styles.editButtonText}>編集</Text>
                      </Pressable>
                      <Pressable accessibilityRole="button" onPress={() => removeSchedule(schedule)} style={styles.deleteButton}>
                        <Text style={styles.deleteButtonText}>削除</Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.taskPanel}>
          <View style={styles.taskPanelHeader}>
            <View style={styles.scheduleHeading}>
              <Text style={styles.emptyTitle}>この日のタスク</Text>
              <Text style={styles.taskCount}>未完了 {tasks.length}件</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => setIsTaskFormVisible(true)} style={styles.addButton}>
              <Text style={styles.addButtonText}>＋ タスクを追加</Text>
            </Pressable>
          </View>

          {isLoadingSchedules ? (
            <ActivityIndicator color="#9A7AB8" style={styles.loading} />
          ) : tasks.length === 0 ? (
            <Text style={styles.emptyDescription}>この日のタスクはありません。</Text>
          ) : (
            <View style={styles.taskList}>
              {tasks.map(task => {
                const isHousework = task.category === 'housework';
                return (
                  <Pressable
                    key={task.id}
                    accessibilityRole="button"
                    accessibilityLabel={task.title + 'を編集'}
                    onPress={() => openTaskEdit(task)}
                    style={styles.calendarTaskItem}
                  >
                    <View style={[
                      styles.taskCategoryMark,
                      { backgroundColor: isHousework ? '#FFE7A3' : '#DCEBFF' },
                    ]} />
                    <View style={styles.calendarTaskDetails}>
                      <Text style={styles.calendarTaskTitle}>{task.title}</Text>
                      <Text style={[
                        styles.taskCategoryLabel,
                        { color: isHousework ? '#795600' : '#28558A' },
                      ]}>
                        {isHousework ? '家事' : 'その他'}
                      </Text>
                      {task.memo ? <Text style={styles.scheduleMemo}>{task.memo}</Text> : null}
                      <Text style={styles.taskEditHint}>タップして編集</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={isScheduleFormVisible}
        animationType="slide"
        transparent
        onRequestClose={closeScheduleForm}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{editingSchedule ? '予定を編集' : '予定を追加'}</Text>
                <Pressable onPress={closeScheduleForm} accessibilityRole="button">
                  <Text style={styles.closeButton}>閉じる</Text>
                </Pressable>
              </View>
              <Text style={styles.formDate}>日付：{selectedDateLabel}</Text>

              <Text style={styles.inputLabel}>タイトル *</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="例：病院に行く"
                placeholderTextColor="#B5AC9D"
                style={styles.textInput}
                maxLength={80}
              />

              <Text style={styles.inputLabel}>時刻</Text>
              <View style={styles.timePickerCard}>
                <TimeWheel label="開始" value={startTime} onChange={setStartTime} />
                <View style={styles.timePickerDivider} />
                <TimeWheel label="終了" value={endTime} onChange={setEndTime} />
              </View>
              <Text style={styles.timePickerHint}>上下にスクロールして、5分刻みで選べます。</Text>

              <Text style={styles.inputLabel}>場所</Text>
              <TextInput
                value={location}
                onChangeText={setLocation}
                placeholder="場所（任意）"
                placeholderTextColor="#B5AC9D"
                style={styles.textInput}
                maxLength={100}
              />

              <Text style={styles.inputLabel}>メモ</Text>
              <TextInput
                value={memo}
                onChangeText={setMemo}
                placeholder="補足を書いておけます"
                placeholderTextColor="#B5AC9D"
                style={[styles.textInput, styles.memoInput]}
                multiline
                textAlignVertical="top"
                maxLength={500}
              />

              <Pressable
                accessibilityRole="button"
                onPress={saveSchedule}
                disabled={isSaving}
                style={[styles.saveButton, isSaving && styles.disabledButton]}
              >
                {isSaving ? (
                  <ActivityIndicator color={COLORS.ink} />
                ) : (
                  <Text style={styles.saveButtonText}>{editingSchedule ? '変更を保存する' : 'この予定を保存する'}</Text>
                )}
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={editingTask !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setEditingTask(null)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>タスクを編集</Text>
                <Pressable onPress={() => setEditingTask(null)} accessibilityRole="button">
                  <Text style={styles.closeButton}>閉じる</Text>
                </Pressable>
              </View>
              <Text style={styles.formDate}>期限：{editingTask ? editingTask.dueDate : selectedDateKey}</Text>
              <Text style={styles.inputLabel}>タスク名 *</Text>
              <TextInput
                value={editTaskTitle}
                onChangeText={setEditTaskTitle}
                placeholder="タスク名"
                placeholderTextColor="#B5AC9D"
                style={styles.textInput}
                maxLength={100}
              />
              <Text style={styles.inputLabel}>カテゴリ</Text>
              <View style={styles.taskCategoryRow}>
                <Pressable onPress={() => setEditTaskCategory('housework')} style={[styles.taskCategoryButton, { backgroundColor: '#FFE7A3' }, editTaskCategory === 'housework' && styles.taskCategorySelected]}>
                  <Text style={[styles.taskCategoryText, { color: '#795600' }]}>家事</Text>
                </Pressable>
                <Pressable onPress={() => setEditTaskCategory('other')} style={[styles.taskCategoryButton, { backgroundColor: '#DCEBFF' }, editTaskCategory === 'other' && styles.taskCategorySelected]}>
                  <Text style={[styles.taskCategoryText, { color: '#28558A' }]}>その他</Text>
                </Pressable>
              </View>
              <Text style={styles.inputLabel}>メモ（任意）</Text>
              <TextInput
                value={editTaskMemo}
                onChangeText={setEditTaskMemo}
                placeholder="補足を書いておけます"
                placeholderTextColor="#B5AC9D"
                style={[styles.textInput, styles.memoInput]}
                multiline
                textAlignVertical="top"
                maxLength={500}
              />
              <Pressable
                accessibilityRole="button"
                onPress={saveTaskEdit}
                disabled={isSavingTaskEdit}
                style={[styles.saveButton, isSavingTaskEdit && styles.disabledButton]}
              >
                {isSavingTaskEdit ? <ActivityIndicator color={COLORS.ink} /> : <Text style={styles.saveButtonText}>変更を保存する</Text>}
              </Pressable>
              <Pressable onPress={() => setEditingTask(null)} style={styles.cancelEditButton}>
                <Text style={styles.cancelEditText}>キャンセル</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <Modal
        visible={isTaskFormVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setIsTaskFormVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>タスクを追加</Text>
                <Pressable onPress={() => setIsTaskFormVisible(false)} accessibilityRole="button">
                  <Text style={styles.closeButton}>閉じる</Text>
                </Pressable>
              </View>
              <Text style={styles.formDate}>期限：{selectedDateLabel}</Text>
              <Text style={styles.inputLabel}>タスク名 *</Text>
              <TextInput value={taskTitle} onChangeText={setTaskTitle} placeholder="例：部屋を掃除する" placeholderTextColor="#B5AC9D" style={styles.textInput} maxLength={100} />
              <Text style={styles.inputLabel}>カテゴリ</Text>
              <View style={styles.taskCategoryRow}>
                <Pressable onPress={() => setTaskCategory('housework')} style={[styles.taskCategoryButton, { backgroundColor: '#FFE7A3' }, taskCategory === 'housework' && styles.taskCategorySelected]}>
                  <Text style={[styles.taskCategoryText, { color: '#795600' }]}>家事</Text>
                </Pressable>
                <Pressable onPress={() => setTaskCategory('other')} style={[styles.taskCategoryButton, { backgroundColor: '#DCEBFF' }, taskCategory === 'other' && styles.taskCategorySelected]}>
                  <Text style={[styles.taskCategoryText, { color: '#28558A' }]}>その他</Text>
                </Pressable>
              </View>
              <Text style={styles.inputLabel}>メモ（任意）</Text>
              <TextInput value={taskMemo} onChangeText={setTaskMemo} placeholder="補足を書いておけます" placeholderTextColor="#B5AC9D" style={[styles.textInput, styles.memoInput]} multiline textAlignVertical="top" maxLength={500} />
              <Pressable accessibilityRole="button" onPress={saveTask} disabled={isSavingTask} style={[styles.saveButton, isSavingTask && styles.disabledButton]}>
                {isSavingTask ? <ActivityIndicator color={COLORS.ink} /> : <Text style={styles.saveButtonText}>この日にタスクを追加する</Text>}
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    paddingVertical: 8,
    paddingRight: 12,
  },
  backButtonText: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  eyebrow: {
    color: '#8A7440',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    color: COLORS.ink,
    fontSize: 28,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 18,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  monthArrow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.paper,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  monthArrowText: {
    color: COLORS.ink,
    fontSize: 28,
    lineHeight: 31,
    fontWeight: '500',
  },
  monthTitle: {
    color: COLORS.ink,
    fontSize: 21,
    fontWeight: '800',
  },
  calendarCard: {
    backgroundColor: COLORS.paper,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 7,
    paddingTop: 12,
    paddingBottom: 8,
    shadowColor: '#6F5B35',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  weekdayRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    paddingBottom: 10,
    marginBottom: 4,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  saturdayText: {
    color: '#6486B5',
  },
  sundayText: {
    color: '#D77D70',
  },
  weekRow: {
    flexDirection: 'row',
    minHeight: 49,
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 5,
  },
  dayNumberCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayNumber: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '600',
  },
  otherMonthText: {
    color: '#C8C1B5',
  },
  todayCircle: {
    backgroundColor: COLORS.honey,
  },
  selectedCircle: {
    backgroundColor: '#E8D9F5',
    borderWidth: 2,
    borderColor: '#9A7AB8',
  },
  todayText: {
    color: COLORS.ink,
    fontWeight: '900',
  },
  todayDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#B58A16',
    marginTop: 1,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 12,
    marginLeft: 5,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: COLORS.honey,
  },
  legendText: {
    color: COLORS.muted,
    fontSize: 12,
  },
  taskCategoryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  taskCategoryButton: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 22,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  taskCategorySelected: {
    borderColor: '#51452C',
  },
  taskCategoryText: {
    fontSize: 14,
    fontWeight: '800',
  },
  taskPanel: {
    backgroundColor: 'rgba(255,254,248,0.82)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 17,
    marginTop: 12,
  },
  taskPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  taskCount: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },
  taskList: {
    gap: 9,
  },
  calendarTaskItem: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: COLORS.paper,
    borderRadius: 10,
    padding: 11,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  taskCategoryMark: {
    width: 5,
    borderRadius: 3,
    marginRight: 10,
  },
  calendarTaskDetails: {
    flex: 1,
    gap: 4,
  },
  taskEditHint: {
    color: '#A49B89',
    fontSize: 10,
    marginTop: 4,
  },
  cancelEditButton: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 8,
  },
  cancelEditText: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  calendarTaskTitle: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  taskCategoryLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  schedulePanel: {
    backgroundColor: 'rgba(255,254,248,0.82)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 17,
    marginTop: 18,
  },
  scheduleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 12,
  },
  scheduleHeading: {
    flex: 1,
  },
  selectedDateTitle: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyTitle: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  addButton: {
    backgroundColor: COLORS.honey,
    borderRadius: 20,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  addButtonText: {
    color: COLORS.ink,
    fontSize: 12,
    fontWeight: '800',
  },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  loading: {
    paddingVertical: 16,
  },
  scheduleList: {
    gap: 10,
  },
  scheduleItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.paper,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  scheduleColor: {
    width: 5,
    borderRadius: 3,
    marginRight: 10,
  },
  scheduleDetails: {
    flex: 1,
    gap: 3,
  },
  scheduleTitle: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  scheduleMeta: {
    color: COLORS.muted,
    fontSize: 12,
  },
  scheduleMemo: {
    color: COLORS.ink,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 3,
  },
  scheduleActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 9,
  },
  editButton: {
    borderRadius: 8,
    backgroundColor: '#EEE7F5',
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  editButtonText: {
    color: '#765A91',
    fontSize: 12,
    fontWeight: '800',
  },
  deleteButton: {
    borderRadius: 8,
    backgroundColor: '#F8E8E3',
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  deleteButtonText: {
    color: '#B45F50',
    fontSize: 12,
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(34,34,34,0.38)',
  },
  modalCard: {
    maxHeight: '92%',
    backgroundColor: COLORS.cream,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  modalTitle: {
    color: COLORS.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  closeButton: {
    color: COLORS.muted,
    fontSize: 13,
    fontWeight: '700',
    padding: 6,
  },
  formDate: {
    color: COLORS.muted,
    fontSize: 12,
    marginBottom: 16,
  },
  inputLabel: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
    marginTop: 10,
  },
  textInput: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: COLORS.ink,
    fontSize: 14,
  },
  timePickerCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 10,
    marginTop: 2,
  },
  timePicker: {
    flex: 1,
    alignItems: 'center',
  },
  timePickerLabel: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  timeWheelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeWheelColumn: {
    width: 56,
    flexDirection: 'column',
    alignItems: 'center',
    flexShrink: 0,
  },
  timeWheel: {
    height: 120,
    width: 56,
  },
  timeWheelContent: {
    paddingVertical: 40,
  },
  timeWheelItem: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeWheelText: {
    color: '#B5AC9D',
    fontSize: 19,
    fontWeight: '600',
  },
  timeWheelSelected: {
    color: COLORS.ink,
    fontSize: 23,
    fontWeight: '900',
  },
  timeWheelUnit: {
    color: COLORS.muted,
    fontSize: 12,
    marginLeft: 2,
  },
  timeSeparator: {
    color: COLORS.ink,
    fontSize: 22,
    fontWeight: '800',
    marginHorizontal: 3,
    marginTop: 1,
  },
  timePickerDivider: {
    width: 1,
    backgroundColor: COLORS.line,
    marginHorizontal: 8,
    alignSelf: 'stretch',
  },
  timePickerHint: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 7,
    marginBottom: 4,
  },
  memoInput: {
    minHeight: 84,
  },
  saveButton: {
    backgroundColor: COLORS.honey,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
  },
  saveButtonText: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  disabledButton: {
    opacity: 0.6,
  },
});
