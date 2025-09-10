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

    console.log("RabbitMQ connected, queue listening:", QUEUE);

    wss.on("connection", (ws) => {
      console.log("Client connected");

      // Get message from queue -> send to client
      channel.consume(QUEUE, (msg) => {
        if (msg !== null) {
          const text = msg.content.toString();
          console.log("Message from the queue:", text);
          ws.send(text);
          channel.ack(msg);
        }
      });

      // Receive message from client -> send to queue
      ws.on("message", (message) => {
        console.log("Client sent:", message.toString());
        channel.sendToQueue(QUEUE, Buffer.from(message.toString()));
      });

      ws.on("close", () => {
        console.log("Client left");
      });
    });

    console.log("WebSocket Gateway is running: ws://192.168.1.105:4000");
  } catch (err) {
    console.error("Gateway error:", err);
  }
})();