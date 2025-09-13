import { useEffect, useState } from "react";
import "./App.css";
import ConnectionStatus from "./components/ConnectionStatus";
import DeviceList from "./components/DeviceList";
import SensorChart from "./components/SensorChart";
import SensorSelector from "./components/SensorSelector";
import { useDeviceTracker } from "./hooks/useDeviceTracker";
import mqttService from "./services/mqttService";

// Default MQTT configuration - loaded from environment variables
const DEFAULT_BROKER =
  import.meta.env.VITE_MQTT_BROKER_URL || "ws://localhost:8080";
const DEFAULT_TOPIC = import.meta.env.VITE_MQTT_TOPIC || "sensor-logger";
const MQTT_USERNAME = import.meta.env.VITE_MQTT_USERNAME || "";
const MQTT_PASSWORD = import.meta.env.VITE_MQTT_PASSWORD || "";

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [brokerUrl, setBrokerUrl] = useState(DEFAULT_BROKER);
  const [topic, setTopic] = useState(DEFAULT_TOPIC);
  const [connectionError, setConnectionError] = useState(null);

  const {
    devices,
    selectedDevice,
    setSelectedDevice,
    selectedSensor,
    selectSensor,
    processMessage,
    getSelectedDeviceData,
  } = useDeviceTracker();

  useEffect(() => {
    const connectToMQTT = async () => {
      try {
        setConnectionError(null);
        await mqttService.connect(brokerUrl, topic, {
          username: MQTT_USERNAME,
          password: MQTT_PASSWORD,
          clientId: `sensor-dashboard-${Math.random()
            .toString(16)
            .substr(2, 8)}`,
        });
        setIsConnected(true);

        // Subscribe to messages
        mqttService.onMessage(processMessage);
      } catch (error) {
        console.error("Failed to connect:", error);
        setConnectionError(error.message);
        setIsConnected(false);
      }
    };

    connectToMQTT();

    return () => {
      mqttService.disconnect();
    };
  }, [brokerUrl, topic, processMessage]);

  const selectedDeviceData = getSelectedDeviceData();

  return (
    <div className="app">
      <header className="app-header">
        <h1>Sensor Logger Streaming Dashboard</h1>
        <ConnectionStatus isConnected={isConnected} />
      </header>

      {connectionError && (
        <div className="error-banner">
          <p>Connection Error: {connectionError}</p>
          <p>
            Make sure your MQTT broker is running and accessible at {brokerUrl}
          </p>
        </div>
      )}

      <div className="config-panel">
        <div className="config-item">
          <label>Broker URL</label>
          <input
            type="text"
            value={brokerUrl}
            onChange={(e) => setBrokerUrl(e.target.value)}
            placeholder="ws://localhost:8080"
          />
        </div>
        <div className="config-item">
          <label>Topic</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={DEFAULT_TOPIC}
          />
        </div>
      </div>

      <main className="app-main">
        <div className="left-panel">
          <DeviceList
            devices={devices}
            selectedDevice={selectedDevice}
            onSelectDevice={setSelectedDevice}
          />
        </div>

        <div className="right-panel">
          {selectedDeviceData && (
            <SensorSelector
              sensors={selectedDeviceData.sensors}
              selectedSensor={selectedSensor}
              onSelectSensor={selectSensor}
            />
          )}

          <SensorChart
            deviceData={selectedDeviceData}
            selectedSensor={selectedSensor}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
