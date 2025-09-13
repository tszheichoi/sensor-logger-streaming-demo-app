import { useState, useEffect, useCallback, useRef } from "react";

const DEVICE_TIMEOUT = 30000; // 30 seconds

export const useDeviceTracker = () => {
  const [devices, setDevices] = useState(new Map());
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [selectedSensor, setSelectedSensor] = useState(null);
  const timeoutRefs = useRef(new Map());

  const processMessage = useCallback(
    (message) => {
      const { deviceId, payload } = message;
      const now = Date.now();

      console.log("Received message: ", message);

      setDevices((prev) => {
        const updated = new Map(prev);
        const existingDevice = updated.get(deviceId) || {
          deviceId,
          lastSeen: now,
          sensors: new Map(),
          data: [],
        };

        // Process sensor data
        payload.forEach((reading) => {
          const sensorKey = reading.name;

          if (!existingDevice.sensors.has(sensorKey)) {
            existingDevice.sensors.set(sensorKey, {
              name: reading.name,
              latestValue: reading.values,
              history: [],
            });
          }

          const sensor = existingDevice.sensors.get(sensorKey);
          const timestamp = reading.time
            ? new Date(reading.time / 1000000)
            : new Date();

          sensor.latestValue = reading.values;
          sensor.history.push({
            timestamp,
            values: reading.values,
            time: timestamp.getTime(),
          });

          // Keep only last 500 data points per sensor
          if (sensor.history.length > 500) {
            sensor.history = sensor.history.slice(-500);
          }
        });

        existingDevice.lastSeen = now;
        updated.set(deviceId, existingDevice);

        return updated;
      });

      // Clear existing timeout for this device
      if (timeoutRefs.current.has(deviceId)) {
        clearTimeout(timeoutRefs.current.get(deviceId));
      }

      // Set new timeout to remove device after 30 seconds
      const timeoutId = setTimeout(() => {
        setDevices((prev) => {
          const updated = new Map(prev);
          updated.delete(deviceId);
          return updated;
        });
        timeoutRefs.current.delete(deviceId);

        // Clear selection if removed device was selected
        if (selectedDevice === deviceId) {
          setSelectedDevice(null);
          setSelectedSensor(null);
        }
      }, DEVICE_TIMEOUT);

      timeoutRefs.current.set(deviceId, timeoutId);
    },
    [selectedDevice]
  );

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      timeoutRefs.current.forEach((timeout) => clearTimeout(timeout));
    };
  }, []);

  const selectSensor = useCallback((sensorName) => {
    setSelectedSensor((prev) => {
      // If clicking on the same sensor, deselect it
      if (prev === sensorName) {
        return null;
      }
      // Otherwise select the new sensor
      return sensorName;
    });
  }, []);

  const getActiveDevices = useCallback(() => {
    return Array.from(devices.values()).map((device) => ({
      ...device,
      timeSinceLastSeen: Math.floor((Date.now() - device.lastSeen) / 1000),
    }));
  }, [devices]);

  const getSelectedDeviceData = useCallback(() => {
    if (!selectedDevice || !devices.has(selectedDevice)) {
      return null;
    }
    return devices.get(selectedDevice);
  }, [selectedDevice, devices]);

  return {
    devices: getActiveDevices(),
    selectedDevice,
    setSelectedDevice,
    selectedSensor,
    selectSensor,
    processMessage,
    getSelectedDeviceData,
  };
};
