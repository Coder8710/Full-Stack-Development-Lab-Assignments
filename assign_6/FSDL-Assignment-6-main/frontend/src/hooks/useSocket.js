import { useEffect, useRef, useCallback } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export function useSocket(onSlotUpdate) {
  const socketRef = useRef(null);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket", "polling"]
    });

    socketRef.current.on("connect", () => {
      console.log("Socket connected");
    });

    socketRef.current.on("slot-booked", (data) => {
      if (onSlotUpdate) onSlotUpdate("booked", data);
    });

    socketRef.current.on("slot-freed", (data) => {
      if (onSlotUpdate) onSlotUpdate("freed", data);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const joinDoctorRoom = useCallback((doctorId) => {
    if (socketRef.current) {
      socketRef.current.emit("join-doctor-room", doctorId);
    }
  }, []);

  const leaveDoctorRoom = useCallback((doctorId) => {
    if (socketRef.current) {
      socketRef.current.emit("leave-doctor-room", doctorId);
    }
  }, []);

  return { joinDoctorRoom, leaveDoctorRoom };
}
