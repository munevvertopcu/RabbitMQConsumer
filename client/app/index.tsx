import React, { useEffect, useState } from "react";
import {
  Button,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Log = string;
type ConnectionStatus =
  | "Bağlanılıyor..."
  | "Bağlandı"
  | "Bağlantı Kesildi"
  | "WebSocket Bağlantı Hatası"
  | string;

export default function App() {
  const [message, setMessage] = useState<string>("Henüz mesaj yok...");
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("Bağlanılıyor...");
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [messageInput, setMessageInput] = useState<string>("");
  const [logs, setLogs] = useState<Log[]>([]);

  const addLog = (log: Log): void => {
    setLogs((prev) => [...prev, `${new Date().toLocaleTimeString()}: ${log}`]);
  };

  useEffect(() => {
    connectWebSocket();

    return () => {
      if (ws) ws.close();
    };
  }, []);

  const connectWebSocket = () => {
    addLog("WebSocket bağlantısı başlatılıyor...");
    setConnectionStatus("Bağlanılıyor...");

    const socket = new WebSocket("ws://10.164.171.38:4000");

    socket.onopen = () => {
      addLog("WebSocket bağlandı");
      setConnectionStatus("Bağlandı");
    };

    socket.onmessage = (event) => {
      addLog(`Mesaj alındı: ${event.data}`);
      setMessage(event.data);
    };

    socket.onerror = (err) => {
      addLog("WebSocket hata");
      console.error("WebSocket error:", err);
      setConnectionStatus("WebSocket Bağlantı Hatası");
    };

    socket.onclose = () => {
      addLog("Bağlantı kesildi");
      setConnectionStatus("Bağlantı Kesildi");
    };

    setWs(socket);
  };

  const sendTestMessage = (): void => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      const body =
        messageInput || "Test mesajı: " + new Date().toLocaleTimeString();
      ws.send(body);
      addLog(`Mesaj gönderildi: ${body}`);
      setMessageInput("");
    } else {
      addLog("Gönderme hatası: WebSocket bağlı değil");
    }
  };

  const reconnect = (): void => {
    addLog("Yeniden bağlanılıyor...");
    connectWebSocket();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>WebSocket Mesaj İstemcisi</Text>

      <View style={styles.statusContainer}>
        <Text
          style={[
            styles.status,
            connectionStatus === "Bağlandı"
              ? styles.connected
              : connectionStatus.startsWith("Hata")
              ? styles.error
              : styles.connecting,
          ]}
        >
          Durum: {connectionStatus}
        </Text>
      </View>

      <View style={styles.messageContainer}>
        <Text style={styles.label}>Son Mesaj:</Text>
        <Text style={styles.message}>{message}</Text>
      </View>

      <View style={styles.controlPanel}>
        <TextInput
          style={styles.input}
          value={messageInput}
          onChangeText={setMessageInput}
          placeholder="Gönderilecek mesajı yazın"
        />

        <View style={styles.buttonContainer}>
          <Button title="Mesaj Gönder" onPress={sendTestMessage} />
          <View style={styles.buttonSpacer} />
          <Button title="Yeniden Bağlan" onPress={reconnect} color="#4CAF50" />
        </View>
      </View>

      <View style={styles.logContainer}>
        <Text style={styles.logHeader}>İşlem Günlüğü:</Text>
        <ScrollView style={styles.logs}>
          {logs.map((log, index) => (
            <Text key={index} style={styles.logText}>
              {log}
            </Text>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f5f5f5" },
  header: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  statusContainer: { marginBottom: 20, alignItems: "center" },
  status: { fontSize: 18, padding: 10, borderRadius: 5, overflow: "hidden" },
  connected: { backgroundColor: "#DFF2BF", color: "#4F8A10" },
  connecting: { backgroundColor: "#FEEFB3", color: "#9F6000" },
  error: { backgroundColor: "#FFBABA", color: "#D8000C" },
  messageContainer: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 5,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  label: { fontSize: 16, color: "#666", marginBottom: 5 },
  message: { fontSize: 20, fontWeight: "bold", color: "#333" },
  controlPanel: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 5,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  buttonContainer: { flexDirection: "row", justifyContent: "space-between" },
  buttonSpacer: { width: 10 },
  logContainer: {
    flex: 1,
    backgroundColor: "white",
    borderRadius: 5,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
    elevation: 2,
  },
  logHeader: { fontSize: 18, fontWeight: "bold", marginBottom: 10, color: "#333" },
  logs: { flex: 1 },
  logText: { fontSize: 12, fontFamily: "monospace", marginBottom: 5, color: "#555" },
});