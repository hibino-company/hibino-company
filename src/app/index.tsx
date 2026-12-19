import { View, Image, StyleSheet } from "react-native";
import FlipWhiteboard from "../components/FlipWhiteboard";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/images/office-background.png")}
        style={styles.background}
        resizeMode="cover"
      />

      <View style={styles.whiteboardPosition}>
        <FlipWhiteboard width={1000} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF9E9",
  },

  background: {
    width: "100%",
    height: "100%",
  },

  whiteboardPosition: {
    position: "absolute",
    top: "25%",
    alignSelf: "center",
  },
});