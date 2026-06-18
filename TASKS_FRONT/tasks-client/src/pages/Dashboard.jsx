import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Snackbar,
  Alert as MuiAlert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SpeedIcon from "@mui/icons-material/Speed";

import {
  getTasks,
  deleteTask,
  createTask,
  updateTask,
  updateTaskPriority,
  updateTaskStatus,
  createTasksFromSmartText,
} from "../api/tasksService";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setSelectedWorkspaceId } from "../store/userSlice";

import TaskCard from "../components/tasks/TaskCard";
import TaskForm from "../components/tasks/TaskForm";
import ConfirmDialog from "../components/common/ConfirmDialog";
import SmartTaskModal from "../components/tasks/SmartTaskModal";

function Dashboard() {
  const dispatch = useAppDispatch();
  const workspaces = useAppSelector((state) => state.user.workspaces);
  const selectedWorkspaceId = useAppSelector(
    (state) => state.user.selectedWorkspaceId
  );

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form
  const [formOpen, setFormOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);

  // Delete dialog
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);

  // Smart Task Dialog
  const [smartModalOpen, setSmartModalOpen] = useState(false);
  const [smartLoading, setSmartLoading] = useState(false);

  // Notification
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // =========================
  // Load tasks
  // =========================
  const loadTasks = async () => {
    try {
      setLoading(true);
      const res = await getTasks(1, 10);
      setTasks(res.data);
    } catch (err) {
      console.log("Error loading tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [selectedWorkspaceId]);

  // =========================
  // Create / Update
  // =========================
  const handleSubmit = async (task) => {
    try {
      const payload = {
        title: task.title,
        description: task.description,
        status: task.status,
      };

      if (task.id) {
        await updateTask(task.id, payload);
      } else {
        // Backend extracts userId from JWT token automatically
        await createTask(payload);
      }

      setFormOpen(false);
      setEditTask(null);
      loadTasks();
    } catch (err) {
      console.log(err);
    }
  };

  // =========================
  // Edit
  // =========================
  const handleEdit = (task) => {
    setEditTask(task);
    setFormOpen(true);
  };
  const onToggleComplete = async (task) => {
    try {
      const newStatus = task.status === 2 ? 1 : 2;

      await updateTaskStatus(task.id, newStatus);

      setTasks(prev =>
        prev.map(t =>
          t.id === task.id
            ? { ...t, status: newStatus }
            : t
        )
      );
    } catch (err) {
      console.log(err);
    }
  };
  const handleChangeStatus = async (task, newStatus) => {
    try {
      await updateTask(task.id, { status: newStatus });

      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, status: newStatus } : t
        )
      );
    } catch (err) {
      console.log(err);
    }
  };
  const handleChangePriority = async (task, newPriority) => {
    try {
      await updateTaskPriority(task.id, newPriority)
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id
            ? { ...t, priority: newPriority }
            : t
        )
      );
    }

    catch (err) { }
  }

  // =========================
  // Delete flow
  // =========================
  const handleDeleteClick = (taskId) => {
    setSelectedTask(taskId);
    setConfirmOpen(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteTask(selectedTask);

      setConfirmOpen(false);
      setSelectedTask(null);

      loadTasks();
    } catch (err) {
      console.log(err);
    }
  };

  // =========================
  // Quick Task Creation
  // =========================
  const handleSmartTaskSubmit = async (text) => {
    try {
      setSmartLoading(true);
      const response = await createTasksFromSmartText(text);
      const createdCount = response.data.length;

      setNotification({
        open: true,
        message: `נוצרו ${createdCount} משימות חכמות בהצלחה!`,
        severity: "success",
      });

      setSmartModalOpen(false);
      loadTasks();
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        err.message ||
        "שגיאה ביצירת המשימות החכמות";

      setNotification({
        open: true,
        message: errorMessage,
        severity: "error",
      });
      throw err;
    } finally {
      setSmartLoading(false);
    }
  };

  // =========================
  // Loading
  // =========================
  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={5}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        paddingTop: '100px',
        paddingBottom: '40px',
        paddingX: 2,
      }}
    >
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="flex-start"
        maxWidth="900px"
        margin="0 auto"
      >

        {/* Header */}
        <Typography
          variant="h3"
          fontWeight="bold"
          mb={1}
          sx={{
            color: '#ffffff',
            textAlign: 'center',
            textShadow: '0 2px 4px rgba(0,0,0,0.1)',
          }}
        >
          המשימות שלי
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: 'rgba(255,255,255,0.8)',
            mb: 2,
            textAlign: 'center',
          }}
        >
          נהל את המשימות שלך בקלות וביעילות 📋
        </Typography>

        <FormControl
          variant="outlined"
          sx={{ minWidth: 240, mb: 4, backgroundColor: '#ffffff', borderRadius: 1 }}
          size="small"
        >
          <InputLabel id="workspace-select-label">סביבה</InputLabel>
          <Select
            labelId="workspace-select-label"
            label="סביבה"
            value={selectedWorkspaceId ?? ""}
            onChange={(event) =>
              dispatch(
                setSelectedWorkspaceId(
                  event.target.value === "" ? null : event.target.value
                )
              )
            }
          >
            <MenuItem value="">אישי</MenuItem>
            {workspaces.map((workspace) => (
              <MenuItem key={workspace.id} value={workspace.id}>
                {workspace.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Add buttons */}
        <Box sx={{ display: 'flex', gap: 2, mb: 4, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{
              bgcolor: '#ffffff',
              color: '#667eea',
              fontWeight: 'bold',
              padding: '12px 32px',
              fontSize: '16px',
              borderRadius: '8px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
              '&:hover': {
                bgcolor: '#f5f5f5',
                boxShadow: '0 6px 20px rgba(0,0,0,0.3)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease',
            }}
            onClick={() => {
              setEditTask(null);
              setFormOpen(true);
            }}
          >
            הוספת משימה
          </Button>

          <Button
            variant="outlined"
            startIcon={<SpeedIcon />}
            sx={{
              borderColor: '#ffffff',
              color: '#ffffff',
              fontWeight: 'bold',
              padding: '12px 32px',
              fontSize: '16px',
              borderRadius: '8px',
              '&:hover': {
                borderColor: '#f5f5f5',
                bgcolor: 'rgba(255,255,255,0.1)',
                transform: 'translateY(-2px)',
              },
              transition: 'all 0.3s ease',
            }}
            onClick={() => setSmartModalOpen(true)}
          >
            הזנה חכמה
          </Button>
        </Box>

        {/* Tasks list */}
        <Box
          display="flex"
          flexDirection="column"
          gap={3}
          width="100%"
        >

          {tasks.length === 0 ? (
            <Box
              sx={{
                backgroundColor: 'rgba(255,255,255,0.95)',
                borderRadius: '12px',
                padding: '60px 20px',
                textAlign: 'center',
                boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
              }}
            >
              <Typography
                variant="h6"
                color="text.secondary"
              >
                אין משימות להצגה 😴
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                התחל בלחיצה על כפתור "הוספת משימה"
              </Typography>
            </Box>
          ) : (
            tasks.map((task) => (
              <Box key={task.id}>
                <TaskCard
                  task={task}
                  onDelete={handleDeleteClick}
                  onEdit={handleEdit}
                  onChangeStatus={handleChangeStatus}
                  onChangePriority={handleChangePriority}
                />
              </Box>
            ))
          )}

        </Box>

      </Box>

      {/* Task Form (Create/Edit) */}
      <TaskForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditTask(null);
        }}
        onSubmit={handleSubmit}
        initialData={editTask}
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        open={confirmOpen}
        title="מחיקת משימה"
        description="האם אתה בטוח שברצונך למחוק את המשימה?"
        confirmText="מחק"
        cancelText="ביטול"
        type="error"
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmOpen(false)}
      />

      {/* Smart Task Modal */}
      <SmartTaskModal
        open={smartModalOpen}
        onClose={() => setSmartModalOpen(false)}
        onSubmit={handleSmartTaskSubmit}
        loading={smartLoading}
      />

      {/* Notification Snackbar */}
      <Snackbar
        open={notification.open}
        autoHideDuration={6000}
        onClose={() => setNotification({ ...notification, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <MuiAlert
          onClose={() => setNotification({ ...notification, open: false })}
          severity={notification.severity}
          sx={{ width: '100%' }}
        >
          {notification.message}
        </MuiAlert>
      </Snackbar>

    </Box>
  );
}

export default Dashboard;