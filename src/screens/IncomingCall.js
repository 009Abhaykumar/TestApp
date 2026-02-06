import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";
import { acceptCall, rejectCall } from "../services/callService";

export default function IncomingCall({ navigation, route }) {
  const { from, channel } = route.params;

  const onAccept = () => {
    acceptCall(from, channel);
    navigation.replace("VideoCall", {
      channel,
      peerId: from,
      isCaller: false,
    });
  };

  const onReject = () => {
    rejectCall(from);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📞 Incoming Call</Text>
      <Text style={styles.subtitle}>From: {from}</Text>

      <View style={styles.row}>
        <Button title="Reject ❌" onPress={onReject} />
        <Button title="Accept ✅" onPress={onAccept} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, marginBottom: 10 },
  subtitle: { fontSize: 16, marginBottom: 30 },
  row: { flexDirection: "row", gap: 20 },
});
