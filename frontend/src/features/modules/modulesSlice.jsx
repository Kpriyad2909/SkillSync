import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../../api/axiosClient";

export const fetchModules = createAsyncThunk(
  "modules/fetchModules",
  async () => {
    const response = await axiosClient.get("/modules/");
    return response.data;
  }
);

export const enrollModule = createAsyncThunk(
  "modules/enrollModule",
  async (moduleId, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post(`/modules/${moduleId}/enroll/`);
      return { moduleId, message: response.data.message };
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const addTopic = createAsyncThunk(
  "modules/addTopic",
  async ({ moduleId, title, content }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post(`/modules/${moduleId}/topics/`, {
        title,
        content,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const updateTopic = createAsyncThunk(
  "modules/updateTopic",
  async ({ topicId, title, content }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.put(`/modules/topics/${topicId}/`, {
        title,
        content,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const deleteTopic = createAsyncThunk(
  "modules/deleteTopic",
  async (topicId, { rejectWithValue }) => {
    try {
      await axiosClient.delete(`/modules/topics/${topicId}/`);
      return topicId;
    } catch (err) {
      return rejectWithValue(err.response.data);
    }
  }
);

const modulesSlice = createSlice({
  name: "modules",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder

      .addCase(fetchModules.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchModules.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchModules.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(enrollModule.fulfilled, (state, action) => {
        const { moduleId } = action.payload;
        const module = state.list.find((m) => m.id === moduleId);
        if (module) module.enrolled = true;
      })


      .addCase(addTopic.fulfilled, (state, action) => {
        const moduleId = action.payload.module;
        const module = state.list.find((m) => m.id === moduleId);
        if (module) module.topics.push(action.payload);
      })


      .addCase(updateTopic.fulfilled, (state, action) => {
        const updatedTopic = action.payload;
        const module = state.list.find((m) => m.id === updatedTopic.module);
        if (module) {
          const index = module.topics.findIndex(
            (t) => t.id === updatedTopic.id
          );
          if (index !== -1) module.topics[index] = updatedTopic;
        }
      })

      .addCase(deleteTopic.fulfilled, (state, action) => {
        const topicId = action.payload;
        state.list.forEach((module) => {
          module.topics = module.topics.filter((t) => t.id !== topicId);
        });
      });
  },
});

export default modulesSlice.reducer;
