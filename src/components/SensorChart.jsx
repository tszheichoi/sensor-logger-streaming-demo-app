import { format } from "date-fns";
import { useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = [
  "#ff6b35", // Primary orange
  "#ff9558", // Light orange
  "#f72b1c", // Red-orange
  "#ff5722", // Deep orange
  "#ff7043", // Coral
  "#ff8a65", // Light coral
  "#d84315", // Dark orange
  "#ff6e40", // Bright orange
  "#ff3d00", // Red
  "#dd2c00", // Dark red
];

const SensorChart = ({ deviceData, selectedSensor }) => {
  // Force re-render when deviceData changes by tracking last update
  const dataVersion = deviceData?.lastSeen || 0;

  const chartData = useMemo(() => {
    if (!deviceData || !selectedSensor) {
      return [];
    }

    // Create time-aligned data for the selected sensor
    const dataMap = new Map();

    const sensorName = selectedSensor;
    const sensor = deviceData.sensors.get(sensorName);
    if (sensor && sensor.history) {
      console.log(
        `Processing ${sensorName} with ${sensor.history.length} points`
      );
      sensor.history.forEach((point) => {
        const timeKey = point.time;
        if (!dataMap.has(timeKey)) {
          dataMap.set(timeKey, {
            time: timeKey,
            timestamp: point.timestamp,
          });
        }

        // Handle multi-value sensors (like accelerometer with x,y,z)
        if (Array.isArray(point.values)) {
          point.values.forEach((value, index) => {
            const axes = ["x", "y", "z", "w"];
            dataMap.get(timeKey)[`${sensorName}_${axes[index] || index}`] =
              value;
          });
        } else if (typeof point.values === "object" && point.values !== null) {
          // Handle object format like {x: 1, y: 2, z: 3}
          Object.entries(point.values).forEach(([axis, value]) => {
            dataMap.get(timeKey)[`${sensorName}_${axis}`] = value;
          });
        } else {
          dataMap.get(timeKey)[sensorName] = point.values;
        }
      });
    }

    const result = Array.from(dataMap.values())
      .sort((a, b) => a.time - b.time)
      .slice(-200); // Show last 200 points for performance

    console.log(
      `Chart data: ${result.length} points, dataMap size: ${dataMap.size}`
    );
    return result;
  }, [deviceData, selectedSensor, dataVersion]);

  const dataKeys = useMemo(() => {
    const keys = [];
    if (selectedSensor) {
      const sensorName = selectedSensor;
      const sensor = deviceData?.sensors.get(sensorName);
      if (sensor) {
        if (Array.isArray(sensor.latestValue)) {
          const axes = ["x", "y", "z", "w"];
          sensor.latestValue.forEach((_, index) => {
            keys.push({
              key: `${sensorName}_${axes[index] || index}`,
              name: `${sensorName} (${axes[index] || index})`,
              color: COLORS[keys.length % COLORS.length],
            });
          });
        } else if (
          typeof sensor.latestValue === "object" &&
          sensor.latestValue !== null
        ) {
          // Handle object format like {x: 1, y: 2, z: 3}
          Object.keys(sensor.latestValue).forEach((axis) => {
            keys.push({
              key: `${sensorName}_${axis}`,
              name: `${sensorName} (${axis})`,
              color: COLORS[keys.length % COLORS.length],
            });
          });
        } else {
          keys.push({
            key: sensorName,
            name: sensorName,
            color: COLORS[keys.length % COLORS.length],
          });
        }
      }
    }
    return keys;
  }, [deviceData, selectedSensor]);

  if (!deviceData || !selectedSensor) {
    return (
      <div className="chart-container empty">
        <p>Select a device and sensors to view data</p>
      </div>
    );
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="time"
            tickFormatter={(time) => format(new Date(time), "HH:mm:ss")}
            stroke="#9ca3af"
          />
          <YAxis stroke="#9ca3af" />
          <Tooltip
            labelFormatter={(time) => format(new Date(time), "HH:mm:ss.SSS")}
            contentStyle={{
              backgroundColor: "#1f2937",
              border: "1px solid #374151",
            }}
            itemStyle={{ color: "#f3f4f6" }}
            labelStyle={{ color: "#9ca3af" }}
          />
          <Legend />
          {dataKeys.map(({ key, name, color }) => (
            <Line
              key={key}
              type="monotone"
              dataKey={key}
              name={name}
              stroke={color}
              strokeWidth={2}
              dot={false}
              animationDuration={0}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SensorChart;
