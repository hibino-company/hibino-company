import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StaffCharacter from '@/components/StaffCharacter';

const COLORS = {
  honey: '#F5C842',
  peach: '#F3A987',
  cream: '#FFF9E9',
  card: '#FFDA55',
  ink: '#000000',
  line: '#222222',
  paper: '#FFFEF8',
  lavender: '#DCCAF0',
};

// 参照画像に合わせて、奥に4席・手前に2席を配置する。
// 参照レイアウトに合わせて、奥に4席・手前に2席を配置する。
// 机と椅子は奥・手前ともに横3席ずつ、合計6席で配置する。
const DESKS = [
  { id: 'back-1', kind: 'desk1', left: '0%', top: '61%', width: '34%', scale: 0.94, staffLeft: '11%', staffTop: '60%', staff: 0 },
  { id: 'back-2', kind: 'desk2', left: '33%', top: '61%', width: '34%', scale: 0.94, staffLeft: '44%', staffTop: '60%', staff: 1 },
  { id: 'back-3', kind: 'desk1', left: '66%', top: '61%', width: '34%', scale: 0.94, staffLeft: '77%', staffTop: '60%', staff: null },
  { id: 'front-1', kind: 'desk2', left: '0%', top: '77%', width: '34%', scale: 1.05, staffLeft: '11%', staffTop: '78%', staff: 2 },
  { id: 'front-2', kind: 'desk1', left: '33%', top: '77%', width: '34%', scale: 1.05, staffLeft: '44%', staffTop: '78%', staff: 3 },
  { id: 'front-3', kind: 'desk2', left: '66%', top: '77%', width: '34%', scale: 1.05, staffLeft: '77%', staffTop: '78%', staff: null },
] as const;

const STAFF = [
  { id: 'secretary', label: '秘書', color: COLORS.lavender, tap: '本日もよろしくお願いいたします。', pinch: '少しびっくりしました。' },
  { id: 'staff-2', label: '社員', color: '#F3D6B9', tap: 'お仕事中です。', pinch: 'わっ、びっくり！' },
  { id: 'staff-3', label: '社員', color: '#D8E8F4', tap: '順調に進んでいます。', pinch: 'むにゅっ。' },
  { id: 'staff-4', label: '社員', color: '#E9D7A8', tap: '今日もがんばります。', pinch: 'びっくりしました。' },
];

// 現在リポジトリにある机画像を6席で共通利用する。
const deskSource = {
  desk1: require('@/assets/images/机.png'),
  desk2: require('@/assets/images/机.png'),
};

function formatJapaneseDate(date: Date) {
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(date);
}

function Header() {
  const today = useMemo(() => formatJapaneseDate(new Date()), []);
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.headerEyebrow}>HIBINO COMPANY</Text>
        <Text style={styles.dateText}>{today}</Text>
      </View>
    </View>
  );
}

function SecretaryGreeting() {
  return (
    <View style={styles.greetingRow}>
      <View style={styles.greetingAvatar}>
        <Text style={styles.greetingAvatarFace}>••</Text>
      </View>
      <View style={styles.greetingBubble}>
        <Text style={styles.greetingName}>秘書</Text>
        <Text style={styles.greetingText}>おはようございます。本日の予定を確認いたしましょう。</Text>
      </View>
    </View>
  );
}

