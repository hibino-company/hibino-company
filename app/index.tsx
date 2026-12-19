import { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const C = {
  background: "#FFF9E9",
  yellow: "#F5C842",
  card: "#FFDA55",
  peach: "#F3A987",
  ink: "#222222",
  white: "#FFFFFF",
  purple: "#D9C5F2",
  blue: "#C7E5F5",
  mint: "#D4EACD",
};

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function Task({ title, time }: { title: string; time?: string }) {
  const [done, setDone] = useState(false);
  return (
    <TouchableOpacity
      style={styles.task}
      activeOpacity={0.75}
      onPress={() => setDone(!done)}
    >
      <View style={[styles.check, done && styles.checked]}>
        {done ? <Text style={styles.checkMark}>✓</Text> : null}
      </View>
      <Text style={[styles.taskText, done && styles.doneText]}>{title}</Text>
      {time ? <Text style={styles.time}>{time}</Text> : null}
    </TouchableOpacity>
  );
}

function NavItem({
  symbol,
  label,
  active,
}: {
  symbol: string;
  label: string;
  active?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.navItem} activeOpacity={0.7}>
      <Text style={[styles.navSymbol, active && styles.activeNav]}>{symbol}</Text>
      <Text style={[styles.navLabel, active && styles.activeNav]}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.background} />
      <View style={styles.page}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>HIBINO COMPANY</Text>
              <Text style={styles.heading}>社長室</Text>
            </View>
            <TouchableOpacity style={styles.bell}>
              <Text style={styles.bellText}>♧</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.greeting}>
            <View style={styles.secretary}>
              <View style={styles.eyes}>
                <View style={styles.eye} />
                <View style={styles.eye} />
              </View>
              <View style={styles.mouth} />
            </View>
            <View style={styles.speech}>
              <Text style={styles.speechTitle}>おはようございます！</Text>
              <Text style={styles.speechText}>本日も、無理のないペースで進めていきましょう。</Text>
            </View>
          </View>

          <View style={styles.notice}>
            <Text style={styles.noticeIcon}>✦</Text>
            <Text style={styles.noticeText}>今日も会社に出勤しました！</Text>
          </View>

          <View style={styles.section}>
            <SectionTitle>今日の予定</SectionTitle>
            <View style={styles.paperCard}>
              <View style={styles.eventRow}>
                <Text style={styles.eventTime}>10:00</Text>
                <View style={styles.eventLine} />
                <Text style={styles.eventName}>予定を確認する</Text>
              </View>
              <View style={styles.eventRow}>
                <Text style={styles.eventTime}>14:00</Text>
                <View style={styles.eventLine} />
                <Text style={styles.eventName}>自由時間</Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <SectionTitle>今日のタスク</SectionTitle>
            <View style={styles.paperCard}>
              <Task title="今日やることを整理する" time="午前" />
              <Task title="机の上を片付ける" time="午後" />
              <Task title="一日の記録をつける" />
            </View>
          </View>

          <View style={styles.section}>
            <SectionTitle>いつでもタスク</SectionTitle>
            <View style={styles.sticky}>
              <Task title="お水を飲む" />
              <Task title="少し休憩する" />
            </View>
          </View>

          <View style={styles.section}>
            <SectionTitle>からだ部からのお知らせ</SectionTitle>
            <View style={styles.bodyCard}>
              <View style={[styles.miniGhost, { backgroundColor: C.blue }]}>
                <View style={styles.miniEyes}><View style={styles.miniEye}/><View style={styles.miniEye}/></View>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.bodyTitle}>からだ部</Text>
                <Text style={styles.bodyText}>今日は水分補給を忘れずに。</Text>
              </View>
              <Text style={styles.arrow}>›</Text>
            </View>
          </View>

          <View style={styles.office}>
            <Text style={styles.officeTitle}>社員フロア</Text>
            <Text style={styles.officeCaption}>みんなが今日も働いています</Text>
            <View style={styles.ghostRow}>
              {[C.purple, C.blue, C.mint].map((color, i) => (
                <View key={i} style={[styles.officeGhost, { backgroundColor: color }]}>
                  <View style={styles.miniEyes}><View style={styles.miniEye}/><View style={styles.miniEye}/></View>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>

        <View style={styles.nav}>
          <NavItem symbol="⌂" label="ホーム" active />
          <NavItem symbol="▦" label="カレンダー" />
          <TouchableOpacity style={styles.plus}><Text style={styles.plusText}>＋</Text></TouchableOpacity>
          <NavItem symbol="♙" label="社員" />
          <NavItem symbol="▤" label="あしあと" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.background },
  page: { flex: 1, backgroundColor: C.background },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 28 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  eyebrow: { fontSize: 10, letterSpacing: 2, fontWeight: "800", color: "#806B32" },
  heading: { fontSize: 27, fontWeight: "800", color: C.ink, marginTop: 3 },
  bell: { width: 42, height: 42, borderRadius: 13, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.ink, alignItems: "center", justifyContent: "center" },
  bellText: { fontSize: 22, color: C.ink },
  greeting: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 15 },
  secretary: { width: 70, height: 76, borderRadius: 34, backgroundColor: C.purple, borderWidth: 1.5, borderColor: C.ink, alignItems: "center", justifyContent: "center" },
  eyes: { flexDirection: "row", gap: 13, marginTop: 4 },
  eye: { width: 5, height: 7, borderRadius: 5, backgroundColor: C.ink },
  mouth: { width: 7, height: 4, borderBottomWidth: 1.5, borderColor: C.ink, borderRadius: 5, marginTop: 5 },
  speech: { flex: 1, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.ink, borderRadius: 14, padding: 12 },
  speechTitle: { fontWeight: "800", color: C.ink, fontSize: 14, marginBottom: 4 },
  speechText: { color: C.ink, fontSize: 12, lineHeight: 18 },
  notice: { flexDirection: "row", alignItems: "center", gap: 9, padding: 12, borderRadius: 12, backgroundColor: "#FCE8D8", marginBottom: 22 },
  noticeIcon: { fontSize: 17, color: "#9A5D36" },
  noticeText: { fontSize: 12, fontWeight: "700", color: C.ink },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: C.ink, marginBottom: 9 },
  paperCard: { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.ink, borderRadius: 13, paddingHorizontal: 14, paddingVertical: 7, shadowColor: "#000", shadowOffset: { width: 2, height: 3 }, shadowOpacity: 0.1, shadowRadius: 0, elevation: 2 },
  eventRow: { flexDirection: "row", alignItems: "center", paddingVertical: 12, gap: 12 },
  eventTime: { width: 48, fontSize: 12, fontWeight: "800", color: "#806B32" },
  eventLine: { width: 3, height: 25, borderRadius: 2, backgroundColor: C.peach },
  eventName: { fontSize: 13, fontWeight: "600", color: C.ink },
  task: { flexDirection: "row", alignItems: "center", minHeight: 42, gap: 10 },
  check: { width: 19, height: 19, borderRadius: 5, borderWidth: 1.5, borderColor: C.ink, alignItems: "center", justifyContent: "center" },
  checked: { backgroundColor: C.yellow },
  checkMark: { fontSize: 13, fontWeight: "900", color: C.ink, lineHeight: 16 },
  taskText: { flex: 1, fontSize: 13, color: C.ink },
  doneText: { textDecorationLine: "line-through", color: "#888" },
  time: { fontSize: 10, color: "#8A806B" },
  sticky: { backgroundColor: "#FFF0A9", borderWidth: 1.5, borderColor: C.ink, borderRadius: 5, paddingHorizontal: 14, paddingVertical: 6, transform: [{ rotate: "-0.5deg" }] },
  bodyCard: { flexDirection: "row", alignItems: "center", gap: 12, padding: 13, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.ink, borderRadius: 13 },
  miniGhost: { width: 43, height: 46, borderRadius: 22, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.ink },
  miniEyes: { flexDirection: "row", gap: 8 },
  miniEye: { width: 4, height: 5, borderRadius: 3, backgroundColor: C.ink },
  bodyTitle: { fontSize: 13, fontWeight: "800", color: C.ink, marginBottom: 3 },
  bodyText: { fontSize: 12, color: C.ink },
  arrow: { fontSize: 25, color: C.ink },
  office: { backgroundColor: "#F8E8D6", borderWidth: 1.5, borderColor: C.ink, borderRadius: 13, padding: 15, alignItems: "center" },
  officeTitle: { fontSize: 15, fontWeight: "800", color: C.ink },
  officeCaption: { fontSize: 11, color: "#655B4D", marginTop: 4 },
  ghostRow: { flexDirection: "row", gap: 18, marginTop: 14 },
  officeGhost: { width: 42, height: 46, borderRadius: 22, borderWidth: 1.2, borderColor: C.ink, alignItems: "center", justifyContent: "center" },
  nav: { height: 68, flexDirection: "row", alignItems: "center", justifyContent: "space-around", backgroundColor: C.white, borderTopWidth: 1.5, borderColor: C.ink, paddingHorizontal: 4 },
  navItem: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  navSymbol: { fontSize: 20, color: "#766F62" },
  navLabel: { fontSize: 9, color: "#766F62" },
  activeNav: { color: "#9A6E00", fontWeight: "900" },
  plus: { width: 45, height: 45, borderRadius: 15, backgroundColor: C.yellow, borderWidth: 1.5, borderColor: C.ink, alignItems: "center", justifyContent: "center", marginHorizontal: 2, marginTop: -17 },
  plusText: { fontSize: 29, lineHeight: 34, fontWeight: "500", color: C.ink },
});
