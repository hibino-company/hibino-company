import React, { useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

type ScheduleItem = { id: string; time: string; title: string };
type TaskItem = { id: string; title: string };

type Props = {
  schedules?: ScheduleItem[];
  todayTasks?: TaskItem[];
  undatedTasks?: TaskItem[];
  width?: number;
};

const COLORS = {
  honey: "#F5C842",
  peach: "#F3A987",
  cream: "#FFF9E9",
  yellow: "#FFDA55",
  ink: "#000000",
  frame: "#222222",
  board: "#FFFDF7",
};

const demoSchedules: ScheduleItem[] = [
  { id: "s1", time: "10:00", title: "今日の予定を確認" },
  { id: "s2", time: "15:00", title: "ひと休み" },
];
const demoToday: TaskItem[] = [
  { id: "t1", title: "タスクを整理する" },
  { id: "t2", title: "お部屋を整える" },
  { id: "t3", title: "今日の記録をつける" },
];
const demoUndated: TaskItem[] = [
  { id: "u1", title: "読みたい本を探す" },
  { id: "u2", title: "新しいアイデアをまとめる" },
];

function ListRow({ label, title }: { label?: string; title: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.dot} />
      {label ? <Text style={styles.time}>{label}</Text> : null}
      <Text numberOfLines={1} style={styles.rowText}>{title}</Text>
    </View>
  );
}

