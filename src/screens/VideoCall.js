import React, { useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  AppState,
} from "react-native";
import RtcEngine, {
  RtcLocalView,
  RtcRemoteView,
} from "react-native-agora";
import { AGORA_APP_ID } from "../config/agora";
import socket from "../services/callService";

export default function VideoCall({ route, navigation }) {
  const { channel, peerId } = route.params;
  const engineRef = useRef(null);

  const [remoteUid, setRemoteUid] = useState(null);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    initAgora();

    const sub = AppState.addEventListener("change", (state) => {
      engineRef.current?.muteLocalVideoStream(state !== "active");
    });

    socket.on("call-ended", endCall);

    return () => {
      sub.remove();
      socket.off("call-ended");
      endCall();
    };
  }, []);

  const initAgora = async () => {
    const res = await fetch(
      `http://192.168.1.146:5000/rtc-token?channel=${channel}` 
    );
    const { token } = await res.json();

    const engine = await RtcEngine.create(AGORA_APP_ID);
    engineRef.current = engine;

    await engine.enableVideo();

    engine.addListener("UserJoined", (uid) => setRemoteUid(uid));
    engine.addListener("UserOffline", () => setRemoteUid(null));

    await engine.joinChannel(token, channel, null, 0);
  };

  const toggleMute = async () => {
    const val = !muted;
    setMuted(val);
    await engineRef.current.muteLocalAudioStream(val);
  };

  const switchCamera = async () => {
    await engineRef.current.switchCamera();
  };

  const endCall = async () => {
    try {
      if (engineRef.current) {
        await engineRef.current.leaveChannel();
        await engineRef.current.release(); 
        engineRef.current = null;
      }
    } catch (e) {
      console.log(e);
    }
    navigation.popToTop();
  };

  const endCallForBoth = () => {
    socket.emit("end-call", { to: peerId });
    endCall();
  };

  return (
    <View style={styles.container}>
      {remoteUid ? (
        <RtcRemoteView.SurfaceView style={styles.remote} uid={remoteUid} />
      ) : (
        <Text style={styles.wait}>Waiting for user…</Text>
      )}

      <RtcLocalView.SurfaceView style={styles.local} />

      <View style={styles.controls}>
        <Btn text={muted ? "Unmute" : "Mute"} onPress={toggleMute} />
        <Btn text="Switch" onPress={switchCamera} />
        <Btn text="End" danger onPress={endCallForBoth} />
      </View>
    </View>
  );
}

function Btn({ text, onPress, danger }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.btn, danger && styles.danger]}
    >
      <Text style={styles.btnText}>{text}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  remote: { flex: 1 },
  local: {
    width: 120,
    height: 160,
    position: "absolute",
    top: 40,
    right: 20,
  },
  controls: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-evenly",
  },
  btn: { padding: 14, backgroundColor: "#333", borderRadius: 30 },
  danger: { backgroundColor: "red" },
  btnText: { color: "#fff" },
  wait: { color: "#fff", textAlign: "center", marginTop: 50 },
});
