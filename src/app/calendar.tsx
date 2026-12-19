import React, { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

const COLORS = {
  cream: '#FFF9E9',
  paper: '#FFFEF8',
  honey: '#FFDA55',
  ink: '#222222',
  muted: '#8A8172',
  line: '#E8DFCE',
};

const WEEKDAYS = ['月', '火', '水', '木', '金', '土', '日'];

function getMonthDays(date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  // 月曜日始まりにするため、日曜日(0)を6に変換する。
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

function sameDate(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear()
    && a.getMonth() === b.getMonth()
    && a.getDate() === b.getDate();
}

export default function CalendarScreen() {
  const router = useRouter();
  const today = useMemo(() => new Date(), []);
  const [displayMonth, setDisplayMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const [selectedDate, setSelectedDate] = useState(today);
  const calendarDays = useMemo(() => getMonthDays(displayMonth), [displayMonth]);

  const moveMonth = (amount: number) => {
    setDisplayMonth(current => new Date(
      current.getFullYear(),
      current.getMonth() + amount,
      1,
    ));
  };

  const monthLabel = `${displayMonth.getFullYear()}年 ${displayMonth.getMonth() + 1}月`;
  const selectedDateLabel = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
  }).format(selectedDate);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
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
                    key={item.date.toISOString()}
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

        <View style={styles.emptyPanel}>
          <Text style={styles.selectedDateTitle}>{selectedDateLabel}</Text>
          <Text style={styles.emptyTitle}>この日の予定</Text>
          <Text style={styles.emptyDescription}>予定はまだありません。これから登録できるようにしていきます。</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  container: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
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
  emptyPanel: {
    backgroundColor: 'rgba(255,254,248,0.72)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 17,
    marginTop: 18,
  },
  selectedDateTitle: {
    color: COLORS.muted,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptyTitle: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  emptyDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
});