export default function FlipWhiteboard({
  schedules = demoSchedules,
  todayTasks = demoToday,
  undatedTasks = demoUndated,
  width,
}: Props) {
  const screenWidth = Dimensions.get("window").width;
  const boardWidth = Math.min(width ?? screenWidth * 0.87, 410);
  const boardHeight = boardWidth * 0.66;
  const rotation = useRef(new Animated.Value(0)).current;
  const [back, setBack] = useState(false);
  const [busy, setBusy] = useState(false);

  const flip = () => {
    if (busy) return;
    setBusy(true);
    Animated.timing(rotation, {
      toValue: back ? 0 : 1,
      duration: 650,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setBack(!back);
      setBusy(false);
    });
  };

  const frontRotation = rotation.interpolate({
    inputRange: [0, 1], outputRange: ["0deg", "180deg"],
  });
  const backRotation = rotation.interpolate({
    inputRange: [0, 1], outputRange: ["180deg", "360deg"],
  });

  return (
    <View style={[styles.wrapper, { width: boardWidth + 16 }]}>
      <Pressable
        onPress={flip}
        accessibilityRole="button"
        accessibilityLabel={back ? "ホワイトボードを表に戻す" : "ホワイトボードを裏返す"}
        style={{ width: boardWidth, alignSelf: "center" }}
      >
        <View style={[styles.boardArea, { height: boardHeight + 18 }]}>
          <View style={[styles.pivot, { top: boardHeight * 0.49 }]} />
          <Animated.View
            pointerEvents={back ? "none" : "auto"}
            style={[styles.board, { height: boardHeight, transform: [{ perspective: 1000 }, { rotateY: frontRotation }] }]}
          >
            <View style={styles.paper}>
              <View style={styles.heading}>
                <Text style={styles.headingText}>TODAY</Text>
                <View style={styles.badge}><Text style={styles.badgeText}>表</Text></View>
              </View>
              <Text style={styles.sectionTitle}>今日の予定</Text>
              {schedules.length ? schedules.slice(0, 2).map((item) => (
                <ListRow key={item.id} label={item.time} title={item.title} />
              )) : <Text style={styles.empty}>予定はありません</Text>}
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>今日のタスク</Text>
              {todayTasks.length ? todayTasks.slice(0, 5).map((item) => (
                <ListRow key={item.id} title={item.title} />
              )) : <Text style={styles.empty}>タスクはありません</Text>}
            </View>
          </Animated.View>
          <Animated.View
            pointerEvents={back ? "auto" : "none"}
            style={[styles.board, styles.backBoard, { height: boardHeight, transform: [{ perspective: 1000 }, { rotateY: backRotation }] }]}
          >
            <View style={styles.paper}>
              <View style={styles.heading}>
                <Text style={styles.headingText}>OTHER TASKS</Text>
                <View style={styles.badge}><Text style={styles.badgeText}>裏</Text></View>
              </View>
              <Text style={styles.sectionTitle}>その他のタスク</Text>
              <Text style={styles.note}>日付が決まっていないタスク</Text>
              {undatedTasks.length ? undatedTasks.map((item) => (
                <ListRow key={item.id} title={item.title} />
              )) : <Text style={styles.empty}>タスクはありません</Text>}
            </View>
          </Animated.View>
        </View>
      </Pressable>
      <View style={[styles.tray, { width: boardWidth * 0.9 }]} />
      <View style={[styles.legs, { width: boardWidth * 0.98 }]}>
        <View style={styles.post} /><View style={styles.post} />
      </View>
      <View style={[styles.lowerBar, { width: boardWidth * 0.98 }]} />
      <View style={[styles.feet, { width: boardWidth + 12 }]}>
        <View style={styles.foot}><View style={styles.wheel} /><View style={styles.wheel} /></View>
        <View style={styles.foot}><View style={styles.wheel} /><View style={styles.wheel} /></View>
      </View>
      <Text style={styles.hint}>ボードをタップして裏返す</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", alignSelf: "center" },
  boardArea: { width: "100%", zIndex: 3, justifyContent: "flex-start" },
  pivot: { position: "absolute", left: -5, right: -5, height: 7, backgroundColor: COLORS.frame },
  board: { position: "absolute", top: 0, left: 0, right: 0, borderWidth: 4, borderColor: COLORS.frame, borderRadius: 5, backgroundColor: COLORS.board, backfaceVisibility: "hidden", overflow: "hidden", elevation: 4 },
  backBoard: { backfaceVisibility: "hidden" },
  paper: { flex: 1, backgroundColor: COLORS.board, paddingHorizontal: 15, paddingVertical: 10 },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 5 },
  headingText: { color: COLORS.ink, fontSize: 12, fontWeight: "800", letterSpacing: 1.2 },
  badge: { backgroundColor: COLORS.yellow, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: COLORS.frame },
  badgeText: { fontSize: 10, fontWeight: "700", color: COLORS.ink },
  sectionTitle: { fontSize: 12, fontWeight: "800", color: COLORS.ink, marginTop: 3, marginBottom: 3 },
  row: { flexDirection: "row", alignItems: "center", minHeight: 19, gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 2, backgroundColor: COLORS.honey, borderWidth: 1, borderColor: COLORS.frame },
  time: { fontSize: 10, fontWeight: "700", color: COLORS.ink },
  rowText: { flex: 1, fontSize: 10.5, color: COLORS.ink },
  divider: { borderBottomWidth: 1, borderColor: "#D6CFC3", marginVertical: 6 },
  note: { fontSize: 9, color: "#665D50", marginBottom: 5 },
  empty: { fontSize: 10, color: "#766E63", marginVertical: 4 },
  tray: { height: 7, backgroundColor: COLORS.frame, borderRadius: 2, marginTop: -14, zIndex: 2 },
  legs: { height: 94, flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 2, marginTop: -2 },
  post: { width: 6, height: "100%", backgroundColor: COLORS.frame },
  lowerBar: { height: 5, backgroundColor: COLORS.frame, marginTop: -38 },
  feet: { flexDirection: "row", justifyContent: "space-between", marginTop: 31 },
  foot: { width: 48, height: 6, backgroundColor: COLORS.frame, borderRadius: 4, flexDirection: "row", justifyContent: "space-between" },
  wheel: { width: 9, height: 11, backgroundColor: COLORS.frame, borderRadius: 4, marginTop: 3 },
  hint: { fontSize: 11, color: "#554B40", marginTop: 13 },
});
