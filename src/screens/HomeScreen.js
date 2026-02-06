import React, { useEffect } from "react";
import { View, Button, Alert } from "react-native";
import socket, { joinUser, callUser } from "../services/callService";
// 🔕 Firebase disabled for now
// import { initFCM } from "../services/notificationService";

export default function HomeScreen({ navigation }) {
  const userId = "user1"; // second phone: user2

  useEffect(() => {
    joinUser(userId);

    //  REMOVE THIS (Firebase not setup yet)
    // initFCM(userId, socket);

    socket.on("incoming-call", ({ from, channel }) => {
      navigation.navigate("IncomingCall", { from, channel });
    });

    socket.on("call-accepted", ({ channel }) => {
      navigation.replace("VideoCall", {
        channel,
        peerId: "user2",
        isCaller: true,
      });
    });

    socket.on("call-rejected", () => {
      Alert.alert("Call rejected");
      navigation.popToTop();
    });

    return () => {
      socket.off("incoming-call");
      socket.off("call-accepted");
      socket.off("call-rejected");
    };
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Button
        title="Call User"
        onPress={() =>
          callUser("user1", "user2", "room_123", navigation)
        }
      />
    </View>
  );
}
