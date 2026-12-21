import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Easing,
  Image,
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StaffCharacter from '@/components/StaffCharacter';
import { useFocusEffect, useRouter } from 'expo-router';
import { useLocalDateKey } from '@/hooks/use-local-date';
import type { Schedule } from '@/types/schedule';
import type { Task } from '@/types/task';
import { getSchedulesByDate } from '@/lib/database/schedules';
import { getAllTasks, getTasksByDate, setTaskCompleted } from '@/lib/database/tasks';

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

// 机と椅子は奥・手前ともに横3席ずつ、合計6席で配置する。
const STAFF_SEATS = [
  { id: 'back-1', staffLeft: '25%', staffTop: '73%', scale: 1.5, staff: 0 },
  { id: 'back-2', staffLeft: '47%', staffTop: '73%', scale: 1.5, staff: 1 },
  { id: 'back-3', staffLeft: '77%', staffTop: '73%', scale: 1.5, staff: null },
  { id: 'front-1', staffLeft: '12%', staffTop: '83%', scale: 1.6, staff: 2 },
  { id: 'front-2', staffLeft: '49%', staffTop: '83%', scale: 1.6, staff: 3 },
  { id: 'front-3', staffLeft: '77%', staffTop: '83%', scale: 1.6, staff: null },
] as const;

const STAFF = [
  { id: 'secretary', label: '秘書', color: COLORS.lavender, tap: '本日もよろしくお願いいたします。', pinch: '少しびっくりしました。' },
  { id: 'staff-2', label: '社員', color: '#F3D6B9', tap: 'お仕事中です。', pinch: 'わっ、びっくり！' },
  { id: 'staff-3', label: '社員', color: '#D8E8F4', tap: '順調に進んでいます。', pinch: 'むにゅっ。' },
  { id: 'staff-4', label: '社員', color: '#E9D7A8', tap: '今日もがんばります。', pinch: 'びっくりしました。' },
];

function formatJapaneseDate(date: Date) {
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(date);
}

