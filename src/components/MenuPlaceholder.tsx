import React from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

type MenuPlaceholderProps = {
  title: string;
  description: string;
};

export default function MenuPlaceholder({ title, description }: MenuPlaceholderProps) {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>HIBINO COMPANY</Text>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <Text style={styles.note}>この画面は準備中です。これから機能を一つずつ実装します。</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
          style={styles.homeButton}
        >
          <Text style={styles.homeButtonText}>ホームに戻る</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9E9',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  eyebrow: {
    color: '#8A7440',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
  },
  title: {
    color: '#222222',
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 14,
  },
  description: {
    color: '#333333',
    fontSize: 16,
    lineHeight: 26,
  },
  note: {
    color: '#777064',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 24,
  },
  homeButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFDA55',
    borderRadius: 12,
    marginTop: 28,
    paddingHorizontal: 20,
    paddingVertical: 13,
  },
  homeButtonText: {
    color: '#222222',
    fontSize: 15,
    fontWeight: '700',
  },
});
