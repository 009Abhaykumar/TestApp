import socket from "../config/socket";

export const joinUser = (userId) => {
  socket.emit("join", userId);
};

export const callUser = (from, to, channel, navigation) => {
  socket.emit("call-user", { from, to, channel });
  navigation.replace("VideoCall", {
    channel,
    peerId: to,
    isCaller: true,
  });
};

export const acceptCall = (to, channel) => {
  socket.emit("accept-call", { to, channel });
};

export const rejectCall = (to) => {
  socket.emit("reject-call", { to });
};

export default socket;
