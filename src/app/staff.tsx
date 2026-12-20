import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

// 社員一覧に表示する、MVPで登場する社員の基本情報。
// 役割や性格は docs/characters.md の設定をもとにしている。
const STAFF_MEMBERS = [
  {
    id: 'secretary',
    name: '秘書',
    department: '特別職',
    role: '社長のサポート',
    description: '予定やタスクを整理し、会社全体のことを把握して社長を支えます。',
    color: '#DCCAF0',
    accent: '#8062A6',
    firstPerson: 'わたくし',
  },
  {
    id: 'health',
    name: '体調係',
    department: 'からだ部',
    role: '体調の記録・振り返り',
    description: '体調の小さな変化に気づき、無理のない記録をサポートします。',
    color: '#D8ECF8',
    accent: '#4F8EAE',
    firstPerson: 'ボク',
  },
  {
    id: 'mood',
    name: '気分係',
    department: 'からだ部',
    role: '気分の記録・振り返り',
    description: '気持ちに寄り添いながら、日々の気分を振り返るお手伝いをします。',
    color: '#DDF0E2',
    accent: '#548B68',
    firstPerson: 'ボク',
  },
];

export default function StaffScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>HIBINO COMPANY</Text>
          <Text style={styles.title}>社員一覧</Text>
          <Text style={styles.subtitle}>一緒に会社を支える仲間たち</Text>
        </View>

        <View style={styles.summary}>
          <Text style={styles.summaryNumber}>{STAFF_MEMBERS.length}</Text>
          <Text style={styles.summaryLabel}>名の社員が登録されています</Text>
        </View>

        {/* 社員カードは横3枚を基本にし、画面が狭い場合は折り返す。 */}
        <View style={styles.staffGrid}>
          {STAFF_MEMBERS.map((staff) => (
            <View key={staff.id} style={styles.staffCard}>
              {/* キャラクターの色を使った、一覧用の簡易アバター。 */}
              <View style={[styles.avatar, { backgroundColor: staff.color }]}>
                <View style={styles.eyes}>
                  <View style={styles.eye} />
                  <View style={styles.eye} />
                </View>
                <View style={[styles.mouth, { backgroundColor: staff.accent }]} />
              </View>

              <Text style={styles.department}>{staff.department}</Text>
              <Text style={styles.staffName}>{staff.name}</Text>
              <Text style={[styles.role, { color: staff.accent }]}>{staff.role}</Text>
              <Text style={styles.description}>{staff.description}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.note}>
          社員をタップして確認できるプロフィールや詳しい紹介は、次のステップで追加します。
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFF9E9',
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 22,
    paddingBottom: 36,
  },
  header: {
    marginBottom: 20,
  },
  eyebrow: {
    color: '#8A7440',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  title: {
    color: '#000000',
    fontSize: 29,
    fontWeight: '800',
    marginTop: 5,
  },
  subtitle: {
    color: '#625D53',
    fontSize: 14,
    marginTop: 5,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'baseline',
    alignSelf: 'flex-start',
    backgroundColor: '#FFDA55',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 16,
  },
  summaryNumber: {
    color: '#000000',
    fontSize: 22,
    fontWeight: '800',
    marginRight: 7,
  },
  summaryLabel: {
    color: '#333333',
    fontSize: 12,
    fontWeight: '700',
  },
  staffGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  staffCard: {
    width: '31.5%',
    minWidth: 100,
    backgroundColor: '#FFFEF8',
    borderColor: '#222222',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 13,
    alignItems: 'center',
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(34,34,34,0.15)',
  },
  eyes: {
    flexDirection: 'row',
    gap: 13,
    marginTop: 3,
  },
  eye: {
    width: 5,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#000000',
  },
  mouth: {
    width: 7,
    height: 3,
    borderRadius: 3,
    marginTop: 5,
  },
  department: {
    color: '#76623B',
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
  staffName: {
    color: '#000000',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 3,
    textAlign: 'center',
  },
  role: {
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 7,
    minHeight: 30,
  },
  description: {
    color: '#625D53',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 5,
    textAlign: 'center',
  },
  note: {
    color: '#777064',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 20,
    textAlign: 'center',
  },
});
