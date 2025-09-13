import mqtt from "mqtt";

class MQTTService {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.messageHandlers = [];
  }

  connect(brokerUrl, topic, options = {}) {
    return new Promise((resolve, reject) => {
      try {
        this.client = mqtt.connect(brokerUrl, {
          ...options,
          reconnectPeriod: 1000,
          connectTimeout: 30 * 1000,
        });

        this.client.on("connect", () => {
          console.log("Connected to MQTT broker");
          this.isConnected = true;

          this.client.subscribe(topic, (err) => {
            if (err) {
              console.error("Subscription error:", err);
              reject(err);
            } else {
              console.log(`Subscribed to topic: ${topic}`);
              resolve();
            }
          });
        });

        this.client.on("message", (topic, message) => {
          try {
            const payload = JSON.parse(message.toString());
            this.messageHandlers.forEach((handler) => handler(payload));
          } catch (error) {
            console.error("Error parsing message:", error);
          }
        });

        this.client.on("error", (error) => {
          console.error("MQTT error:", error);
          this.isConnected = false;
        });

        this.client.on("offline", () => {
          console.log("MQTT client offline");
          this.isConnected = false;
        });

        this.client.on("reconnect", () => {
          console.log("Attempting to reconnect...");
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  onMessage(handler) {
    this.messageHandlers.push(handler);
    return () => {
      this.messageHandlers = this.messageHandlers.filter((h) => h !== handler);
    };
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      this.client = null;
      this.isConnected = false;
    }
  }
}

export default new MQTTService();
