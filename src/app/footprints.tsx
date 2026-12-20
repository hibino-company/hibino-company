import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { getAllHealthRecords } from '@/lib/database/healthRecords';
import { getAllTasks } from '@/lib/database/tasks';
import { getAllSchedules } from '@/lib/database/schedules';
import type { HealthRecord } from '@/types/health-record';
import type { Task } from '@/types/task';
import type { Schedule } from '@/types/schedule';

// あしあと画面に表示する履歴の共通形式です。
type HistoryItem =
  | { id: string; date: string; kind: 'health'; record: HealthRecord }
  | { id: string; date: string; kind: 'task'; task: Task }
  | { id: string; date: string; kind: 'schedule'; schedule: Schedule };

// 日付を「2026年12月20日」のように表示します。
function formatDate(date: string) {
  const [year, month, day] = date.split('-');
  return `${year}年${Number(month)}月${Number(day)}日`;
}

// 保存日時から時刻だけを取り出します。
function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// 体調・気分の数値を顔文字に変換します。
function getFace(value: number | null) {
  if (value === null) return '';
  return ['😣', '😟', '😐', '🙂', '😄'][value - 1] ?? '';
}

export default function FootprintsScreen() {
  const router = useRouter();
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  // 画面を開くたびに、SQLiteから3種類の履歴を読み込みます。
  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const [healthItems, taskItems, scheduleItems] = await Promise.all([
        getAllHealthRecords(),
        getAllTasks(),
        getAllSchedules(),
      ]);
      setHealthRecords(healthItems);
      setTasks(taskItems);
      setSchedules(scheduleItems);
    } catch (error) {
      Alert.alert('読み込みエラー', '過去の記録を読み込めませんでした。');
    } finally {
      setLoading(false);
    }
  }, []);

  // 別の画面から戻ってきたときも、最新の履歴に更新します。
  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  // 健康記録・タスク・予定を一つの履歴一覧にまとめます。
  const historyItems = useMemo<HistoryItem[]>(() => {
    const healthItems: HistoryItem[] = healthRecords.map((record) => ({
      id: record.id,
      date: record.date,
      kind: 'health',
      record,
    }));

    const taskItems: HistoryItem[] = tasks.map((task) => ({
      id: task.id,
      // タスクは作成した日を活動日として表示します。
      date: task.createdAt.slice(0, 10),
      kind: 'task',
      task,
    }));

    const scheduleItems: HistoryItem[] = schedules.map((schedule) => ({
      id: schedule.id,
      date: schedule.date,
      kind: 'schedule',
      schedule,
    }));

    return [...healthItems, ...taskItems, ...scheduleItems].sort((a, b) => {
      // 日付が新しいものを先に並べます。
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      // 同じ日の中では保存・作成時刻が新しいものを先にします。
      const timeA = a.kind === 'health' ? a.record.createdAt
        : a.kind === 'task' ? a.task.createdAt : a.schedule.createdAt;
      const timeB = b.kind === 'health' ? b.record.createdAt
        : b.kind === 'task' ? b.task.createdAt : b.schedule.createdAt;
      return timeB.localeCompare(timeA);
    });
  }, [healthRecords, tasks, schedules]);

  // 履歴を日付ごとにまとめて表示します。
  const groupedItems = useMemo(() => {
    const groups = new Map<string, HistoryItem[]>();
    historyItems.forEach((item) => {
      const current = groups.get(item.date) ?? [];
      current.push(item);
      groups.set(item.date, current);
    });
    return Array.from(groups.entries());
  }, [historyItems]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.eyebrow}>HIBINO COMPANY</Text>
        <Text style={styles.heading}>あしあと</Text>
        <Text style={styles.description}>これまでの記録や活動を、日付ごとに振り返れます。</Text>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>これまでの記録</Text>
          <Text style={styles.summaryNumber}>{historyItems.length} 件</Text>
          <Text style={styles.summaryNote}>健康記録・タスク・予定</Text>
        </View>

        {loading ? (
          <ActivityIndicator color="#8A7440" size="large" style={styles.loading} />
        ) : historyItems.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyTitle}>あしあとは、これから</Text>
            <Text style={styles.emptyText}>健康記録や予定、タスクを登録すると、ここに表示されます。</Text>
          </View>
        ) : (
          groupedItems.map(([date, items]) => (
            <View key={date} style={styles.dateGroup}>
              <View style={styles.dateHeadingRow}>
                <View style={styles.dateDot} />
                <Text style={styles.dateHeading}>{formatDate(date)}</Text>
                <Text style={styles.dateCount}>{items.length}件</Text>
              </View>

              {items.map((item) => {
                if (item.kind === 'health') {
                  const record = item.record;
                  return (
                    <View key={item.id} style={styles.historyCard}>
                      <View style={styles.cardHeading}>
                        <Text style={styles.kindLabel}>🌿 健康記録</Text>
                        <Text style={styles.timeText}>{formatTime(record.createdAt)}</Text>
                      </View>
                      <View style={styles.healthRow}>
                        {record.physicalCondition !== null && (
                          <Text style={styles.healthValue}>体調 {getFace(record.physicalCondition)}</Text>
                        )}
                        {record.mood !== null && (
                          <Text style={styles.healthValue}>気分 {getFace(record.mood)}</Text>
                        )}
                      </View>
                      {!!record.memo && <Text style={styles.memoText}>{record.memo}</Text>}
                    </View>
                  );
                }

                if (item.kind === 'task') {
                  const task = item.task;
                  return (
                    <View key={item.id} style={styles.historyCard}>
                      <View style={styles.cardHeading}>
                        <Text style={styles.kindLabel}>✓ タスク</Text>
                        <Text style={styles.timeText}>{formatTime(task.createdAt)}</Text>
                      </View>
                      <Text style={[styles.itemTitle, task.isCompleted && styles.completedTitle]}>
                        {task.isCompleted ? '✓ ' : '○ '}{task.title}
                      </Text>
                      <View style={styles.metaRow}>
                        <Text style={styles.metaText}>{task.category === 'housework' ? '家事' : 'その他'}</Text>
                        <Text style={styles.metaText}>{task.isCompleted ? '完了' : '未完了'}</Text>
                        <Text style={styles.metaText}>{task.dueDate ? `期限 ${task.dueDate}` : 'いつでも'}</Text>
                      </View>
                      {!!task.memo && <Text style={styles.memoText}>{task.memo}</Text>}
                    </View>
                  );
                }

                const schedule = item.schedule;
                return (
                  <View key={item.id} style={styles.historyCard}>
                    <View style={styles.cardHeading}>
                      <Text style={styles.kindLabel}>▦ 予定</Text>
                      <Text style={styles.timeText}>{schedule.startTime ?? '時刻未設定'}</Text>
                    </View>
                    <Text style={styles.itemTitle}>{schedule.title}</Text>
                    {!!schedule.endTime && <Text style={styles.metaText}>終了 {schedule.endTime}</Text>}
                    {!!schedule.location && <Text style={styles.metaText}>場所：{schedule.location}</Text>}
                    {!!schedule.memo && <Text style={styles.memoText}>{schedule.memo}</Text>}
                  </View>
                );
              })}
            </View>
          ))
        )}

        <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={styles.backButton}>
          <Text style={styles.backButtonText}>ホームに戻る</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFF9E9' },
  container: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 45 },
  eyebrow: { color: '#8A7440', fontSize: 11, fontWeight: '700', letterSpacing: 2, marginBottom: 8 },
  heading: { color: '#222222', fontSize: 30, fontWeight: '800' },
  description: { color: '#6F695D', fontSize: 14, lineHeight: 22, marginTop: 8, marginBottom: 20 },
  summaryCard: { backgroundColor: '#FFDA55', borderRadius: 16, padding: 18, marginBottom: 25 },
  summaryLabel: { color: '#695321', fontSize: 12, fontWeight: '700' },
  summaryNumber: { color: '#29251D', fontSize: 30, fontWeight: '900', marginTop: 3 },
  summaryNote: { color: '#695321', fontSize: 11, marginTop: 3 },
  loading: { marginTop: 45 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 28, alignItems: 'center', borderWidth: 1, borderColor: '#F0E7D2' },
  emptyEmoji: { fontSize: 34, marginBottom: 10 },
  emptyTitle: { color: '#29251D', fontSize: 16, fontWeight: '800' },
  emptyText: { color: '#81796B', fontSize: 13, lineHeight: 20, textAlign: 'center', marginTop: 8 },
  dateGroup: { marginBottom: 22 },
  dateHeadingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  dateDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#D7AD37', marginRight: 9 },
  dateHeading: { color: '#51452C', fontSize: 16, fontWeight: '800' },
  dateCount: { color: '#8A8171', fontSize: 11, marginLeft: 8 },
  historyCard: { backgroundColor: '#FFFFFF', borderRadius: 13, padding: 14, marginBottom: 9, borderWidth: 1, borderColor: '#F0E7D2' },
  cardHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  kindLabel: { color: '#8A7440', fontSize: 12, fontWeight: '800' },
  timeText: { color: '#A49B89', fontSize: 11 },
  healthRow: { flexDirection: 'row', gap: 16, flexWrap: 'wrap' },
  healthValue: { color: '#29251D', fontSize: 14, fontWeight: '700' },
  itemTitle: { color: '#29251D', fontSize: 15, fontWeight: '800' },
  completedTitle: { color: '#8A8171', textDecorationLine: 'line-through' },
  metaRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 7 },
  metaText: { color: '#81796B', fontSize: 11, marginTop: 4 },
  memoText: { color: '#6F695D', fontSize: 13, lineHeight: 20, marginTop: 8 },
  backButton: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 13, marginTop: 12 },
  backButtonText: { color: '#75633B', fontSize: 14, fontWeight: '700' },
});
