import { WebSocketServer } from "ws";
import amqp from "amqplib";

const wss = new WebSocketServer({ port: 4000 });
const RABBIT_URL = "amqp://localhost"; // RabbitMQ local
const QUEUE = "testQueue";

(async () => {
  try {
    const conn = await amqp.connect(RABBIT_URL);
    const channel = await conn.createChannel();
    await channel.assertQueue(QUEUE, { durable: true });

    console.log("RabbitMQ bağlandı, kuyruk dinleniyor:", QUEUE);

    wss.on("connection", (ws) => {
      console.log("Client bağlandı");

      // Kuyruktan mesaj al -> client’a gönder
      channel.consume(QUEUE, (msg) => {
        if (msg !== null) {
          const text = msg.content.toString();
          console.log("Kuyruktan mesaj:", text);
          ws.send(text);
          channel.ack(msg);
        }
      });

      // Client’tan mesaj al -> kuyruğa gönder
      ws.on("message", (message) => {
        console.log("Client gönderdi:", message.toString());
        channel.sendToQueue(QUEUE, Buffer.from(message.toString()));
      });

      ws.on("close", () => {
        console.log("Client ayrıldı");
      });
    });

    console.log("WebSocket Gateway çalışıyor: ws://192.168.1.8:4000");
  } catch (err) {
    console.error("Gateway hatası:", err);
  }
})();