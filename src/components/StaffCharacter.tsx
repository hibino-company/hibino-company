// 社員キャラクター（仮の描画版）。Expo Goでも動く。
// Rive版へ切り替える場合は、Riveの依存関係とstaff.rivを用意してから差し替える。
// 画面側との約束（props）は、どちらの版でも同じ。
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';

export type StaffCharacterProps = {
  id: string;
  index: number;
  color: string;
  label: string;
  size: number;
  tapLine: string;
  pinchLine: string;
  calm: boolean;
  resting: boolean;
  registerTouch: () => boolean;
};

const INK = '#000000';

export default function StaffCharacter({
  index,
  color,
  label,
  size,
  tapLine,
  pinchLine,
  calm,
  resting,
  registerTouch,
}: StaffCharacterProps) {
  const [sx] = useState(() => new Animated.Value(1));
  const [sy] = useState(() => new Animated.Value(1));
  const [ty] = useState(() => new Animated.Value(0));
  const [breath] = useState(() => new Animated.Value(0));
  const [blink] = useState(() => new Animated.Value(1));
  const [line, setLine] = useState<string | null>(null);
  const pinched = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (calm) {
      breath.setValue(0);
      return;
    }
    const loop = Animated.sequence([
      Animated.delay(index * 500),
      Animated.loop(
        Animated.sequence([
          Animated.timing(breath, { toValue: -3, duration: 1500, useNativeDriver: true }),
          Animated.timing(breath, { toValue: 0, duration: 1500, useNativeDriver: true }),
        ]),
      ),
    ]);
    loop.start();
    return () => loop.stop();
  }, [calm, index, breath]);

  useEffect(() => {
    const blinkLoop = Animated.loop(Animated.sequence([
      Animated.delay(2600 + index * 350),
      Animated.timing(blink, { toValue: 0.08, duration: 90, useNativeDriver: true }),
      Animated.timing(blink, { toValue: 1, duration: 110, useNativeDriver: true }),
    ]));
    blinkLoop.start();
    return () => blinkLoop.stop();
  }, [blink, index]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const speak = (message: string) => {
    setLine(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setLine(null), 1500);
  };

  const to = (value: Animated.Value, toValue: number, duration: number) =>
    Animated.timing(value, { toValue, duration, useNativeDriver: true });

  const squish = () => Animated.sequence([
    Animated.parallel([to(sx, 1.18, 110), to(sy, 0.78, 110)]),
    Animated.parallel([to(sx, 0.94, 110), to(sy, 1.1, 110)]),
    Animated.parallel([to(sx, 1, 120), to(sy, 1, 120)]),
  ]).start();

  const hold = () =>
    Animated.parallel([to(sx, 0.85, 150), to(sy, 1.3, 150)]).start();

  const bounce = () => Animated.sequence([
    Animated.parallel([to(ty, -22, 150), to(sx, 0.9, 150), to(sy, 1.12, 150)]),
    Animated.parallel([to(ty, 0, 150), to(sx, 1.12, 150), to(sy, 0.86, 150)]),
    Animated.parallel([to(sx, 1, 150), to(sy, 1, 150)]),
  ]).start();

  const reset = () =>
    Animated.parallel([to(sx, 1, 100), to(sy, 1, 100)]).start();

  const onPress = () => {
    if (registerTouch()) {
      speak('ちょっと休憩したいな…');
      return;
    }
    if (!calm) squish();
    speak(tapLine);
  };

  const onLongPress = () => {
    pinched.current = true;
    if (!resting && !calm) hold();
  };

  const onPressOut = () => {
    if (!pinched.current) return;
    pinched.current = false;
    if (registerTouch()) {
      reset();
      speak('ちょっと休憩したいな…');
      return;
    }
    if (!calm) bounce();
    else reset();
    speak(pinchLine);
  };

  const eye = {
    position: 'absolute' as const,
    top: size * 0.42,
    width: size * 0.09,
    height: size * 0.12,
    borderRadius: size,
    backgroundColor: INK,
  };

  return (
    <View style={{ alignItems: 'center' }}>
      {line ? (
        <View style={st.speech}>
          <Text style={st.speechText}>{line}</Text>
        </View>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}の社員。タップでぷにっ、長押しでつまむ`}
        delayLongPress={450}
        onPress={onPress}
        onLongPress={onLongPress}
        onPressOut={onPressOut}
        hitSlop={8}
      >
        <Animated.View
          style={{
            transform: [
              { translateY: Animated.add(breath, ty) },
              { scaleX: sx },
              { scaleY: sy },
            ],
          }}
        >
          <View
            style={{
              width: size,
              height: size * 0.95,
              backgroundColor: color,
              borderTopLeftRadius: size / 2,
              borderTopRightRadius: size / 2,
              borderBottomLeftRadius: size * 0.42,
              borderBottomRightRadius: size * 0.42,
              transform: resting ? [{ scaleY: 0.9 }] : undefined,
            }}
          >
            <Animated.View style={[eye, { left: size * 0.3, transform: [{ scaleY: blink }] }]} />
            <Animated.View style={[eye, { right: size * 0.3, transform: [{ scaleY: blink }] }]} />
          </View>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  speech: {
    position: 'absolute',
    bottom: '100%',
    backgroundColor: '#FFF9E9',
    borderWidth: 1.5,
    borderColor: '#222222',
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    zIndex: 9,
    minWidth: 90,
  },
  speechText: { color: INK, fontSize: 12, textAlign: 'center' },
});
