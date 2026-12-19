import { useState } from "react";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

const C = {
  cream: "#FFF9E9",
  wall: "#F4E8D2",
  wood: "#A96F43",
  woodDark: "#75472F",
  woodLight: "#D49A62",
  yellow: "#F5C842",
  board: "#FFFEF7",
  ink: "#222222",
  muted: "#786B5B",
  peach: "#F3A987",
  green: "#91A77A",
  blue: "#9BB9C5",
  lilac: "#B9A2C7",
  white: "#FFFFFF",
};

const todayTasks = [
  "今日の予定を確認する",
  "部屋を少し片付ける",
  "水分補給をする",
  "買い物リストを作る",
  "一日の記録をつける",
];
const anytimeTasks = [
  "読みたい本を読む",
  "書類を整理する",
  "気になることを調べる",
];

function Character({ color, small = false }: { color: string; small?: boolean }) {
  return (
    <View style={[styles.character, small && styles.characterSmall, { backgroundColor: color }]}>
      <View style={styles.characterEyes}>
        <View style={styles.characterEye} />
        <View style={styles.characterEye} />
      </View>
      <View style={styles.characterSmile} />
    </View>
  );
}

function TaskRow({
  label,
  checked,
  onPress,
}: {
  label: string;
  checked: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.taskRow} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.checkbox, checked && styles.checkboxDone]}>
        {checked ? <Text style={styles.checkmark}>✓</Text> : null}
      </View>
      <Text style={[styles.taskLabel, checked && styles.taskDone]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  const [boardBack, setBoardBack] = useState(false);
  const [checkedTasks, setCheckedTasks] = useState<number[]>([]);
  const { height } = useWindowDimensions();
  const compact = height < 760;

  const toggleTask = (index: number) => {
    setCheckedTasks((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.cream} />
      <View style={styles.screen}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.brand}>HIBINO COMPANY</Text>
            <Text style={styles.pageTitle}>おかえりなさい</Text>
          </View>
          <TouchableOpacity style={styles.notification} activeOpacity={0.75}>
            <Character color={C.lilac} small />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>

        <View style={[styles.room, compact && styles.roomCompact]}>
          <View style={styles.roomWall}>
            <View style={styles.window}>
              <View style={styles.windowCrossV} />
              <View style={styles.windowCrossH} />
              <View style={styles.windowSun} />
            </View>
            <View style={styles.shelf}>
              <View style={[styles.book, { backgroundColor: C.peach }]} />
              <View style={[styles.book, { backgroundColor: C.green, height: 23 }]} />
              <View style={[styles.book, { backgroundColor: C.yellow }]} />
              <View style={styles.plantPot}><View style={styles.plantLeaf} /></View>
            </View>

            <View style={styles.tvFrame}>
              <View style={styles.tvScreen}>
                <View style={styles.tvHeader}>
                  <Text style={styles.tvEyebrow}>SECRETARY'S MESSAGE</Text>
                  <Text style={styles.tvTime}>TODAY</Text>
                </View>
                <View style={styles.tvMessageRow}>
                  <Character color={C.peach} small />
                  <View style={styles.tvCopy}>
                    <Text style={styles.tvTitle}>おはようございます！</Text>
                    <Text style={styles.tvMessage}>今日も自分のペースでいきましょう。</Text>
                  </View>
                </View>
                <View style={styles.tvTicker}>
                  <Text style={styles.tickerDot}>●</Text>
                  <Text style={styles.tickerText}>社員からのお知らせがあります</Text>
                  <Text style={styles.tickerArrow}>›</Text>
                </View>
              </View>
              <View style={styles.tvStand} />
            </View>

            <View style={styles.boardShadow}>
              <View style={styles.boardWood}>
                <View style={styles.boardInner}>
                  <View style={styles.boardTop}>
                    <Text style={styles.boardHeading}>{boardBack ? "いつか・そのうち" : "TODAY'S BOARD"}</Text>
                    <TouchableOpacity onPress={() => setBoardBack((value) => !value)} style={styles.flipButton}>
                      <Text style={styles.flipText}>{boardBack ? "表に戻す ↻" : "裏返す ↻"}</Text>
                    </TouchableOpacity>
                  </View>
                  {boardBack ? (
                    <View style={styles.boardContent}>
                      <Text style={styles.boardSubheading}>日付の決まっていないタスク</Text>
                      {anytimeTasks.map((task, index) => (
                        <TaskRow
                          key={task}
                          label={task}
                          checked={checkedTasks.includes(100 + index)}
                          onPress={() => toggleTask(100 + index)}
                        />
                      ))}
                      <Text style={styles.boardHint}>追加した順に並んでいます</Text>
                    </View>
                  ) : (
                    <View style={styles.boardColumns}>
                      <View style={styles.scheduleColumn}>
                        <Text style={styles.boardSubheading}>今日の予定</Text>
                        <View style={styles.scheduleItem}>
                          <Text style={styles.scheduleTime}>10:00</Text>
                          <View style={styles.scheduleBar} />
                          <Text style={styles.scheduleName}>自分の時間</Text>
                        </View>
                        <View style={styles.scheduleItem}>
                          <Text style={styles.scheduleTime}>14:00</Text>
                          <View style={[styles.scheduleBar, { backgroundColor: C.green }]} />
                          <Text style={styles.scheduleName}>予定を確認</Text>
                        </View>
                        <View style={styles.scheduleItem}>
                          <Text style={styles.scheduleTime}>16:30</Text>
                          <View style={[styles.scheduleBar, { backgroundColor: C.blue }]} />
                          <Text style={styles.scheduleName}>休憩</Text>
                        </View>
                      </View>
                      <View style={styles.boardDivider} />
                      <View style={styles.tasksColumn}>
                        <Text style={styles.boardSubheading}>今日のタスク <Text style={styles.count}>5件まで</Text></Text>
                        {todayTasks.map((task, index) => (
                          <TaskRow
                            key={task}
                            label={task}
                            checked={checkedTasks.includes(index)}
                            onPress={() => toggleTask(index)}
                          />
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              </View>
            </View>

            <View style={styles.floor}>
              <View style={[styles.desk, styles.deskLeft]}>
                <View style={styles.deskTop}><View style={styles.paper} /><View style={styles.mug} /></View>
                <View style={styles.deskLeg} />
                <View style={styles.chair}><View style={styles.chairBack} /></View>
                <Character color={C.blue} />
              </View>
              <View style={styles.desk}>
                <View style={styles.deskTop}><View style={styles.laptop}><View style={styles.laptopScreen} /></View><View style={styles.plantMini} /></View>
                <View style={styles.deskLeg} />
                <View style={styles.chair}><View style={styles.chairBack} /></View>
                <Character color={C.peach} />
              </View>
              <View style={[styles.desk, styles.deskRight]}>
                <View style={styles.deskTop}><View style={styles.paper} /><View style={styles.bookMini} /></View>
                <View style={styles.deskLeg} />
                <View style={styles.chair}><View style={styles.chairBack} /></View>
                <Character color={C.green} />
              </View>
              <View style={styles.floorLabel}><Text style={styles.floorLabelText}>HIBINO OFFICE</Text></View>
            </View>
          </View>
        </View>

        <View style={styles.bottomNav}>
          <View style={styles.navItem}><Text style={styles.navIconActive}>⌂</Text><Text style={styles.navTextActive}>ホーム</Text></View>
          <View style={styles.navItem}><Text style={styles.navIcon}>▦</Text><Text style={styles.navText}>カレンダー</Text></View>
          <View style={styles.navItem}><View style={styles.navPlus}><Text style={styles.navPlusText}>＋</Text></View><Text style={styles.navText}>記録</Text></View>
          <View style={styles.navItem}><Text style={styles.navIcon}>♙</Text><Text style={styles.navText}>社員</Text></View>
          <View style={styles.navItem}><Text style={styles.navIcon}>▤</Text><Text style={styles.navText}>あしあと</Text></View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.cream },
  screen: { flex: 1, backgroundColor: C.cream, paddingHorizontal: 14, paddingTop: 5 },
  topBar: { height: 55, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  brand: { color: C.muted, fontSize: 9, fontWeight: "900", letterSpacing: 2.2 },
  pageTitle: { color: C.ink, fontSize: 20, fontWeight: "900", marginTop: 1 },
  notification: { width: 42, height: 42, borderRadius: 15, backgroundColor: C.white, borderWidth: 1, borderColor: "#D9CBB6", alignItems: "center", justifyContent: "center" },
  notificationDot: { position: "absolute", right: 5, top: 5, width: 8, height: 8, borderRadius: 4, backgroundColor: C.peach, borderWidth: 1, borderColor: C.white },
  room: { flex: 1, marginTop: 7, marginBottom: 8, borderRadius: 18, overflow: "hidden", borderWidth: 1, borderColor: "#D7C4A7", backgroundColor: C.wall },
  roomCompact: { marginTop: 3, marginBottom: 4 },
  roomWall: { flex: 1, backgroundColor: C.wall, paddingHorizontal: 12, paddingTop: 9 },
  window: { position: "absolute", left: 13, top: 13, width: 54, height: 57, borderWidth: 4, borderColor: C.wood, borderRadius: 4, backgroundColor: "#D9E8E5", overflow: "hidden" },
  windowCrossV: { position: "absolute", left: "48%", top: 0, bottom: 0, width: 3, backgroundColor: C.wood },
  windowCrossH: { position: "absolute", top: "48%", left: 0, right: 0, height: 3, backgroundColor: C.wood },
  windowSun: { position: "absolute", width: 14, height: 14, borderRadius: 7, backgroundColor: C.yellow, right: 5, top: 5 },
  shelf: { position: "absolute", right: 13, top: 15, height: 34, width: 78, borderBottomWidth: 5, borderColor: C.wood, flexDirection: "row", alignItems: "flex-end", justifyContent: "center", gap: 4 },
  book: { width: 10, height: 27, borderRadius: 2 },
  plantPot: { width: 17, height: 13, backgroundColor: C.peach, borderRadius: 3, marginBottom: 1, alignItems: "center" },
  plantLeaf: { position: "absolute", top: -10, width: 12, height: 13, borderRadius: 10, backgroundColor: C.green },
  tvFrame: { alignSelf: "center", width: "66%", height: 78, marginTop: 4, backgroundColor: C.woodDark, borderRadius: 7, padding: 4, shadowColor: "#68452F", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 3, elevation: 3 },
  tvScreen: { flex: 1, backgroundColor: "#FFFDF5", borderRadius: 3, paddingHorizontal: 7, paddingTop: 5 },
  tvHeader: { flexDirection: "row", justifyContent: "space-between" },
  tvEyebrow: { color: C.muted, fontSize: 6, fontWeight: "900", letterSpacing: 1 },
  tvTime: { color: C.muted, fontSize: 6, fontWeight: "800" },
  tvMessageRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  tvCopy: { flex: 1 },
  tvTitle: { fontSize: 10, color: C.ink, fontWeight: "900" },
  tvMessage: { fontSize: 7, color: C.muted, marginTop: 2 },
  tvTicker: { height: 14, backgroundColor: "#F8E9D8", borderRadius: 3, flexDirection: "row", alignItems: "center", paddingHorizontal: 5, gap: 4 },
  tickerDot: { fontSize: 6, color: C.peach },
  tickerText: { fontSize: 6, color: C.ink, flex: 1 },
  tickerArrow: { fontSize: 11, color: C.ink },
  tvStand: { alignSelf: "center", width: 23, height: 4, backgroundColor: C.woodDark, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  boardShadow: { flex: 1, minHeight: 175, marginTop: 9, marginBottom: 8, backgroundColor: "#B88A61", borderRadius: 8, padding: 5, shadowColor: "#5E3B25", shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.22, shadowRadius: 3, elevation: 4 },
  boardWood: { flex: 1, backgroundColor: C.woodLight, borderRadius: 4, padding: 5 },
  boardInner: { flex: 1, backgroundColor: C.board, borderRadius: 2, padding: 8 },
  boardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  boardHeading: { color: C.woodDark, fontSize: 9, fontWeight: "900", letterSpacing: 1.2 },
  flipButton: { backgroundColor: "#F8E9C7", borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
  flipText: { color: C.woodDark, fontSize: 8, fontWeight: "800" },
  boardContent: { flex: 1 },
  boardSubheading: { color: C.ink, fontSize: 10, fontWeight: "900", marginBottom: 5 },
  boardColumns: { flex: 1, flexDirection: "row" },
  scheduleColumn: { flex: 0.88, paddingRight: 7 },
  boardDivider: { width: 1, backgroundColor: "#E7DDCD", marginHorizontal: 4 },
  tasksColumn: { flex: 1.12, paddingLeft: 5 },
  count: { color: C.muted, fontSize: 7, fontWeight: "500" },
  scheduleItem: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 8 },
  scheduleTime: { width: 30, color: C.muted, fontSize: 8, fontWeight: "800" },
  scheduleBar: { width: 3, height: 19, borderRadius: 2, backgroundColor: C.peach },
  scheduleName: { flex: 1, color: C.ink, fontSize: 8 },
  taskRow: { minHeight: 22, flexDirection: "row", alignItems: "center", gap: 6 },
  checkbox: { width: 12, height: 12, borderWidth: 1, borderColor: C.woodDark, borderRadius: 3, alignItems: "center", justifyContent: "center" },
  checkboxDone: { backgroundColor: C.yellow },
  checkmark: { fontSize: 9, lineHeight: 10, color: C.ink, fontWeight: "900" },
  taskLabel: { color: C.ink, fontSize: 8, flex: 1 },
  taskDone: { color: "#9C9386", textDecorationLine: "line-through" },
  boardHint: { color: C.muted, fontSize: 7, marginTop: 4 },
  floor: { height: "24%", minHeight: 94, maxHeight: 145, backgroundColor: "#D8B58D", borderTopWidth: 5, borderTopColor: C.wood, borderBottomLeftRadius: 13, borderBottomRightRadius: 13, flexDirection: "row", justifyContent: "space-around", alignItems: "flex-end", paddingHorizontal: 5, paddingBottom: 15, overflow: "hidden" },
  desk: { width: "29%", height: 58, alignItems: "center", justifyContent: "flex-end" },
  deskLeft: { transform: [{ scale: 0.9 }] },
  deskRight: { transform: [{ scale: 0.9 }] },
  deskTop: { width: "100%", height: 9, backgroundColor: C.wood, borderRadius: 3, borderBottomWidth: 2, borderColor: C.woodDark, flexDirection: "row", alignItems: "center", justifyContent: "space-around", zIndex: 2 },
  deskLeg: { width: "80%", height: 25, borderLeftWidth: 4, borderRightWidth: 4, borderColor: C.woodDark, backgroundColor: "#BD895A" },
  paper: { width: 20, height: 4, backgroundColor: C.white, transform: [{ rotate: "-8deg" }] },
  mug: { width: 7, height: 7, borderRadius: 2, backgroundColor: C.blue },
  laptop: { width: 20, height: 7, backgroundColor: C.woodDark, borderRadius: 2, alignItems: "center", justifyContent: "center" },
  laptopScreen: { width: 15, height: 5, backgroundColor: "#D7E6E1", borderRadius: 1 },
  plantMini: { width: 8, height: 6, borderRadius: 2, backgroundColor: C.green },
  bookMini: { width: 12, height: 5, backgroundColor: C.yellow },
  chair: { position: "absolute", bottom: 0, width: 28, height: 17, borderRadius: 7, backgroundColor: "#8B6851", zIndex: -1 },
  chairBack: { position: "absolute", width: 26, height: 15, borderRadius: 7, backgroundColor: "#9D785E", top: -11, left: 1 },
  character: { width: 31, height: 34, borderRadius: 17, borderWidth: 1, borderColor: C.woodDark, alignItems: "center", justifyContent: "center", shadowColor: "#4D3829", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.18, shadowRadius: 2, elevation: 2 },
  characterSmall: { width: 24, height: 26, borderRadius: 13 },
  characterEyes: { flexDirection: "row", gap: 7 },
  characterEye: { width: 3, height: 4, borderRadius: 2, backgroundColor: C.ink },
  characterSmile: { width: 5, height: 3, borderBottomWidth: 1, borderColor: C.ink, borderRadius: 4, marginTop: 2 },
  floorLabel: { position: "absolute", bottom: 4, alignSelf: "center", backgroundColor: "#F8E8D6", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 },
  floorLabelText: { color: C.woodDark, fontSize: 6, fontWeight: "900", letterSpacing: 1.3 },
  bottomNav: { height: 58, flexDirection: "row", alignItems: "center", justifyContent: "space-around", backgroundColor: "#FFFEFA", borderTopWidth: 1, borderTopColor: "#E8DDCB", paddingBottom: 2 },
  navItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 1 },
  navIcon: { color: "#8A7C6B", fontSize: 19, height: 22 },
  navIconActive: { color: C.woodDark, fontSize: 21, height: 22, fontWeight: "900" },
  navText: { color: "#8A7C6B", fontSize: 8 },
  navTextActive: { color: C.woodDark, fontSize: 8, fontWeight: "900" },
  navPlus: { width: 27, height: 27, borderRadius: 10, backgroundColor: C.yellow, borderWidth: 1, borderColor: C.woodDark, alignItems: "center", justifyContent: "center", marginTop: -11 },
  navPlusText: { color: C.ink, fontSize: 19, lineHeight: 22 },
});
