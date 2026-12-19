// hibino-company ホーム画面
// 背景・手前の備品は画像、社員はStaffCharacter、画面上のUIはこのファイルで管理する。
import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Image,
  ImageBackground,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import StaffCharacter from '../components/StaffCharacter';

const C = {
  main: '#F5C842',
  accent: '#F3A987',
  bg: '#FFF9E9',
  text: '#000000',
  line: '#222222',
  card: '#FFDA55',
};

const BG = require('../../assets/images/office-bg.png');
const FG = require('../../assets/images/office-fg.png');

const POS = {
  greeting: { x: 0.35, y: 0.125, w: 0.51, h: 0.095 },
  bell: { x: 0.69, y: 0.075 },
  mail: { x: 0.85, y: 0.075 },
  noticeBar: { x: 0.17, y: 0.225, w: 0.7, h: 0.08 },
  board: { x: 0.215, y: 0.355, w: 0.61, h: 0.215 },
  staffY: 0.7,
  staffX: [0.26, 0.45, 0.64, 0.82],
  staffSize: 0.16,
};

const STAFF = [
  { id: 'home', label: '家事中', color: '#F5A8C0', tap: 'あら、洗濯中ですよ。', pinch: 'きゃっ！' },
  { id: 'sec', label: '作業中', color: '#B79CF0', tap: '社長、くすぐったいです。', pinch: 'しゃ、社長！？' },
  { id: 'body', label: '書類整理', color: '#8FD3EE', tap: 'ぷにっ。くすぐったいよ。', pinch: 'わっ、びっくりした！' },
  { id: 'mood', label: '相談中', color: '#A8E6C3', tap: 'えへへ、ぷにぷに。', pinch: 'わっ！' },
];
const EVENTS = [
  { time: '10:00', title: '企画会議' },
  { time: '14:00', title: '打ち合わせ' },
];
type Task = { id: number; title: string; today: boolean; createdAt: number; done: boolean };
const INITIAL_TASKS: Task[] = [
  { id: 1, title: '企画資料を作る', today: true, createdAt: 1, done: false },
  { id: 2, title: '経費の確認', today: true, createdAt: 2, done: false },
  { id: 3, title: 'Webサイトの更新', today: true, createdAt: 3, done: false },
  { id: 4, title: '部屋の整理', today: false, createdAt: 4, done: false },
  { id: 5, title: '本を返す', today: false, createdAt: 5, done: false },
];
const NOTICES = [
  { icon: '👻', count: 1, label: '社員からのお知らせ' },
  { icon: '📅', count: 2, label: '予定のお知らせ' },
  { icon: '💬', count: 0, label: 'チャット' },
  { icon: '✉️', count: 0, label: 'メール' },
];

