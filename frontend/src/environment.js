const server =
  (typeof process !== "undefined" && process?.env?.REACT_APP_SERVER_URL) ||
  "http://localhost:8000";

export default server;