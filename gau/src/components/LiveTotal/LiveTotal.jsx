import { useEffect, useState } from "react";
import "./LiveTotal.css";
import socket from "../../socket";

const LiveTotal = () => {
  const [total, setTotal] = useState(0);

  useEffect(() => {
    socket.on("updateTotal", (data) => {
      console.log("🎧 Received totalAmount:", data.totalAmount);
      setTotal(data.totalAmount);
    });

    return () => {
      socket.off("updateTotal");
    };
  }, []);
  console.log("🎧 LiveTotal component mounted, total:", total);

  return (
    <div className="live-total">
      Total Raised:{" "}
      <span className="total-amount">₹{total.toLocaleString()}</span>
    </div>
  );
};

export default LiveTotal;
