const DeviceList = ({ devices, selectedDevice, onSelectDevice }) => {
  return (
    <div className="device-list">
      <h2>Active Devices</h2>
      <div className="device-grid">
        {devices.length === 0 ? (
          <div className="no-devices">
            <p>No devices detected</p>
            <p className="hint">Waiting for sensor data</p>
          </div>
        ) : (
          devices.map((device) => (
            <div
              key={device.deviceId}
              className={`device-card ${
                selectedDevice === device.deviceId ? "selected" : ""
              }`}
              onClick={() => onSelectDevice(device.deviceId)}
            >
              <div className="device-header">
                <h3>{device.deviceId}</h3>
                <span
                  className={`status-indicator ${
                    device.timeSinceLastSeen < 5 ? "active" : "idle"
                  }`}
                ></span>
              </div>
              <div className="device-info">
                <p className="sensor-count">{device.sensors.size} sensors</p>
                <p className="last-seen">
                  Last seen: {device.timeSinceLastSeen}s ago
                </p>
              </div>
              <div className="timeout-bar">
                <div
                  className="timeout-progress"
                  style={{
                    width: `${Math.max(
                      0,
                      100 - (device.timeSinceLastSeen / 30) * 100
                    )}%`,
                  }}
                ></div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DeviceList;