export default function HomeScreen() {
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setCalm);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setCalm);
    return () => sub.remove();
  }, []);

  const touches = useRef(0);
  const restUntil = useRef(0);
  const [resting, setResting] = useState(false);
  const restTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (restTimer.current) clearTimeout(restTimer.current);
  }, []);
  const registerTouch = () => {
    if (Date.now() < restUntil.current) return true;
    touches.current += 1;
    if (touches.current >= 10) {
      touches.current = 0;
      restUntil.current = Date.now() + 15000;
      setResting(true);
      if (restTimer.current) clearTimeout(restTimer.current);
      restTimer.current = setTimeout(() => setResting(false), 15000);
    }
    return false;
  };

  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [showBack, setShowBack] = useState(false);
  const flip = useRef(new Animated.Value(0)).current;
  const doFlip = () => {
    Animated.timing(flip, { toValue: showBack ? 0 : 1, duration: calm ? 0 : 450, useNativeDriver: true }).start();
    setShowBack((v) => !v);
  };
  const toggle = (id: number) => setTasks((p) => p.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const todayTasks = tasks.filter((t) => t.today).slice(0, 5);
  const otherTasks = tasks.filter((t) => !t.today).sort((a, b) => a.createdAt - b.createdAt);
  const rotFront = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const rotBack = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  const Row = ({ t }: { t: Task }) => (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: t.done }}
      accessibilityLabel={t.title}
      onPress={() => toggle(t.id)}
      style={s.taskRow}
    >
      <View style={s.box}>{t.done ? <Text style={s.boxMark}>✓</Text> : null}</View>
      <Text style={[s.taskText, { fontSize: 15 * ui }, t.done && s.done]}>{t.title}</Text>
    </Pressable>
  );

  const Badge = ({ n }: { n: number }) =>
    n > 0 ? <View style={s.badge}><Text style={s.badgeText}>{n}</Text></View> : null;

  const b = POS.board;
    const [box, setBox] = useState({ w: 0, h: 0 });
  const [bgSize, setBgSize] = useState({ width: 0, height: 0 });
  const onLayout = (e: LayoutChangeEvent) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const scale =
    box.w && box.h && bgSize.width && bgSize.height
      ? Math.max(box.w / bgSize.width, box.h / bgSize.height)
      : 1;

  const offX = (box.w - bgSize.width * scale) / 2;
  const offY = (box.h - bgSize.height * scale) / 2;

  const X = (f: number) => offX + f * bgSize.width * scale;
  const Y = (f: number) => offY + f * bgSize.height * scale;
  const Wd = (f: number) => f * bgSize.width * scale;
  const ui = box.w / 390 || 1;

  return (
  <View style={s.root} onLayout={onLayout}>
    {box.w > 0 ? (
      <ImageBackground
        source={BG}
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
        onLoad={(event) => {
          const { width, height } = event.nativeEvent.source;
          setBgSize({ width, height });
        }}
      />
    ) : null}
    {box.w > 0 && bgSize.width > 0 && bgSize.height > 0 ? (
      <>           <View style={[s.greeting, { left: X(POS.greeting.x), top: Y(POS.greeting.y), width: Wd(POS.greeting.w), height: Wd(POS.greeting.h) }]}>
            <Text style={[s.greetingText, { fontSize: 19 * ui }]}>おはようございます、社長！</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="お知らせ（未読1件）" style={[s.topIcon, { left: X(POS.bell.x), top: Y(POS.bell.y) }]}>
            <Text style={{ fontSize: 26 * ui }}>🔔</Text><Badge n={1} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="メール（未読2件）" style={[s.topIcon, { left: X(POS.mail.x), top: Y(POS.mail.y) }]}>
            <Text style={{ fontSize: 26 * ui }}>✉️</Text><Badge n={2} />
          </Pressable>

          <View style={[s.notice, { left: X(POS.noticeBar.x), top: Y(POS.noticeBar.y), width: Wd(POS.noticeBar.w), height: Wd(POS.noticeBar.h) }]}>
            <Text style={[s.noticeLabel, { fontSize: 15 * ui }]}>お知らせ</Text>
            {NOTICES.map((n) => (
              <Pressable key={n.label} accessibilityRole="button" accessibilityLabel={`${n.label}${n.count ? `、${n.count}件` : ''}`} style={s.noticeBtn}>
                <Text style={{ fontSize: 24 * ui }}>{n.icon}</Text><Badge n={n.count} />
              </Pressable>
            ))}
          </View>

          <View style={[s.boardWrap, { left: X(b.x), top: Y(b.y), width: Wd(b.w), height: Wd(b.h) }]}>
            <Animated.View style={[s.face, { transform: [{ perspective: 900 }, { rotateY: rotFront }] }]} pointerEvents={showBack ? 'none' : 'auto'}>
              <Text style={[s.boardTitle, { fontSize: 17 * ui }]}>今日のスケジュール</Text>
              {EVENTS.map((e) => (
                <Text key={e.time} style={[s.eventText, { fontSize: 15 * ui }]}>{e.time}　{e.title}</Text>
              ))}
              <View style={s.rule} />
              <Text style={[s.boardTitle, { fontSize: 17 * ui }]}>今日のタスク</Text>
              {todayTasks.map((t) => <Row key={t.id} t={t} />)}
            </Animated.View>
            <Animated.View style={[s.face, { transform: [{ perspective: 900 }, { rotateY: rotBack }] }]} pointerEvents={showBack ? 'auto' : 'none'}>
              <Text style={[s.boardTitle, { fontSize: 17 * ui }]}>その他のタスク</Text>
              <Text style={[s.sub, { fontSize: 12 * ui }]}>日付を決めていないタスク（追加順）</Text>
              {otherTasks.length ? otherTasks.map((t) => <Row key={t.id} t={t} />) : <Text style={s.eventText}>ありません</Text>}
            </Animated.View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showBack ? 'ホワイトボードを表に戻す' : 'ホワイトボードを裏返す'}
            onPress={doFlip}
            style={[s.flipBtn, { left: X(b.x + b.w) - Wd(0.2), top: Y(b.y + b.h) + 6 }]}
          >
            <Text style={[s.flipText, { fontSize: 13 * ui }]}>{showBack ? '表に戻す ↻' : '裏返す ↻'}</Text>
          </Pressable>

          {STAFF.map((st, i) => (
            <View
              key={st.id}
              style={{ position: 'absolute', left: X(POS.staffX[i]) - Wd(POS.staffSize) / 2, top: Y(POS.staffY) - Wd(POS.staffSize), width: Wd(POS.staffSize), zIndex: 2 }}
            >
              <StaffCharacter
                id={st.id}
                index={i}
                color={st.color}
                label={st.label}
                size={Wd(POS.staffSize)}
                tapLine={st.tap}
                pinchLine={st.pinch}
                calm={calm}
                resting={resting}
                registerTouch={registerTouch}
              />
            </View>
          ))}

          <Image source={FG} resizeMode="cover" style={StyleSheet.absoluteFill} pointerEvents="none" />
        </>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  greeting: { position: 'absolute', backgroundColor: C.bg, borderWidth: 2, borderColor: C.line, borderRadius: 24, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, zIndex: 3 },
  greetingText: { color: C.text, fontWeight: '700' },
  topIcon: { position: 'absolute', width: 44, height: 44, alignItems: 'center', justifyContent: 'center', zIndex: 3 },
  notice: { position: 'absolute', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: 24, paddingHorizontal: 10, zIndex: 3 },
  noticeLabel: { color: C.text, fontWeight: '700' },
  noticeBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 0, right: 0, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.accent, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: C.text, fontSize: 11, fontWeight: '700' },
  boardWrap: { position: 'absolute', zIndex: 1 },
  face: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backfaceVisibility: 'hidden', paddingHorizontal: 6 },
  boardTitle: { color: C.text, fontWeight: '700', marginBottom: 2 },
  eventText: { color: C.text, marginLeft: 8, marginBottom: 1 },
  rule: { height: 1, backgroundColor: C.line, marginVertical: 5 },
  sub: { color: C.text, marginBottom: 2 },
  taskRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 28 },
  box: { width: 18, height: 18, borderRadius: 4, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  boxMark: { color: C.text, fontSize: 12, fontWeight: '700' },
  taskText: { color: C.text },
  done: { textDecorationLine: 'line-through', opacity: 0.6 },
  flipBtn: { position: 'absolute', minHeight: 44, minWidth: 80, borderRadius: 22, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, zIndex: 3 },
  flipText: { color: C.text, fontWeight: '700' },
});