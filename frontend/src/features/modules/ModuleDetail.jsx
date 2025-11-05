import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axiosClient from "../../api/axiosClient";

const ModuleDetail = () => {
  const { id } = useParams();
  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get(`/modules/${id}/`);
        if (mounted) setModule(res.data);
      } catch (err) {
        setError("Failed to load module");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => (mounted = false);
  }, [id]);

  const handleEnroll = async () => {
    setEnrolling(true);
    setError(null);
    try {
      await axiosClient.post(`/modules/${id}/enroll/`);
      const res = await axiosClient.get(`/modules/${id}/`);
      setModule(res.data);
      alert("Enrolled successfully");
    } catch (err) {
      setError(err.response?.data?.detail || "Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="p-6">Loading module...</div>;
  if (!module)
    return (
      <div className="p-6 text-red-600">{error || "Module not found"}</div>
    );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white p-6 rounded shadow">
        <h1 className="text-2xl font-bold mb-2">
          {module.title || module.name}
        </h1>
        <p className="text-gray-700 mb-4">{module.description}</p>

        {module.topics && module.topics.length > 0 && (
          <div className="mb-4">
            <h3 className="font-semibold mb-2">Topics</h3>
            <ul className="list-disc list-inside text-sm text-gray-700">
              {module.topics.map((t) => (
                <li key={t.id}>{t.title}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center gap-3">
          <button
            onClick={handleEnroll}
            disabled={enrolling || module.is_enrolled}
            className={`px-4 py-2 rounded text-white ${
              module.is_enrolled
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {module.is_enrolled
              ? "Enrolled"
              : enrolling
              ? "Enrolling..."
              : "Enroll"}
          </button>

          <span className="text-sm text-gray-500">
            {module.enrolled_count
              ? `${module.enrolled_count} learners enrolled`
              : ""}
          </span>
        </div>

        {error && <div className="mt-3 text-red-600">{error}</div>}
      </div>
    </div>
  );
};

export default ModuleDetail;
