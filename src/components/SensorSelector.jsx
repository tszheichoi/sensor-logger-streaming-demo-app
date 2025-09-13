const SensorSelector = ({ sensors, selectedSensor, onSelectSensor }) => {
  if (!sensors || sensors.size === 0) {
    return null;
  }

  return (
    <div className="sensor-selector">
      <h3>Available Sensors</h3>
      <div className="sensor-list">
        {Array.from(sensors.entries()).map(([key, sensor]) => (
          <label key={key} className="sensor-item">
            <input
              type="radio"
              name="sensor-selection"
              checked={selectedSensor === key}
              onChange={() => onSelectSensor(key)}
            />
            <span className="sensor-name">{sensor.name}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default SensorSelector;
