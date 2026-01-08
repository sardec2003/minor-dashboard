import React, { useContext, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Context } from "../main";
import { Navigate } from "react-router-dom";
import { MdRefresh } from "react-icons/md";

const OPDQueue = () => {
  const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";
  const { isAuthenticated } = useContext(Context);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(false);
  const statuses = ["Waiting", "InProgress", "Completed", "Cancelled"];

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(`${API_BASE}/api/v1/opd/all`, {
        withCredentials: true,
      });
      setQueue(data.queue || []);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchQueue();
    }
  }, [isAuthenticated]);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(
        `${API_BASE}/api/v1/opd/${id}/status`,
        { status },
        { withCredentials: true }
      );
      toast.success("Status updated");
      fetchQueue();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
    }
  };

  const deleteEntry = async (id) => {
    try {
      await axios.delete(`${API_BASE}/api/v1/opd/${id}`, {
        withCredentials: true,
      });
      toast.success("Entry deleted");
      fetchQueue();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
    }
  };

  if (!isAuthenticated) {
    return <Navigate to={"/login"} />;
  }

  return (
    <section className="page messages">
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <h1>OPD Queue</h1>
        <button
          onClick={fetchQueue}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "24px",
            color: "#271776ca",
          }}
          title="Refresh Queue"
        >
          <MdRefresh />
        </button>
      </div>
      <div className="banner" style={{ overflowX: "auto" }}>
        {loading ? (
          <p>Loading...</p>
        ) : queue && queue.length > 0 ? (
          <table className="opd-table">
            <thead>
              <tr>
                <th>Position</th>
                <th>Patient</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((entry) => (
                <tr key={entry._id}>
                  <td>{entry.position || "-"}</td>
                  <td>
                    {entry.firstName} {entry.lastName}
                  </td>
                  <td>
                    <select
                      value={entry.status}
                      onChange={(e) => updateStatus(entry._id, e.target.value)}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{entry.createdAt?.substring(0, 16) || "-"}</td>
                  <td>
                    <button
                      className="btn"
                      onClick={() => deleteEntry(entry._id)}
                      style={{ background: "#f87171", color: "#fff" }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No entries found.</p>
        )}
      </div>
    </section>
  );
};

export default OPDQueue;

