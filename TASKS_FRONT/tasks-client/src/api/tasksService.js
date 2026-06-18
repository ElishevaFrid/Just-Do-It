import api from "./apiClient";

export const getTasks = (page = 1, pageSize = 10) => {
  return api.get("/tasks", {
    params: {
      page,
      pageSize,
    },
  });
};

export const getTaskById = (id) => {
  return api.get(`/tasks/${id}`);
};

export const createTask = (task) => {
  return api.post("/tasks", task);
};

export const updateTask = (id, task) => {
  return api.put(`/tasks/${id}`, task);
};
export const updateTaskStatus = (id, status) => {
  return api.patch(`/tasks/${id}/status`, {
    status,
  });
}

export const updateTaskPriority = (id, priority) => {
  return api.patch(`/tasks/${id}/priority`, { priority });
}

export const deleteTask = (id) => {
  return api.delete(`/tasks/${id}`);
};

export const createTasksFromText = (text) => {
  return api.post("/tasks/bulk", { text });
};

export const createTasksFromSmartText = (text) => {
  return api.post("/tasks/smart-create", { text });
};

