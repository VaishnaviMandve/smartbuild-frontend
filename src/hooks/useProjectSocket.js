import { useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

// Connects to the backend's WebSocket, subscribes to updates for one project,
// and calls onMessage(type, data) whenever something changes.
export default function useProjectSocket(projectId, onMessage) {
  const clientRef = useRef(null);

  useEffect(() => {
    if (!projectId) return;

    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
      reconnectDelay: 5000,
      onConnect: () => {
        client.subscribe(`/topic/project/${projectId}`, (message) => {
          const body = JSON.parse(message.body);
          onMessage(body.type, body.data);
        });
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
    };
  }, [projectId]);
}
