import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const ProgressTracker = () => {
  const [progress, setProgress] = useState([]); // array of { module_id, module_title, completion_percentage, topics: [...] }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get("/progress/");
        if (mounted) setProgress(res.data);
      } catch (error) {
        setErr("Failed to load progress");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => (mounted = false);
  }, []);

  // Toggle topic completion (calls backend PUT /api/progress/ or a specific endpoint)
  const toggleTopic = async (moduleId, topicId, completed) => {
    setSaving(true);
    setErr(null);
    try {
      // optimistic UI update
      setProgress((prev) =>
        prev.map((m) =>
          m.module_id === moduleId
            ? {
                ...m,
                topics: m.topics.map((t) =>
                  t.id === topicId ? { ...t, completed: !t.completed } : t
                ),
              }
            : m
        )
      );

      // Send update to backend. Two approaches:
      // 1) PATCH specific topic status: POST /api/progress/ { module_id, topic_id, completed } (recommended)
      // 2) PUT whole progress object: currently we call PUT /api/progress/ with minimal body.
      await axiosClient.put("/progress/", {
        module_id: moduleId,
        topic_id: topicId,
        completed: !completed,
      });
      // On success, server will trigger signals => notifications etc.
    } catch (error) {
      setErr("Failed to update progress");
      // revert: reload progress
      const res = await axiosClient.get("/progress/");
      setProgress(res.data);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-6">Loading progress...</div>;
  if (err) return <div className="p-6 text-red-600">{err}</div>;

  const barData = {
    labels: progress.map((p) => p.module_title),
    datasets: [
      {
        label: "Completion %",
        data: progress.map((p) => p.completion_percentage || 0),
        backgroundColor: "rgba(37,99,235,0.6)",
      },
    ],
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">My Progress</h2>

      <div className="bg-white p-4 rounded shadow mb-6">
        <Bar data={barData} />
      </div>

      <div className="grid gap-4">
        {progress.map((m) => (
          <div key={m.module_id} className="bg-white p-4 rounded shadow">
            <div className="flex justify-between items-center">
              <h3 className="font-semibold">{m.module_title}</h3>
              <span className="text-sm text-gray-500">
                {m.completion_percentage}%
              </span>
            </div>

            <ul className="mt-3 space-y-2">
              {m.topics.map((t) => (
                <li key={t.id} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm">{t.title}</div>
                    <div className="text-xs text-gray-400">
                      {t.duration ? `${t.duration} min` : ""}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        toggleTopic(m.module_id, t.id, t.completed)
                      }
                      disabled={saving}
                      className={`px-3 py-1 rounded text-sm ${
                        t.completed ? "bg-green-600 text-white" : "bg-gray-200"
                      }`}
                    >
                      {t.completed ? "Completed" : "Mark complete"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProgressTracker;
