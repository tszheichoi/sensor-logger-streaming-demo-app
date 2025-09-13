# Sensor Logger Streaming Dashboard

A real-time sensor data visualization dashboard that connects to MQTT brokers and displays streaming sensor data from the Sensor Logger app (iOS, Android, iOS and WearOS). This demo dashboard also supports simultaneous streaming from multiple devices. Learn more about Sensor Logger at https://www.tszheichoi.com/sensorlogger.

![Sensor Logger Streaming Dashboard Screenshot](screenshot.png)

## Prerequisites

Before you begin, ensure you have the following installed on your machine:

- **Node.js**
- **npm**

## Installation

1. Clone this repository.
2. Install dependencies `npm install`.
3. Set up environment variables:

Create a `.env` file in the root directory with your MQTT broker credentials:

```env
VITE_MQTT_BROKER_URL=wss://your-broker-url:port/mqtt
VITE_MQTT_USERNAME=your-username
VITE_MQTT_PASSWORD=your-password
VITE_MQTT_TOPIC=sensor-logger
```

**Important:** Never commit your `.env` file to version control. It's already included in `.gitignore`. These could be the same credentials you enter in the Sensor Logger app. Alternatively, you can create a specific username/password with read-only access for this dashboard, and another set of credentials for the Sensor Logger app with write access. The topic name, however, must be the same for both the app and this dashboard.

## Configuration

### 1: Sensor Logger

You need to setup the Sensor Logger app on your mobile device(s) to publish sensor data to your MQTT broker. See https://github.com/tszheichoi/awesome-sensor-logger/blob/main/PUSHING.md for more information.

### 2: MQTT Broker Setup

Use any MQTT broker of your choice. See https://github.com/tszheichoi/awesome-sensor-logger/blob/main/PUSHING.md#setting-up-a-managed-broker for an example.

### 3: Running the App

To run the app in development mode with hot reload:

```bash
npm run dev
```

The application will start on `http://localhost:5173` (or another port if 5173 is busy).
