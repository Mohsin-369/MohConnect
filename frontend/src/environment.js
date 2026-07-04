let server = process.env.REACT_APP_SERVER_URL;

// Helper to check if a URL points to localhost
const isLocalhost = (url) => {
    if (!url) return true;
    return url.includes("localhost") || url.includes("127.0.0.1");
};

if (isLocalhost(server)) {
    const hostname = window.location.hostname;
    // If the browser is accessing the frontend via a local network IP (like 192.168.x.x)
    // but the server URL is configured for localhost, dynamically route to the local network IP instead.
    if (hostname !== "localhost" && hostname !== "127.0.0.1") {
        server = `http://${hostname}:8000`;
    } else {
        server = server || "http://localhost:8000";
    }
}

export default server;