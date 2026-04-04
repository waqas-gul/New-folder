import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../utils/api";

export interface Material {
  id: number;
  name: string;
  description?: string;
  unit: string;
  unit_price: number;
  quantity: number;
  created_at?: string;
}

export interface ProjectMaterial {
  id: number;
  project_id: number;
  material_id: number;
  quantity: number;
  material: Material;
  created_at?: string;
}

interface MaterialState {
  materials: Material[];
  projectMaterials: ProjectMaterial[];
  loading: boolean;
  error: null | string;
}

const initialState: MaterialState = {
  materials: [],
  projectMaterials: [],
  loading: false,
  error: null,
};

export const fetchMaterials = createAsyncThunk(
  "materials/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/materials/");
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch materials");
    }
  }
);

export const createMaterial = createAsyncThunk(
  "materials/create",
  async (
    data: { name: string; description?: string; unit: string; unit_price: number; quantity?: number },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post("/materials/", data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to create material");
    }
  }
);

export const updateMaterial = createAsyncThunk(
  "materials/update",
  async (
    { id, data }: { id: number; data: { name?: string; description?: string; unit?: string; unit_price?: number; quantity?: number } },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.put(`/materials/${id}`, data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to update material");
    }
  }
);

export const deleteMaterial = createAsyncThunk(
  "materials/delete",
  async (id: number, { rejectWithValue }) => {
    try {
      await api.delete(`/materials/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to delete material");
    }
  }
);

export const fetchProjectMaterials = createAsyncThunk(
  "materials/fetchProjectMaterials",
  async (projectId: number, { rejectWithValue }) => {
    try {
      const res = await api.get(`/materials/project/${projectId}/materials`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to fetch project materials");
    }
  }
);

export const addMaterialToProject = createAsyncThunk(
  "materials/addToProject",
  async (
    { projectId, data }: { projectId: number; data: { material_id: number; quantity: number } },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.post(`/materials/project/${projectId}/materials`, data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to add material to project");
    }
  }
);

export const removeMaterialFromProject = createAsyncThunk(
  "materials/removeFromProject",
  async ({ projectId, materialId }: { projectId: number; materialId: number }, { rejectWithValue }) => {
    try {
      await api.delete(`/materials/project/${projectId}/materials/${materialId}`);
      return { projectId, materialId };
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to remove material from project");
    }
  }
);

export const updateProjectMaterial = createAsyncThunk(
  "materials/updateProjectMaterial",
  async (
    { projectId, materialId, data }: { projectId: number; materialId: number; data: { material_id: number; quantity: number } },
    { rejectWithValue }
  ) => {
    try {
      const res = await api.put(`/materials/project/${projectId}/materials/${materialId}`, data);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to update project material");
    }
  }
);

const materialSlice = createSlice({
  name: "materials",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Materials
      .addCase(fetchMaterials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMaterials.fulfilled, (state, action) => {
        state.loading = false;
        state.materials = action.payload;
      })
      .addCase(fetchMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create Material
      .addCase(createMaterial.fulfilled, (state, action) => {
        state.materials.push(action.payload);
      })
      // Update Material
      .addCase(updateMaterial.fulfilled, (state, action) => {
        const index = state.materials.findIndex((m) => m.id === action.payload.id);
        if (index !== -1) {
          state.materials[index] = action.payload;
        }
      })
      // Delete Material
      .addCase(deleteMaterial.fulfilled, (state, action) => {
        state.materials = state.materials.filter((m) => m.id !== action.payload);
      })
      // Fetch Project Materials
      .addCase(fetchProjectMaterials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProjectMaterials.fulfilled, (state, action) => {
        state.loading = false;
        state.projectMaterials = action.payload;
      })
      .addCase(fetchProjectMaterials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Add Material to Project
      .addCase(addMaterialToProject.fulfilled, (state, action) => {
        state.projectMaterials.push(action.payload);
      })
      // Remove Material from Project
      .addCase(removeMaterialFromProject.fulfilled, (state, action) => {
        state.projectMaterials = state.projectMaterials.filter(
          (pm) => !(pm.project_id === action.payload.projectId && pm.material_id === action.payload.materialId)
        );
      })
      // Update Project Material
      .addCase(updateProjectMaterial.fulfilled, (state, action) => {
        const index = state.projectMaterials.findIndex((pm) => pm.id === action.payload.id);
        if (index !== -1) {
          state.projectMaterials[index] = action.payload;
        }
      });
  },
});

export default materialSlice.reducer;
