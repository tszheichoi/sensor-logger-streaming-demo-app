const ConnectionStatus = ({ isConnected }) => {
  return (
    <div
      className={`connection-status ${
        isConnected ? "connected" : "disconnected"
      }`}
    >
      <div className="status-content">
        <span className="status-dot"></span>
        <span className="status-text">
          {isConnected ? "Connected" : "Disconnected"}
        </span>
      </div>
    </div>
  );
};

export default ConnectionStatus;
