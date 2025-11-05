import React, { useEffect, useState } from "react";
import axiosClient from "../../api/axiosClient";

const MentorDashboard = () => {
  const [modules, setModules] = useState([]);
  const [loadingModules, setLoadingModules] = useState(false);
  const [error, setError] = useState("");

  const [showModuleModal, setShowModuleModal] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [moduleForm, setModuleForm] = useState({ title: "", description: "" });
  const [savingModule, setSavingModule] = useState(false);

  const [showTopicsPopup, setShowTopicsPopup] = useState(false);
  const [activeModule, setActiveModule] = useState(null);
  const [topics, setTopics] = useState([]);
  const [topicForm, setTopicForm] = useState({ title: "", content: "" });
  const [savingTopic, setSavingTopic] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    setLoadingModules(true);
    setError("");
    try {
      const res = await axiosClient.get("/modules/");
      setModules(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load modules.");
    } finally {
      setLoadingModules(false);
    }
  };

  const openCreateModule = () => {
    setEditingModule(null);
    setModuleForm({ title: "", description: "" });
    setShowModuleModal(true);
  };

  const openEditModule = (module) => {
    setEditingModule(module);
    setModuleForm({ title: module.title, description: module.description });
    setShowModuleModal(true);
  };

  const closeModuleModal = () => {
    setShowModuleModal(false);
    setEditingModule(null);
    setModuleForm({ title: "", description: "" });
  };

  const handleModuleFormChange = (e) => {
    setModuleForm({ ...moduleForm, [e.target.name]: e.target.value });
  };

  const submitModule = async (e) => {
    e.preventDefault();
    setSavingModule(true);
    try {
      if (editingModule) {
        await axiosClient.put(`/modules/${editingModule.id}/`, moduleForm);
      } else {
        await axiosClient.post("/modules/", moduleForm);
      }
      await loadModules();
      closeModuleModal();
    } catch (err) {
      console.error(err);
      setError("Save module failed.");
    } finally {
      setSavingModule(false);
    }
  };

  const deleteModule = async (id) => {
    if (!window.confirm("Delete this module?")) return;
    try {
      await axiosClient.delete(`/modules/${id}/`);
      setModules((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      console.error(err);
      setError("Delete module failed.");
    }
  };

  const openTopics = async (module) => {
    setActiveModule(module);
    setShowTopicsPopup(true);
    setTopicForm({ title: "", content: "" });
    try {
      const res = await axiosClient.get(`/modules/${module.id}/topics/`);
      setTopics(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load topics.");
    }
  };

  const closeTopicsPopup = () => {
    setShowTopicsPopup(false);
    setActiveModule(null);
    setTopics([]);
    setTopicForm({ title: "", content: "" });
    setEditingTopic(null);
  };

  const handleTopicFormChange = (e) => {
    setTopicForm({ ...topicForm, [e.target.name]: e.target.value });
  };

  const submitTopic = async (e) => {
    e.preventDefault();
    if (!activeModule) return;
    setSavingTopic(true);
    try {
      if (editingTopic) {
        await axiosClient.put(`/modules/topics/${editingTopic.id}/`, topicForm);
      } else {
        await axiosClient.post(
          `/modules/${activeModule.id}/topics/`,
          topicForm
        );
      }

      const res = await axiosClient.get(`/modules/${activeModule.id}/topics/`);
      setTopics(res.data);
      setTopicForm({ title: "", content: "" });
      setEditingTopic(null);
      await loadModules();
    } catch (err) {
      console.error(err);
      setError("Save topic failed.");
    } finally {
      setSavingTopic(false);
    }
  };

  const openEditTopic = (topic) => {
    setEditingTopic(topic);
    setTopicForm({ title: topic.title, content: topic.content });
  };

  const deleteTopic = async (topicId) => {
    if (!window.confirm("Delete this topic?")) return;
    try {
      await axiosClient.delete(`/modules/topics/${topicId}/`);
      const res = await axiosClient.get(`/modules/${activeModule.id}/topics/`);
      setTopics(res.data);
      await loadModules();
    } catch (err) {
      console.error(err);
      setError("Delete topic failed.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Mentor Dashboard</h1>
          <button
            onClick={openCreateModule}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md"
          >
            + Create Module
          </button>
        </div>

        {error && <div className="mb-4 text-red-600">{error}</div>}

        <section className="bg-white rounded-xl shadow p-4">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-gray-700">
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Learners</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loadingModules ? (
                  <tr>
                    <td colSpan="4" className="p-6 text-center">
                      Loading...
                    </td>
                  </tr>
                ) : modules.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-6 text-center">
                      No modules found
                    </td>
                  </tr>
                ) : (
                  modules.map((m) => (
                    <tr key={m.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{m.title}</td>
                      <td className="px-4 py-3 truncate">{m.description}</td>
                      <td className="px-4 py-3">
                        {Array.isArray(m.learners) && m.learners.length
                          ? m.learners.join(", ")
                          : "No learners"}
                      </td>
                      <td className="px-4 py-3 text-center flex justify-center gap-2 flex-wrap">
                        <button
                          onClick={() => openTopics(m)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md"
                        >
                          Topics
                        </button>
                        <button
                          onClick={() => openEditModule(m)}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded-md"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteModule(m.id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {showTopicsPopup && activeModule && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                Topics — {activeModule.title}
              </h3>
              <button
                onClick={closeTopicsPopup}
                className="px-3 py-1 bg-gray-300 rounded"
              >
                Close
              </button>
            </div>

            <form onSubmit={submitTopic} className="mb-4">
              <input
                name="title"
                value={topicForm.title}
                onChange={handleTopicFormChange}
                placeholder="Topic title"
                className="w-full border rounded px-3 py-2 mb-2"
                required
              />
              <input
                name="content"
                value={topicForm.content}
                onChange={handleTopicFormChange}
                placeholder="Content"
                className="w-full border rounded px-3 py-2 mb-2"
                required
              />
              <button
                type="submit"
                disabled={savingTopic}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md"
              >
                {savingTopic
                  ? "Saving..."
                  : editingTopic
                  ? "Update Topic"
                  : "Add Topic"}
              </button>
            </form>

            <ul className="space-y-3">
              {topics.map((t) => (
                <li
                  key={t.id}
                  className="flex justify-between border rounded p-3"
                >
                  <div>
                    <div className="font-semibold">{t.title}</div>
                    <div className="text-sm text-gray-600">{t.content}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditTopic(t)}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteTopic(t.id)}
                      className="text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {showModuleModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4">
              {editingModule ? "Edit Module" : "Create Module"}
            </h3>
            <form onSubmit={submitModule}>
              <input
                name="title"
                value={moduleForm.title}
                onChange={handleModuleFormChange}
                placeholder="Module title"
                className="w-full border rounded px-3 py-2 mb-2"
                required
              />
              <textarea
                name="description"
                value={moduleForm.description}
                onChange={handleModuleFormChange}
                placeholder="Module description"
                className="w-full border rounded px-3 py-2 mb-2"
                required
              />
              <button
                type="submit"
                disabled={savingModule}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-md"
              >
                {savingModule
                  ? "Saving..."
                  : editingModule
                  ? "Update Module"
                  : "Create Module"}
              </button>
            </form>
            <div className="text-right mt-2">
              <button
                onClick={closeModuleModal}
                className="px-3 py-1 bg-gray-300 rounded"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorDashboard;
