import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";
import { Link } from "react-router-dom";

const ModuleList = () => {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get("/modules/");
        if (mounted) setModules(res.data);
      } catch (error) {
        setErr("Failed to load modules");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => (mounted = false);
  }, []);

  if (loading) return <div className="p-6">Loading modules...</div>;
  if (err) return <div className="p-6 text-red-600">{err}</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Available Modules</h2>
      {modules.length === 0 && (
        <div className="text-gray-600">No modules yet.</div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <div key={m.id} className="bg-white rounded shadow p-4 flex flex-col">
            <h3 className="text-lg font-semibold">
              {m.title || m.name || m.module_name}
            </h3>
            <p className="text-sm text-gray-600 mb-3">{m.description}</p>
            <div className="mt-auto flex justify-between items-center">
              <span className="text-sm text-gray-500">
                {m.enrolled_count ? `${m.enrolled_count} learners` : ""}
              </span>
              <Link
                to={`/modules/${m.id}`}
                className="text-blue-600 hover:underline text-sm"
              >
                View
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModuleList;