// ホワイトボードの表示内容と表裏切り替えを管理する。支柱・脚は固定してボード面だけ回転させる。
function Whiteboard() {
  const [showBack, setShowBack] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const rotation = useRef(new Animated.Value(0)).current;

  const flip = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    Animated.timing(rotation, {
      toValue: 90,
      duration: 180,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) {
        setIsAnimating(false);
        rotation.setValue(0);
        return;
      }
      setShowBack(value => !value);
      rotation.setValue(-90);
      Animated.timing(rotation, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start(() => setIsAnimating(false));
    });
  }, [isAnimating, rotation]);

  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) =>
      Math.abs(gesture.dy) > 12 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderRelease: (_event, gesture) => {
      if (Math.abs(gesture.dy) > 24) flip();
    },
  }), [flip]);

  const rotateX = rotation.interpolate({
    inputRange: [-90, 0, 90],
    outputRange: ['-90deg', '0deg', '90deg'],
  });

  return (
    <View style={styles.boardWrap} pointerEvents="box-none">
      {/* ボード本体・フレーム・脚は画像を使わずコードで描画する。 */}
      <View pointerEvents="none" style={styles.boardStand} />
      <View pointerEvents="none" style={styles.boardFrame} />
      <View
        style={styles.boardSurfaceAnchor}
        {...panResponder.panHandlers}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="ホワイトボード。タップまたは上下にスワイプして裏返す"
          onPress={flip}
          disabled={isAnimating}
          style={styles.boardTouchArea}
        >
          <Animated.View
            style={[
              styles.boardSurface,
              { transform: [{ perspective: 700 }, { rotateX }] },
            ]}
          >
            {showBack ? (
              <>
                <Text style={styles.boardTitle}>いつでもタスク</Text>
                <View style={styles.boardDivider} />
                {['書類の整理', '備品の確認', 'アイデアをまとめる'].map((task, index) => (
                  <View style={styles.boardTaskRow} key={task}>
                    <View style={styles.taskDot} />
                    <Text style={styles.boardTask}>{task}</Text>
                    <Text style={styles.taskDate}>{['12/12', '12/15', '12/18'][index]}</Text>
                  </View>
                ))}
                <Text style={styles.boardHint}>タップして表に戻る</Text>
              </>
            ) : (
              <>
                <Text style={styles.boardTitle}>今日の予定</Text>
                <Text style={styles.boardSchedule}>10:00　チームミーティング</Text>
                <Text style={styles.boardSchedule}>14:00　企画の確認</Text>
                <View style={styles.boardDivider} />
                <Text style={styles.boardTitle}>今日のタスク</Text>
                {['メールを確認する', '資料を仕上げる', '明日の準備'].map(task => (
                  <View style={styles.boardTaskRow} key={task}>
                    <View style={styles.taskCheck} />
                    <Text style={styles.boardTask}>{task}</Text>
                  </View>
                ))}
                <Text style={styles.boardHint}>タップして裏返す</Text>
              </>
            )}
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

// 重なり順：統合背景（椅子を含む）→社員→机。モニターとホワイトボードは前面に配置。
function OfficeScene({ width }: { width: number }) {
  return (
    <View style={styles.officeFrame}>
      {/* 先に社員を全員描画。椅子は統合背景に含まれるため個別画像を置かない。 */}
      {DESKS.map((desk, index) => {
        const character = desk.staff === null ? null : STAFF[desk.staff];
        if (!character) return null;
        return (
          <View
            key={desk.id}
            style={[
              styles.staffSeat,
              {
                left: desk.staffLeft,
                top: desk.staffTop,
                transform: [{ scale: desk.scale }],
              },
            ]}
          >
            <StaffCharacter
              id={character.id}
              index={index}
              color={character.color}
              label={character.label}
              size={width * (desk.scale > 1 ? 0.092 : 0.082)}
              tapLine={character.tap}
              pinchLine={character.pinch}
              calm={false}
              resting={false}
              registerTouch={() => false}
            />
          </View>
        );
      })}

      {/* 社員の手前に机をまとめて描画する。 */}
      {DESKS.map(desk => (
        <View
          key={desk.id}
          style={[
            styles.deskCrop,
            {
              left: desk.left,
              top: desk.top,
              width: desk.width,
              aspectRatio: 1.48,
              transform: [{ scale: desk.scale }],
            },
          ]}
        >
          <Image source={deskSource[desk.kind]} resizeMode="cover" style={styles.deskImage} />
        </View>
      ))}

      {/* モニター内に秘書の案内・通知・設定をまとめる。 */}
      <View style={styles.monitor}>
        <View pointerEvents="none" style={styles.monitorFrame} />
        <View style={styles.monitorScreen}>
          <Text style={styles.monitorSecretaryName}>秘書</Text>
          <Text style={styles.monitorMessage}>おはようございます。本日の予定を確認いたしましょう。</Text>
          <View style={styles.monitorActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="お知らせ"
              style={styles.monitorAction}
              onPress={() => Alert.alert('お知らせ', '新しいお知らせはありません。')}
            >
              <Text style={styles.monitorActionIcon}>♢</Text>
              <Text style={styles.monitorActionLabel}>お知らせ</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="設定"
              style={styles.monitorAction}
              onPress={() => Alert.alert('設定', '設定画面はこれから作成します。')}
            >
              <Text style={styles.monitorActionIcon}>⚙</Text>
              <Text style={styles.monitorActionLabel}>設定</Text>
            </Pressable>
          </View>
        </View>
      </View>
      <Whiteboard />
      <View style={styles.seatCounter}>
        <Text style={styles.seatCounterText}>社員 4 / 6</Text>
      </View>
    </View>
  );
}

function BottomNavigation() {
  const items = [
    { label: 'ホーム', icon: '⌂', active: true },
    { label: 'カレンダー', icon: '▦', active: false },
    { label: '記録', icon: '+', active: false, primary: true },
    { label: '社員', icon: '♧', active: false },
    { label: 'あしあと', icon: '⋯', active: false },
  ];
  return (
    <View style={styles.bottomNav}>
      {items.map(item => (
        <View key={item.label} style={styles.navItem}>
          <View style={[styles.navIcon, item.primary && styles.navPrimary, item.active && styles.navActive]}>
            {item.primary ? <View pointerEvents="none" style={styles.navPrimaryHighlight} /> : null}
            <Text style={[styles.navIconText, item.primary && styles.navPrimaryText]}>{item.icon}</Text>
          </View>
          <Text style={[styles.navLabel, item.active && styles.navLabelActive]}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.screen}>
        {/* 部屋・棚・植物を含む統合背景は画面全体に1枚だけ敷く。 */}
        <Image
          source={require('@/assets/images/背景（いす）.png')}
          resizeMode="contain"
          style={styles.fullScreenBackground}
        />
        <Header />
        <View style={styles.main}>
          <OfficeScene width={width} />
        </View>
        <BottomNavigation />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.cream,
  },
  // 背景は画面全体を覆い、ヘッダーやオフィスの背面に固定する。
  fullScreenBackground: {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
},
  header: {
    minHeight: 62,
    paddingHorizontal: 20,
    paddingTop: 5,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerEyebrow: {
    color: '#76623B',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 2,
  },
  dateText: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 3,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
  },
  main: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: 12,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 5,
    paddingBottom: 6,
    minHeight: 58,
  },
  greetingAvatar: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: COLORS.lavender,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingAvatarFace: {
    fontSize: 15,
    letterSpacing: 2,
    color: COLORS.ink,
    marginTop: -5,
  },
  greetingBubble: {
    flex: 1,
    backgroundColor: COLORS.paper,
    borderWidth: 1.3,
    borderColor: COLORS.line,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  greetingName: {
    fontSize: 10,
    fontWeight: '800',
    color: '#78618F',
    marginBottom: 1,
  },
  greetingText: {
    color: COLORS.ink,
    fontSize: 11,
    lineHeight: 16,
  },
  officeFrame: {
    flex: 1,
    minHeight: 0,
    position: 'relative',
    overflow: 'hidden',
    marginTop: 1,
  },
  // 椅子を机の奥側に置き、机の画像で椅子の下部を隠す。
  chair: {
    position: 'absolute',
    zIndex: 5,
  },
  staffSeat: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
  },
  deskCrop: {
    position: 'absolute',
    zIndex: 3,
    overflow: 'hidden',
  },
  deskImage: {
    width: '100%',
    height: '100%',
  },
  // モニターは中央の手前側デスクに1台だけ置き、机より前面に表示する。
  // モニター全体を少し小さくし、画面内の文字領域を独立して配置する。
  monitor: {
    position: 'absolute',
    left: '19%',
    top: '1%',
    width: '62%',
    aspectRatio: 2.65,
    zIndex: 5,
  },
  monitorFrame: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#343B42',
    borderColor: '#20262B',
    borderWidth: 5,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  // モニター枠の内側に合わせて秘書のメッセージを重ねる。
  monitorScreen: {
    position: 'absolute',
    left: '5%',
    right: '5%',
    top: '15%',
    bottom: '15%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  monitorSecretaryName: {
    color: '#3E5368',
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
  },
  monitorMessage: {
    color: '#263746',
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  monitorActions: {
    position: 'absolute',
    right: 2,
    top: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  monitorAction: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 25,
  },
  monitorActionIcon: {
    color: '#3E5368',
    fontSize: 14,
    fontWeight: '800',
    lineHeight: 15,
  },
  monitorActionLabel: {
    color: '#3E5368',
    fontSize: 6,
    lineHeight: 8,
  },
  boardWrap: {
    position: 'absolute',
    zIndex: 8,
    width: '66%',
    height: '36%',
    left: '17%',
    top: '25%',
    alignItems: 'center',
  },
  boardStand: {
    position: 'absolute',
    width: '8%',
    height: '28%',
    left: '46%',
    bottom: '0%',
    backgroundColor: '#A9A9A5',
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#656A6A',
  },
  boardFrame: {
    position: 'absolute',
    width: '100%',
    height: '70%',
    top: '5%',
    backgroundColor: '#D7D9D5',
    borderColor: '#626A6B',
    borderWidth: 3,
    borderRadius: 7,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
  },
  boardSurfaceAnchor: {
    position: 'absolute',
    width: '82%',
    height: '54%',
    top: '10%',
    left: '9%',
  },
  boardTouchArea: {
    flex: 1,
  },
  boardSurface: {
    flex: 1,
    backgroundColor: '#FFFEFC',
    borderColor: '#6F7779',
    borderWidth: 1.5,
    borderRadius: 3,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backfaceVisibility: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  boardTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.ink,
    marginBottom: 4,
  },
  boardSchedule: {
    fontSize: 9,
    color: COLORS.ink,
    lineHeight: 15,
  },
  boardDivider: {
    height: 1,
    backgroundColor: '#D9D4C8',
    marginVertical: 4,
  },
  boardTaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 15,
    gap: 6,
  },
  boardTask: {
    color: COLORS.ink,
    fontSize: 9,
    flex: 1,
  },
  taskDate: {
    fontSize: 7,
    color: '#76623B',
  },
  taskDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.peach,
  },
  taskCheck: {
    width: 7,
    height: 7,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 1,
  },
  boardHint: {
    fontSize: 6,
    color: '#8A8172',
    textAlign: 'right',
    marginTop: 'auto',
  },
  seatCounter: {
    position: 'absolute',
    right: 5,
    bottom: 6,
    zIndex: 9,
    backgroundColor: 'rgba(255,249,233,0.9)',
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  seatCounterText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.ink,
  },
  bottomNav: {
    minHeight: 66,
    paddingTop: 6,
    paddingBottom: 3,
    borderTopWidth: 1.2,
    borderTopColor: COLORS.line,
    backgroundColor: '#FFFDF6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  navIcon: {
    width: 31,
    height: 29,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navActive: {
    backgroundColor: '#FCE9A4',
  },
  navPrimary: {
    width: 48,
    height: 48,
    marginTop: -17,
    borderRadius: 24,
    backgroundColor: '#FFD84F',
    borderWidth: 1.5,
    borderTopColor: '#FFF2A8',
    borderLeftColor: '#FFF2A8',
    borderRightColor: '#D49B18',
    borderBottomColor: '#B77D0C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5B00',
    shadowOpacity: 0.28,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  // ボタン上部の淡いハイライトで、柔らかい樹脂のような質感を表現する。
  navPrimaryHighlight: {
    position: 'absolute',
    top: 4,
    left: 7,
    right: 7,
    height: 13,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.42)',
  },
  navIconText: {
    color: COLORS.ink,
    fontSize: 21,
    lineHeight: 25,
    fontWeight: '600',
  },
  navPrimaryText: {
    fontSize: 27,
    lineHeight: 30,
  },
  navLabel: {
    color: '#625D53',
    fontSize: 9,
    fontWeight: '500',
  },
  navLabelActive: {
    color: COLORS.ink,
    fontWeight: '800',
  },
});
