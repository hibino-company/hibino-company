
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.logo}>HIBINO COMPANY</Text>
        <Text style={styles.subtitle}>YOUR LIFE, YOUR COMPANY.</Text>

        <View style={styles.welcome}>
          <Text style={styles.greeting}>おかえりなさい！</Text>
          <Text style={styles.message}>
            今日も一緒に、あなたの毎日を整えていこう。
          </Text>
          <Text style={styles.character}>☁️</Text>
          <Text style={styles.mofu}>もふ</Text>
          <Text style={styles.role}>社長補佐</Text>
        </View>

        <Text style={styles.sectionTitle}>TODAY</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>今日の予定</Text>
          <Text style={styles.cardText}>
            今日の予定をここで確認できます。
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>今日の記録</Text>
          <Text style={styles.cardText}>
            あなたの一日を記録していきましょう。
          </Text>
        </View>

        <Text style={styles.footer}>HIBINO COMPANY © 2026</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#101010',
  },
  content: {
    padding: 24,
    paddingTop: 30,
  },
  logo: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  subtitle: {
    color: '#777777',
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 6,
  },
  welcome: {
    backgroundColor: '#202020',
    borderRadius: 20,
    padding: 24,
    marginTop: 36,
    alignItems: 'center',
  },
  greeting: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },
  message: {
    color: '#AAAAAA',
    fontSize: 13,
    marginTop: 12,
    textAlign: 'center',
  },
  character: {
    fontSize: 52,
    marginTop: 20,
  },
  mofu: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
  },
  role: {
    color: '#8BCB88',
    fontSize: 12,
    marginTop: 4,
  },
  sectionTitle: {
    color: '#8BCB88',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 32,
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#202020',
    borderRadius: 14,
    padding: 20,
    marginBottom: 12,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cardText: {
    color: '#999999',
    fontSize: 13,
    marginTop: 10,
  },
  footer: {
    color: '#555555',
    textAlign: 'center',
    fontSize: 10,
    marginTop: 40,
    marginBottom: 30,
  },
});