function StickyTask({ task, index, onRemove, trashRef }: {
  task: Task;
  index: number;
  onRemove: () => void;
  trashRef: React.RefObject<React.ElementRef<typeof View> | null>;
}) {
  const noteRef = useRef<React.ElementRef<typeof Animated.View>>(null);
  const [drag] = useState(() => new Animated.ValueXY());
  const [scaleX] = useState(() => new Animated.Value(1));
  const [scaleY] = useState(() => new Animated.Value(1));
  const [opacity] = useState(() => new Animated.Value(1));
  const [rotation] = useState(() => new Animated.Value(0));
  const [isRemoving, setIsRemoving] = useState(false);
  const [pendingRemoval, setPendingRemoval] = useState<{ x: number; y: number } | null>(null);

  const animateIntoTrash = useCallback((startX = 0, startY = 0) => {

    // 画面上の付箋とゴミ箱の中心を測り、付箋ごとの移動距離を求める。
    const animateToTrash = (targetX: number, targetY: number) => {
      Animated.sequence([
        Animated.parallel([
          Animated.timing(drag, { toValue: { x: startX, y: startY - 12 }, duration: 100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(scaleX, { toValue: 1.08, duration: 100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(scaleY, { toValue: 0.88, duration: 100, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(rotation, { toValue: 0.7, duration: 100, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(scaleX, { toValue: 0.62, duration: 150, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(scaleY, { toValue: 0.38, duration: 150, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(rotation, { toValue: 2.2, duration: 150, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(drag, { toValue: { x: targetX, y: targetY }, duration: 430, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
          Animated.timing(scaleX, { toValue: 0.04, duration: 430, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
          Animated.timing(scaleY, { toValue: 0.04, duration: 430, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
          Animated.timing(rotation, { toValue: 5, duration: 430, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
          Animated.sequence([
            Animated.delay(220),
            Animated.timing(opacity, { toValue: 0, duration: 210, easing: Easing.in(Easing.quad), useNativeDriver: true }),
          ]),
        ]),
      ]).start(({ finished }) => {
        if (finished) onRemove();
      });
    };

    if (!noteRef.current || !trashRef.current) {
      animateToTrash(startX + 145, startY + 250);
      return;
    }
    noteRef.current.measureInWindow((noteX, noteY, noteWidth, noteHeight) => {
      trashRef.current?.measureInWindow((trashX, trashY, trashWidth, trashHeight) => {
        const targetX = trashX + trashWidth / 2 - (noteX + noteWidth / 2) + startX;
        const targetY = trashY + trashHeight / 2 - (noteY + noteHeight / 2) + startY;
        animateToTrash(targetX, targetY);
      });
    });
  }, [drag, onRemove, opacity, rotation, scaleX, scaleY, trashRef]);

  const handlePanMove = useCallback((_event: unknown, gesture: { dx: number; dy: number }) => {
    if (!isRemoving) drag.setValue({ x: gesture.dx, y: gesture.dy });
  }, [drag, isRemoving]);

  const handlePanRelease = useCallback((_event: unknown, gesture: { dx: number; dy: number }) => {
    if (isRemoving) return;
    if (gesture.dy > 24 && gesture.dx > -55) {
      setIsRemoving(true);
      setPendingRemoval({ x: gesture.dx, y: gesture.dy });
    } else {
      Animated.spring(drag, {
        toValue: { x: 0, y: 0 },
        useNativeDriver: true,
        speed: 22,
        bounciness: 5,
      }).start();
    }
  }, [drag, isRemoving]);

  useEffect(() => {
    if (pendingRemoval) animateIntoTrash(pendingRemoval.x, pendingRemoval.y);
  }, [animateIntoTrash, pendingRemoval]);

  const responder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) =>
      Math.abs(gesture.dx) + Math.abs(gesture.dy) > 8,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: handlePanMove,
    onPanResponderRelease: handlePanRelease,
  }), [handlePanMove, handlePanRelease]);

  const rotate = rotation.interpolate({
    inputRange: [0, 1, 2, 4],
    outputRange: ['0deg', '-12deg', '18deg', '75deg'],
  });
  const noteStyle = [
    styles.boardStickyNote1,
    styles.boardStickyNote2,
    styles.boardStickyNote3,
    styles.boardStickyNote4,
  ][index % 4];
  const pinStyle = [
    styles.boardStickyPin1,
    styles.boardStickyPin2,
    styles.boardStickyPin3,
    styles.boardStickyPin4,
  ][index % 4];

  return (
    <Animated.View
      ref={noteRef}
      {...responder.panHandlers}
      style={[
        { flex: 1 },
        {
          opacity,
          transform: [
            ...drag.getTranslateTransform(),
            { perspective: 500 },
            { rotate },
            { scaleX },
            { scaleY },
          ],
        },
      ]}
    >
      <Pressable
        onPress={(event) => {
          event.stopPropagation();
          if (!isRemoving) {
            setIsRemoving(true);
            animateIntoTrash();
          }
        }}
        style={[
          styles.boardStickyNote,
          noteStyle,
          { backgroundColor: task.category === 'housework' ? '#FFE7A3' : '#DCEBFF' },
        ]}
      >
        <View
          style={[
            styles.boardStickyPin,
            pinStyle,
            { backgroundColor: task.category === 'housework' ? '#D9A928' : '#6D9BD0' },
          ]}
        />
        <Text style={styles.boardTask}>{task.title}</Text>
        <Text style={styles.taskDate}>{task.category === 'housework' ? '家事' : 'その他'}</Text>
        <View style={styles.boardStickyFold} />
      </Pressable>
    </Animated.View>
  );
}

// ホワイトボードの表示内容と表裏切り替えを管理する。支柱・脚は固定してボード面だけ回転させる。
function Whiteboard({ dateKey }: { dateKey: string }) {
  const [showBack, setShowBack] = useState(false);
  const [todayTasks, setTodayTasks] = useState<Task[]>([]);
  const [anytimeTasks, setAnytimeTasks] = useState<Task[]>([]);
  const [todaySchedules, setTodaySchedules] = useState<Schedule[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const trashRef = useRef<React.ElementRef<typeof View>>(null);
  const [rotation] = useState(() => new Animated.Value(0));

  const loadBoardTasks = useCallback(async () => {
    try {
      const todayString = dateKey;
      const [todayItems, allItems, scheduleItems] = await Promise.all([
        getTasksByDate(todayString),
        getAllTasks(),
        getSchedulesByDate(todayString),
      ]);
      setTodayTasks(todayItems.slice(0, 5));
      setAnytimeTasks(
        allItems.filter(task => !task.isCompleted && (task.dueDate === null || task.dueDate > todayString)),
      );
      setTodaySchedules(scheduleItems);
    } catch {
      Alert.alert('読み込みエラー', 'ホワイトボードのタスクを読み込めませんでした。');
    }
  }, [dateKey]);

  useFocusEffect(useCallback(() => {
    loadBoardTasks();
  }, [loadBoardTasks]));
  const flip = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    Animated.timing(rotation, { toValue: 90, duration: 180, useNativeDriver: true }).start(({ finished }) => {
      if (!finished) { setIsAnimating(false); rotation.setValue(0); return; }
      setShowBack(value => !value);
      rotation.setValue(-90);
      Animated.timing(rotation, { toValue: 0, duration: 180, useNativeDriver: true }).start(() => setIsAnimating(false));
    });
  }, [isAnimating, rotation]);
  const panResponder = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => Math.abs(gesture.dy) > 12 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
    onPanResponderRelease: (_event, gesture) => { if (Math.abs(gesture.dy) > 24) flip(); },
  }), [flip]);
  const rotateX = rotation.interpolate({ inputRange: [-90, 0, 90], outputRange: ['-90deg', '0deg', '90deg'] });
  const tasks = showBack ? anytimeTasks : todayTasks;
  const removeTask = async (task: Task) => {
    try {
      // ゴミ箱に入れたタスクは削除せず、完了履歴として保存する。
      await setTaskCompleted(task.id, true);
      await loadBoardTasks();
    } catch {
      Alert.alert('更新エラー', 'タスクを完了にできませんでした。');
    }
  };
  return (
    <View style={styles.boardWrap} pointerEvents="box-none">
      <View style={styles.boardSurfaceAnchor} {...panResponder.panHandlers}>
        <Pressable accessibilityRole="button" accessibilityLabel="ホワイトボード。タップまたは上下にスワイプして裏返す" onPress={flip} disabled={isAnimating} style={styles.boardTouchArea}>
          <Animated.View style={[styles.boardSurface, { transform: [{ perspective: 700 }, { rotateX }] }]}>
            <View style={styles.boardHeadingRow}>
              <View style={styles.boardCalendarIcon}><Text style={styles.boardCalendarGlyph}>{showBack ? '＋' : '▦'}</Text></View>
              <Text style={styles.boardTitle}>{showBack ? 'タスク一覧' : '今日のスケジュール'}</Text>
            </View>
            {!showBack && (
              <View style={styles.boardScheduleList}>
                {todaySchedules.length === 0 ? (
                  <Text style={styles.boardEmpty}>今日の予定はまだありません</Text>
                ) : todaySchedules.map(schedule => (
                  <View key={schedule.id} style={styles.boardScheduleRow}>
                    <Text style={styles.boardScheduleTime}>{schedule.startTime ?? '時間未設定'}</Text>
                    <Text style={styles.boardSchedule}>{schedule.title}</Text>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.boardDivider} />
            <View style={styles.boardTaskHeading}>
              <View style={styles.boardCheckIcon}><Text style={styles.boardCheckGlyph}>✓</Text></View>
              <Text style={styles.boardTitle}>{showBack ? '期限なし・今後のタスク' : '今日のタスク'}</Text>
            </View>
            <View style={styles.boardStickyNotesRow}>
              {tasks.length === 0 ? (
                <Text style={styles.boardEmpty}>タスクはまだありません</Text>
              ) : tasks.map((task, index) => (
                <StickyTask
                  key={task.id}
                  task={task}
                  index={index}
                  trashRef={trashRef}
                  onRemove={() => { void removeTask(task); }}
                />
              ))}
            </View>
            <Text style={styles.boardHint}>付箋をゴミ箱に入れると完了</Text>
          </Animated.View>
        </Pressable>
      </View>
      <View ref={trashRef} collapsable={false} pointerEvents="none" style={styles.boardTrash}>
        <Text style={styles.boardTrashGlyph}>🗑️</Text>
      </View>
    </View>
  );
}
// 奥・手前の社員を別レイヤーとして描画する。
function OfficeStaffLayer({ width, row }: { width: number; row: 'back' | 'front' }) {
  return (
    <View style={styles.officeFrame}>
      {STAFF_SEATS.map((desk, index) => {
        if (!desk.id.startsWith(`${row}-`)) return null;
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

    </View>
  );
}

// モニターとホワイトボードは、すべての家具画像より手前に配置する。
function OfficeForeground({ dateKey }: { dateKey: string }) {
  const router = useRouter();
  // dateKey は端末ローカル日付。フックの更新に合わせて表示も0時に切り替わる。
  const today = formatJapaneseDate(new Date(`${dateKey}T00:00:00`));
  return (
    <View style={styles.officeFrame}>
      {/* モニター内に秘書の案内・通知・設定をまとめる。 */}
      <View style={styles.monitor}>
        <View pointerEvents="none" style={styles.monitorFrame} />
        <View style={styles.monitorScreen}>
          {/* 上段：秘書のアイコンと挨拶を、吹き出し形式で表示する。 */}
          <View style={styles.monitorGreetingRow}>
            <View style={styles.monitorSecretaryAvatar}>
              <Text style={styles.monitorAvatarFace}>••</Text>
              <View style={styles.monitorAvatarMouth} />
            </View>
            <View style={styles.monitorGreetingBubble}>
              <Text style={styles.monitorSecretaryName}>秘書</Text>
              <Text style={styles.monitorDate} numberOfLines={1}>{today}</Text>
              <Text style={styles.monitorMessage} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.72}>おはようございます、社長！</Text>
              <Text style={styles.monitorSubMessage} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.72}>本日もよろしくお願いいたします。</Text>
            </View>
          </View>

          {/* 下段：お知らせを既存のアプリカラーで4つの丸いアイコンにまとめる。 */}
          <View style={styles.monitorNoticeRow}>
            <Text style={styles.monitorNoticeTitle}>お知らせ</Text>
            <View style={[styles.monitorNoticeIcon, styles.monitorNoticeLavender]}>
              <Text style={styles.monitorNoticeFace}>••</Text>
            </View>
            <View style={[styles.monitorNoticeIcon, styles.monitorNoticePeach]}>
              <Text style={styles.monitorNoticeFace}>••</Text>
            </View>
            <View style={[styles.monitorNoticeIcon, styles.monitorNoticeHoney]}>
              <Text style={styles.monitorNoticeFace}>••</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="未読のお知らせ2件"
              style={[styles.monitorNoticeIcon, styles.monitorNoticePaper]}
              onPress={() => Alert.alert('お知らせ', '未読のお知らせが2件あります。')}
            >
              <Text style={styles.monitorNoticeFace}>••</Text>
              <View style={styles.monitorNoticeBadge}>
                <Text style={styles.monitorNoticeBadgeText}>2</Text>
              </View>
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="設定"
            style={styles.monitorSettingsButton}
            onPress={() => router.push('/settings')}
          >
            <Text style={styles.monitorSettingsGlyph}>⚙</Text>
          </Pressable>
        </View>
      </View>
      <Whiteboard dateKey={dateKey} />
      <View style={styles.seatCounter}>
        <Text style={styles.seatCounterText}>社員 4 / 6</Text>
      </View>
    </View>
  );
}

function BottomNavigation() {
  const router = useRouter();
  const [isAddMenuVisible, setIsAddMenuVisible] = useState(false);
  const items = [
    { label: 'ホーム', icon: '⌂', route: '/', active: true, primary: false },
    { label: 'カレンダー', icon: '▦', route: '/calendar', active: false, primary: false },
    { label: '記録を追加', icon: '+', route: null, active: false, primary: true },
    { label: '社員', icon: '♧', route: '/staff', active: false, primary: false },
    { label: 'あしあと', icon: '⋯', route: '/footprints', active: false, primary: false },
  ] as const;

  const openRecord = (route: '/calendar?openSchedule=1' | '/records' | '/health') => {
    setIsAddMenuVisible(false);
    router.push(route);
  };

  return (
    <>
      <Modal
        visible={isAddMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsAddMenuVisible(false)}
      >
        <Pressable style={styles.addMenuBackdrop} onPress={() => setIsAddMenuVisible(false)}>
          <Pressable style={styles.addMenuCard} onPress={() => undefined}>
            <View style={styles.addMenuHeader}>
              <View>
                <Text style={styles.addMenuEyebrow}>QUICK ADD</Text>
                <Text style={styles.addMenuTitle}>何を記録しますか？</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="閉じる"
                onPress={() => setIsAddMenuVisible(false)}
                style={styles.addMenuClose}
              >
                <Text style={styles.addMenuCloseText}>×</Text>
              </Pressable>
            </View>
            <Pressable accessibilityRole="button" onPress={() => openRecord('/calendar?openSchedule=1')} style={styles.addMenuOption}>
              <Text style={styles.addMenuOptionIcon}>▦</Text>
              <View style={styles.addMenuOptionText}>
                <Text style={styles.addMenuOptionTitle}>予定</Text>
                <Text style={styles.addMenuOptionDescription}>日時や場所を決めて予定を追加</Text>
              </View>
              <Text style={styles.addMenuArrow}>›</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => openRecord('/records')} style={styles.addMenuOption}>
              <Text style={styles.addMenuOptionIcon}>✓</Text>
              <View style={styles.addMenuOptionText}>
                <Text style={styles.addMenuOptionTitle}>タスク</Text>
                <Text style={styles.addMenuOptionDescription}>やることや期限を登録</Text>
              </View>
              <Text style={styles.addMenuArrow}>›</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={() => openRecord('/health')} style={styles.addMenuOption}>
              <Text style={styles.addMenuOptionIcon}>♡</Text>
              <View style={styles.addMenuOptionText}>
                <Text style={styles.addMenuOptionTitle}>体調・気分</Text>
                <Text style={styles.addMenuOptionDescription}>今日のコンディションを記録</Text>
              </View>
              <Text style={styles.addMenuArrow}>›</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>

      <View style={styles.bottomNav}>
        {items.map(item => (
          <Pressable
            key={item.label}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => item.primary ? setIsAddMenuVisible(true) : item.route && router.push(item.route)}
            style={styles.navItem}
          >
            <View style={[styles.navIcon, item.primary && styles.navPrimary, item.active && styles.navActive]}>
              {item.primary ? <View pointerEvents="none" style={styles.navPrimaryHighlight} /> : null}
              <Text style={[styles.navIconText, item.primary && styles.navPrimaryText]}>{item.icon}</Text>
            </View>
            <Text style={[styles.navLabel, item.active && styles.navLabelActive]}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const dateKey = useLocalDateKey();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.screen}>
        {/* 奥から手前へ：背景 → 奥の椅子 → 奥の社員 → 奥の机 → 手前の椅子 → 手前の社員 → 手前の机。 */}
        <Image
          source={require('@/assets/images/背景.png')}
          resizeMode="cover"
          style={[styles.screenLayerImage, styles.layer1]}
          pointerEvents="none"
        />
        <Image
          source={require('@/assets/images/奥の椅子.png')}
          resizeMode="cover"
          style={[styles.screenLayerImage, styles.layer2]}
          pointerEvents="none"
        />
        <View pointerEvents="box-none" style={styles.backStaffLayer}>
          <OfficeStaffLayer width={width} row="back" />
        </View>
        <Image
          source={require('@/assets/images/奥の机.png')}
          resizeMode="cover"
          style={[styles.screenLayerImage, styles.layer3]}
          pointerEvents="none"
        />
        <Image
          source={require('@/assets/images/手前の椅子.png')}
          resizeMode="cover"
          style={[styles.screenLayerImage, styles.layer4]}
          pointerEvents="none"
        />
        <View pointerEvents="box-none" style={styles.frontStaffLayer}>
          <OfficeStaffLayer width={width} row="front" />
        </View>
        <Image
          source={require('@/assets/images/手前の机.png')}
          resizeMode="cover"
          style={[styles.screenLayerImage, styles.layer6]}
          pointerEvents="none"
        />
        <View pointerEvents="box-none" style={styles.officeForeground}>
          <OfficeForeground dateKey={dateKey} />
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
  // 家具画像はすべて同じ画面全体の領域に配置。余白・paddingなし。
  screenLayerImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  // Androidでも前後関係が崩れないよう、zIndexとelevationを同じ順番にする。
  layer1: { zIndex: 0, elevation: 0 },
  layer2: { zIndex: 1, elevation: 1 },
  layer3: { zIndex: 3, elevation: 3 },
  layer4: { zIndex: 4, elevation: 4 },
  layer6: { zIndex: 6, elevation: 6 },
  backStaffLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 66,
    left: 0,
    zIndex: 2,
    elevation: 2,
  },
  frontStaffLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 66,
    left: 0,
    zIndex: 5,
    elevation: 5,
  },
  officeForeground: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 66,
    left: 0,
    zIndex: 7,
    elevation: 7,
  },
  header: {
    zIndex: 6,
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
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 2,
  },
  dateText: {
    color: COLORS.ink,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 3,
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.97 }],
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
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
    overflow: 'visible',
  },
  staffSeat: {
    position: 'absolute',
    zIndex: 2,
    alignItems: 'center',
  },
  // 机は背景と同じofficeLayerImageスタイルを使う。
  // モニターは中央の手前側デスクに1台だけ置き、机より前面に表示する。
  // モニター全体を少し小さくし、画面内の文字領域を独立して配置する。
  monitor: {
    position: 'absolute',
    left: '9.5%',
    top: '3%',
    width: '80%',
    aspectRatio: 2.4,
    transform: [{ translateY: 3 }],
    zIndex: 5,
  },
  monitorFrame: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#343B42',
    borderColor: '#20262B',
    borderWidth: 1,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },
  // モニター枠の内側に合わせて秘書のメッセージを重ねる。
  monitorScreen: {
    position: 'absolute',
    left: '2%',
    right: '2%',
    top: '6%',
    bottom: '6%',
    backgroundColor: '#FFF9E9',
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    justifyContent: 'center',
  },
  // 設定ボタンをモニター画面の右上に固定する。
  // モニター内は、上に秘書の吹き出し・下にお知らせを置く2段構成。
  monitorGreetingRow: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 0,
  },
  monitorSecretaryAvatar: {
    width: '22%',
    aspectRatio: 1,
    maxHeight: '90%',
    borderRadius: 999,
    backgroundColor: COLORS.lavender,
    borderWidth: 2,
    borderColor: COLORS.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monitorAvatarFace: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 4,
    marginLeft: 4,
  },
  monitorAvatarMouth: {
    width: 13,
    height: 5,
    borderRadius: 2,
    marginTop: 2,
    backgroundColor: '#8E70C8',
  },
  monitorGreetingBubble: {
    flex: 1,
    minWidth: 0,
    backgroundColor: COLORS.paper,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 9,
    paddingVertical: 5,
    justifyContent: 'center',
  },
  monitorSecretaryName: {
    color: '#78618F',
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '800',
  },
  monitorDate: {
    color: '#6F695D',
    fontSize: 10,
    lineHeight: 12,
    fontWeight: '700',
  },
  monitorMessage: {
    color: COLORS.ink,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '800',
    paddingRight: 22,
  },
  monitorSubMessage: {
    color: COLORS.ink,
    fontSize: 12,
    lineHeight: 15,
  },
  monitorNoticeRow: {
    flex: 0.8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
    paddingTop: 3,
  },
  monitorNoticeTitle: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '800',
    marginRight: 2,
  },
  monitorNoticeIcon: {
    width: '13%',
    aspectRatio: 1,
    maxHeight: '95%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34,34,34,0.12)',
  },
  monitorNoticeLavender: {
    backgroundColor: COLORS.lavender,
  },
  monitorNoticePeach: {
    backgroundColor: COLORS.peach,
  },
  monitorNoticeHoney: {
    backgroundColor: COLORS.honey,
  },
  monitorNoticePaper: {
    backgroundColor: COLORS.paper,
  },
  monitorSettingsButton: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 25,
    height: 25,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.honey,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  monitorSettingsGlyph: {
    color: COLORS.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  monitorNoticeFace: {
    color: COLORS.ink,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
    marginLeft: 2,
  },
  monitorNoticeBadge: {
    position: 'absolute',
    right: -3,
    top: -4,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: COLORS.peach,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.paper,
  },
  monitorNoticeBadgeText: {
    color: COLORS.ink,
    fontSize: 8,
    fontWeight: '800',
  },
  // 参考画像に合わせ、予定・タスクを大きく見せるホワイトボード。
  boardWrap: {
    position: 'absolute',
    left: '8.2%',
    top: '25%',
    width: '84%',
    height: '32%',
    zIndex: 8,
    elevation: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardSurfaceAnchor: {
    width: '100%',
    height: '100%',
  },
  boardTouchArea: {
    flex: 1,
    width: '100%',
  },
  boardSurface: {
    flex: 1,
    width: '100%',
    backgroundColor: '#FFF9EF',
    borderColor: '#D8B27A',
    borderWidth: 3,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingTop: 9,
    paddingBottom: 5,
    justifyContent: 'flex-start',
    shadowColor: '#76532F',
    shadowOpacity: 0.16,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
  },
  boardHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 5,
  },
  boardCalendarIcon: {
    width: 30,
    height: 30,
    borderWidth: 2,
    borderColor: '#8A6748',
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardCalendarGlyph: {
    color: '#8A6748',
    fontSize: 20,
    lineHeight: 23,
    fontWeight: '800',
  },
  boardTitle: {
    color: '#79583D',
    fontSize: 20,
    lineHeight: 25,
    fontWeight: '800',
  },
  boardScheduleList: {
    paddingLeft: 38,
    paddingBottom: 5,
  },
  boardScheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    minHeight: 27,
  },
  boardScheduleTime: {
    color: '#8A6748',
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '500',
    minWidth: 76,
  },
  boardSchedule: {
    color: '#79583D',
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '700',
  },
  boardDivider: {
    height: 2,
    backgroundColor: '#EED9B9',
    marginVertical: 5,
  },
  boardTaskHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 5,
  },
  boardCheckIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#A98255',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardCheckGlyph: {
    color: '#FFFFFF',
    fontSize: 22,
    lineHeight: 25,
    fontWeight: '800',
  },
  boardStickyNotesRow: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: 7,
    paddingTop: 3,
  },
  boardEmpty: { color: '#9A846C', fontSize: 11, textAlign: 'center', alignSelf: 'center' },
  boardStickyNote: {
    flex: 1,
    minWidth: 0,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 17,
    paddingHorizontal: 3,
    paddingBottom: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(105,76,45,0.38)',
    borderBottomRightRadius: 13,
    borderRadius: 3,
    shadowColor: '#795B37',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 1, height: 2 },
    elevation: 2,
  },
  boardStickyNote1: {
    backgroundColor: '#F5E3A7',
    transform: [{ rotate: '-1deg' }],
  },
  boardStickyNote2: {
    backgroundColor: '#F4E58D',
    transform: [{ rotate: '0.6deg' }],
  },
  boardStickyNote3: {
    backgroundColor: '#EBC9B7',
    transform: [{ rotate: '-0.5deg' }],
  },
  boardStickyNote4: {
    backgroundColor: '#DCE4B7',
    transform: [{ rotate: '0.8deg' }],
  },
  boardTrash: {
    position: 'absolute',
    right: 5,
    bottom: -165,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
    elevation: 5,
  },
  boardTrashGlyph: { fontSize: 25 },
  boardStickyPin: {
    position: 'absolute',
    top: 3,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'rgba(90,65,40,0.4)',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 1 },
  },
  boardStickyPin1: { backgroundColor: '#D99A70' },
  boardStickyPin2: { backgroundColor: '#E8CB70' },
  boardStickyPin3: { backgroundColor: '#9CB3C5' },
  boardStickyPin4: { backgroundColor: '#A8BD83' },
  boardStickyFold: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 13,
    height: 13,
    backgroundColor: 'rgba(255,255,255,0.48)',
    borderTopLeftRadius: 9,
    borderLeftWidth: 1,
    borderTopWidth: 1,
    borderColor: 'rgba(105,76,45,0.25)',
  },
  boardTask: {
    color: '#574532',
    fontSize: 13,
    lineHeight: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  taskDate: {
    color: '#76623B',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 3,
  },
  boardHint: {
    color: '#9A846C',
    fontSize: 8,
    textAlign: 'right',
    marginTop: 2,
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
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.ink,
  },
  addMenuBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 82,
    backgroundColor: 'rgba(25, 22, 16, 0.28)',
  },
  addMenuCard: {
    backgroundColor: '#FFFEF8',
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E8DFCE',
    shadowColor: '#5C4A24',
    shadowOpacity: 0.16,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  addMenuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  addMenuEyebrow: {
    color: '#9A8248',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.8,
  },
  addMenuTitle: {
    color: COLORS.ink,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 3,
  },
  addMenuClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5EFDF',
  },
  addMenuCloseText: {
    color: COLORS.ink,
    fontSize: 24,
    lineHeight: 27,
  },
  addMenuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 68,
    paddingHorizontal: 12,
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EFE6D4',
    backgroundColor: '#FFFCF4',
  },
  addMenuOptionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    textAlign: 'center',
    textAlignVertical: 'center',
    overflow: 'hidden',
    backgroundColor: '#FFE9A6',
    color: '#66501A',
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 40,
    marginRight: 12,
  },
  addMenuOptionText: {
    flex: 1,
  },
  addMenuOptionTitle: {
    color: COLORS.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  addMenuOptionDescription: {
    color: '#817766',
    fontSize: 11,
    marginTop: 3,
  },
  addMenuArrow: {
    color: '#9A8248',
    fontSize: 25,
    marginLeft: 8,
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
    elevation: 100,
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
    fontSize: 13,
    fontWeight: '500',
  },
  navLabelActive: {
    color: COLORS.ink,
    fontWeight: '800',
  },
});
