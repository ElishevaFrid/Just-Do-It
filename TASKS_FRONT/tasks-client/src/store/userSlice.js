import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { registerUser as registerUserApi, loginUser as loginUserApi } from '../api/authService';
import {
  getWorkspaces,
  getWorkspaceInvitations,
  respondToInvitation as respondToInvitationApi,
  createWorkspace as createWorkspaceApi,
} from '../api/workspacesService';

const getStoredActiveWorkspaceId = () => {
  const value = localStorage.getItem('activeWorkspaceId');
  const parsed = value ? parseInt(value, 10) : NaN;
  return Number.isInteger(parsed) ? parsed : null;
};

const initialState = {
  currentUser: null,
  workspaces: [],
  selectedWorkspaceId: getStoredActiveWorkspaceId(),
  invitations: [],
  token: localStorage.getItem('authToken') || null,
  status: 'idle',
  error: null,
  isHydrated: false,
};

export const hydrateAuth = createAsyncThunk(
  'user/hydrateAuth',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('authToken');
      const userJson = localStorage.getItem('currentUser');
      const workspacesJson = localStorage.getItem('workspaces');
      const invitationsJson = localStorage.getItem('invitations');

      if (token && userJson) {
        const user = JSON.parse(userJson);
        const workspaces = workspacesJson ? JSON.parse(workspacesJson) : [];
        const invitations = invitationsJson ? JSON.parse(invitationsJson) : [];
        return {
          user,
          token,
          workspaces,
          invitations,
          selectedWorkspaceId: getStoredActiveWorkspaceId(),
        };
      }
      return null;
    } catch (error) {
      console.error('Failed to hydrate auth:', error);
      return rejectWithValue('Unable to restore session.');
    }
  }
);

const parseAuthResponse = (data) => {
  const { token, user, workspaces, invitations, ...rest } = data;
  const currentUser = user ?? rest;
  return {
    token,
    user: currentUser,
    workspaces: workspaces ?? [],
    invitations: invitations ?? [],
  };
};

export const registerUser = createAsyncThunk(
  'user/registerUser',
  async (userData, { rejectWithValue }) => {
    try {
      const response = await registerUserApi(userData);
      const auth = parseAuthResponse(response.data);

      localStorage.setItem('authToken', auth.token);
      localStorage.setItem('currentUser', JSON.stringify(auth.user));
      localStorage.setItem('workspaces', JSON.stringify(auth.workspaces));
      localStorage.setItem('invitations', JSON.stringify(auth.invitations));
      localStorage.removeItem('activeWorkspaceId');

      return auth;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Unable to register user.';
      return rejectWithValue(message);
    }
  }
);

export const loginUser = createAsyncThunk(
  'user/loginUser',
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await loginUserApi(credentials);
      const auth = parseAuthResponse(response.data);

      localStorage.setItem('authToken', auth.token);
      localStorage.setItem('currentUser', JSON.stringify(auth.user));
      localStorage.setItem('workspaces', JSON.stringify(auth.workspaces));
      localStorage.setItem('invitations', JSON.stringify(auth.invitations));
      localStorage.removeItem('activeWorkspaceId');

      return auth;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Unable to login.';
      return rejectWithValue(message);
    }
  }
);

export const fetchWorkspaces = createAsyncThunk(
  'user/fetchWorkspaces',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getWorkspaces();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to fetch workspaces.'
      );
    }
  }
);

export const fetchInvitations = createAsyncThunk(
  'user/fetchInvitations',
  async (_, { rejectWithValue }) => {
    try {
      const response = await getWorkspaceInvitations();
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to fetch invitations.'
      );
    }
  }
);

export const respondToInvitation = createAsyncThunk(
  'user/respondToInvitation',
  async ({ invitationId, accepted }, { rejectWithValue }) => {
    try {
      const response = await respondToInvitationApi(invitationId, accepted);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to respond to invitation.'
      );
    }
  }
);

export const createWorkspace = createAsyncThunk(
  'user/createWorkspace',
  async (name, { rejectWithValue }) => {
    try {
      const response = await createWorkspaceApi(name);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          'Unable to create workspace.'
      );
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setCurrentUser(state, action) {
      state.currentUser = action.payload;
      localStorage.setItem('currentUser', JSON.stringify(action.payload));
    },
    setSelectedWorkspaceId(state, action) {
      state.selectedWorkspaceId = action.payload ?? null;
      if (action.payload == null) {
        localStorage.removeItem('activeWorkspaceId');
      } else {
        localStorage.setItem('activeWorkspaceId', action.payload.toString());
      }
    },
    clearAuth(state) {
      state.currentUser = null;
      state.workspaces = [];
      state.selectedWorkspaceId = null;
      state.invitations = [];
      state.token = null;
      state.status = 'idle';
      state.error = null;
      state.isHydrated = true;
      localStorage.removeItem('authToken');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('workspaces');
      localStorage.removeItem('invitations');
      localStorage.removeItem('activeWorkspaceId');
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.isHydrated = true;
        if (action.payload) {
          state.currentUser = action.payload.user;
          state.token = action.payload.token;
          state.workspaces = action.payload.workspaces ?? [];
          state.invitations = action.payload.invitations ?? [];
          state.selectedWorkspaceId = action.payload.selectedWorkspaceId;
          state.status = 'succeeded';
        } else {
          state.status = 'idle';
        }
      })
      .addCase(hydrateAuth.rejected, (state) => {
        state.isHydrated = true;
        state.status = 'idle';
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentUser = action.payload.user;
        state.token = action.payload.token;
        state.workspaces = action.payload.workspaces ?? [];
        state.invitations = action.payload.invitations ?? [];
        state.selectedWorkspaceId = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.currentUser = action.payload.user;
        state.token = action.payload.token;
        state.workspaces = action.payload.workspaces ?? [];
        state.invitations = action.payload.invitations ?? [];
        state.selectedWorkspaceId = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })
      .addCase(fetchWorkspaces.fulfilled, (state, action) => {
        state.workspaces = action.payload ?? [];
        if (
          state.selectedWorkspaceId != null &&
          !state.workspaces.some((workspace) => workspace.id === state.selectedWorkspaceId)
        ) {
          state.selectedWorkspaceId = null;
          localStorage.removeItem('activeWorkspaceId');
        }
      })
      .addCase(fetchInvitations.fulfilled, (state, action) => {
        state.invitations = action.payload ?? [];
        localStorage.setItem('invitations', JSON.stringify(state.invitations));
      })
      .addCase(respondToInvitation.fulfilled, (state, action) => {
        const invitationId = action.payload.invitationId;
        state.invitations = state.invitations.filter((inv) => inv.id !== invitationId);

        if (action.payload.workspace) {
          state.workspaces = [...state.workspaces, action.payload.workspace];
          localStorage.setItem('workspaces', JSON.stringify(state.workspaces));
        }

        localStorage.setItem('invitations', JSON.stringify(state.invitations));
      })
      .addCase(createWorkspace.fulfilled, (state, action) => {
        state.workspaces = [...state.workspaces, action.payload];
        localStorage.setItem('workspaces', JSON.stringify(state.workspaces));
      });
  },
});

export const { setCurrentUser, setSelectedWorkspaceId, clearAuth } = userSlice.actions;
export default userSlice.reducer;

