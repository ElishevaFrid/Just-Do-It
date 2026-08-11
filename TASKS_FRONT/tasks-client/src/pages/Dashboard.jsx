import { useEffect, useState, useRef } from "react";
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
  Paper,
  useTheme,
  useMediaQuery,
  IconButton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import SpeedIcon from "@mui/icons-material/Speed";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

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
import { TASK_STATUS } from "../constants/taskStatus";

import TaskCard from "../components/tasks/TaskCard";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskSection from "../components/tasks/TaskSection";
import TaskDetailsDrawer from "../components/tasks/TaskDetailsDrawer";
import TaskForm from "../components/tasks/TaskForm";
import ConfirmDialog from "../components/common/ConfirmDialog";
import SmartTaskModal from "../components/tasks/SmartTaskModal";

function Dashboard() {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const isSmDown = useMediaQuery(theme.breakpoints.down("sm"));

  const workspaces = useAppSelector((state) => state.user.workspaces);
  const selectedWorkspaceId = useAppSelector(
    (state) => state.user.selectedWorkspaceId
  );

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [smartModalOpen, setSmartModalOpen] = useState(false);
  const [smartLoading, setSmartLoading] = useState(false);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [activeView, setActiveView] = useState("all");
  const [filters, setFilters] = useState({ status: "all", priority: "all" });
  const [sortBy, setSortBy] = useState("createdAt");
  const [detailsTask, setDetailsTask] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [showAllSections, setShowAllSections] = useState({
    todo: false,
    inProgress: false,
    done: false,
  });

  const todoRef = useRef(null);
  const inProgressRef = useRef(null);
  const doneRef = useRef(null);

  const statusMap = {
    todo: TASK_STATUS.TODO,
    in_progress: TASK_STATUS.IN_PROGRESS,
    done: TASK_STATUS.DONE,
  };

  const priorityOrder = {
    Critical: 0,
    High: 1,
    Medium: 2,
    Low: 3,
    "": 4,
    undefined: 4,
  };

  const getFilteredTasks = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return tasks
      .filter((task) => {
        if (activeView === "today") {
          if (!task.dueDate) return false;
          const due = new Date(task.dueDate);
          due.setHours(0, 0, 0, 0);
          return due.getTime() === today.getTime();
        }

        if (activeView === "important") {
          return task.priority === "Critical" || task.priority === "High";
        }

        if (activeView === "in_progress") {
          return task.status === TASK_STATUS.IN_PROGRESS;
        }

        if (activeView === "completed") {
          return task.status === TASK_STATUS.DONE;
        }

        return true;
      })
      .filter((task) => {
        if (filters.status === "all") return true;
        return task.status === statusMap[filters.status];
      })
      .filter((task) => {
        if (filters.priority === "all") return true;
        return task.priority === filters.priority;
      });
  };

  const sortTasks = (taskList) => {
    return [...taskList].sort((a, b) => {
      if (sortBy === "priority") {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }

      if (sortBy === "dueDate") {
        const aDate = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
        const bDate = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;
        return aDate - bDate;
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  };

  const filteredTasks = sortTasks(getFilteredTasks());
  const todoTasks = filteredTasks.filter((task) => task.status === TASK_STATUS.TODO);
  const inProgressTasks = filteredTasks.filter(
    (task) => task.status === TASK_STATUS.IN_PROGRESS
  );
  const doneTasks = filteredTasks.filter((task) => task.status === TASK_STATUS.DONE);

  const openTaskDetails = (task) => {
    setDetailsTask(task);
    setDetailsOpen(true);
  };

  const closeTaskDetails = () => {
    setDetailsOpen(false);
    setDetailsTask(null);
  };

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
        await createTask(payload);
      }

      setFormOpen(false);
      setEditTask(null);
      loadTasks();
    } catch (err) {
      console.log(err);
    }
  };

  const handleEdit = (task) => {
    setEditTask(task);
    setFormOpen(true);
  };

  const onToggleComplete = async (task) => {
    try {
      const newStatus = task.status === 2 ? 1 : 2;

      await updateTaskStatus(task.id, newStatus);

      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, status: newStatus } : t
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
      await updateTaskPriority(task.id, newPriority);
      setTasks((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, priority: newPriority } : t
        )
      );
    } catch (err) {
      console.log(err);
    }
  };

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

  const scrollSection = (section, direction) => {
    const sectionRef =
      section === "todo"
        ? todoRef.current
        : section === "inProgress"
        ? inProgressRef.current
        : doneRef.current;

    if (!sectionRef) return;

    const scrollAmount = 320;
    sectionRef.scrollBy({
      left: direction === "next" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  };

  const renderSection = (sectionKey, title, subtitle, tasks, sectionRef) => {
    if (!tasks.length) {
      return null;
    }

    const showAll = showAllSections[sectionKey];
    const showAllAvailable = tasks.length > 3;

    return (
      <TaskSection
        key={sectionKey}
        title={title}
        subtitle={subtitle}
        count={tasks.length}
        action={
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
            {showAllAvailable && !showAll ? (
              <Box display="flex" alignItems="center" gap={1}>
                <IconButton
                  size="small"
                  onClick={() => scrollSection(sectionKey, "prev")}
                  sx={{ bgcolor: "#F8FAFC", border: "1px solid #E2E8F0", color: "#475569" }}
                >
                  <ChevronLeftIcon fontSize="small" />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => scrollSection(sectionKey, "next")}
                  sx={{ bgcolor: "#F8FAFC", border: "1px solid #E2E8F0", color: "#475569" }}
                >
                  <ChevronRightIcon fontSize="small" />
                </IconButton>
              </Box>
            ) : null}
            {showAllAvailable && (
              <Button
                size="small"
                variant="text"
                onClick={() =>
                  setShowAllSections((prev) => ({
                    ...prev,
                    [sectionKey]: !prev[sectionKey],
                  }))
                }
                sx={{ textTransform: "none", color: "#4F46E5", fontWeight: 700 }}
              >
                {showAll ? "הצג מבנה קומפקטי" : "הצג הכל →"}
              </Button>
            )}
          </Box>
        }
      >
        {showAll ? (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, minmax(0, 1fr))",
                md: "repeat(3, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onDelete={handleDeleteClick}
                onEdit={handleEdit}
                onChangeStatus={handleChangeStatus}
                onChangePriority={handleChangePriority}
                onOpenDetails={openTaskDetails}
              />
            ))}
          </Box>
        ) : (
          <Box
            ref={sectionRef}
            sx={{
              display: "flex",
              gap: 2,
              overflowX: "auto",
              py: 1,
              pr: 1,
              scrollBehavior: "smooth",
              '&::-webkit-scrollbar': {
                height: 8,
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: "#CBD5E1",
                borderRadius: 99,
              },
              scrollbarWidth: "thin",
              scrollbarColor: "#CBD5E1 transparent",
            }}
          >
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onDelete={handleDeleteClick}
                onEdit={handleEdit}
                onChangeStatus={handleChangeStatus}
                onChangePriority={handleChangePriority}
                onOpenDetails={openTaskDetails}
              />
            ))}
          </Box>
        )}
      </TaskSection>
    );
  };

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
        width: "100%",
        minHeight: "90vh",
        backgroundColor: "#F8FAFC",
        pt: { xs: 9, md: 10 },
        pb: 6,
        px: { xs: 2, md: 3 },
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 1200, mx: "auto", display: "flex", flexDirection: "column", gap: 3 }}>
        <Paper
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 4,
            backgroundColor: "#FFFFFF",
            border: "1px solid #E2E8F0",
            boxShadow: "0 18px 50px rgba(15, 23, 42, 0.06)",
          }}
        >
          <Box display="flex" flexDirection={{ xs: "column", md: "row" }} alignItems={{ xs: "flex-start", md: "center" }} justifyContent="space-between" gap={3}>
            <Box>
              <Typography variant="h4" fontWeight={800} sx={{ color: "#172033" }}>
                המשימות שלי
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ mt: 1, maxWidth: 640 }}>
                נהל את המשימות החשובות שלך במקום אחד. ראה מה דורש תשומת לב, מה בתהליך ואיך המשימות מתקדמות.
              </Typography>
            </Box>

            <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
              <FormControl
                variant="outlined"
                sx={{ minWidth: 220, backgroundColor: "#F8FAFC", borderRadius: 2 }}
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
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setEditTask(null);
                  setFormOpen(true);
                }}
                sx={{
                  textTransform: "none",
                  borderRadius: 3,
                  bgcolor: "#4F46E5",
                  color: "#fff",
                  px: 3,
                  py: 1.25,
                  fontWeight: 700,
                  '&:hover': {
                    bgcolor: "#4338CA",
                  },
                }}
              >
                הוספת משימה
              </Button>
              <Button
                variant="outlined"
                startIcon={<SpeedIcon />}
                onClick={() => setSmartModalOpen(true)}
                sx={{
                  textTransform: "none",
                  borderRadius: 3,
                  minWidth: 160,
                  borderColor: "#E2E8F0",
                  color: "#172033",
                }}
              >
                הזנה חכמה
              </Button>
            </Box>
          </Box>

          <Box display="grid" gridTemplateColumns={{ xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" }} gap={2} mt={4}>
            <Paper sx={{ p: 2, borderRadius: 3, bgcolor: "#F8FAFC", border: "1px solid #E2E8F0" }}>
              <Typography variant="caption" color="text.secondary">
                סה"כ משימות
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                {filteredTasks.length}
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, borderRadius: 3, bgcolor: "#F8FAFC", border: "1px solid #E2E8F0" }}>
              <Typography variant="caption" color="text.secondary">
                לביצוע
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                {todoTasks.length}
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, borderRadius: 3, bgcolor: "#F8FAFC", border: "1px solid #E2E8F0" }}>
              <Typography variant="caption" color="text.secondary">
                בתהליך
              </Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>
                {inProgressTasks.length}
              </Typography>
            </Paper>
          </Box>
        </Paper>

        {tasks.length === 0 ? (
          <Paper
            sx={{
              p: 6,
              borderRadius: 4,
              textAlign: "center",
              backgroundColor: "#ffffff",
              border: "1px solid #E2E8F0",
              boxShadow: "0 16px 40px rgba(15, 23, 42, 0.06)",
            }}
          >
            <Typography variant="h5" fontWeight={700} color="text.primary">
              אין כרגע משימות
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 600, mx: "auto" }}>
              הוסף משימה חדשה כדי להתחיל לנהל את העבודה שלך בצורה מסודרת ונוחה.
            </Typography>
            <Button
              variant="contained"
              size="large"
              sx={{
                mt: 4,
                textTransform: "none",
                borderRadius: 3,
                bgcolor: "#4F46E5",
                '&:hover': {
                  bgcolor: "#4338CA",
                },
              }}
              onClick={() => {
                setEditTask(null);
                setFormOpen(true);
              }}
            >
              + הוספת משימה
            </Button>
          </Paper>
        ) : filteredTasks.length === 0 ? (
          <Paper
            sx={{
              p: 6,
              borderRadius: 4,
              textAlign: "center",
              backgroundColor: "#ffffff",
              border: "1px solid #E2E8F0",
              boxShadow: "0 16px 40px rgba(15, 23, 42, 0.06)",
            }}
          >
            <Typography variant="h5" fontWeight={700} color="text.primary">
              אין משימות התואמות לסינון
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1, maxWidth: 600, mx: "auto" }}>
              נסו לשנות את הקריטריונים או להסיר חלק מהסינונים כדי לראות את המשימות.
            </Typography>
          </Paper>
        ) : (
          <Box display="flex" flexDirection="column" gap={4}>
            {renderSection("todo", "לביצוע", "משימות שמחכות להתחלה", todoTasks, todoRef)}
            {renderSection(
              "inProgress",
              "בתהליך",
              "משימות שמתקדמות",
              inProgressTasks,
              inProgressRef
            )}
            {renderSection("done", "הושלמו", "משימות שסומנו כהושלמו", doneTasks, doneRef)}
          </Box>
        )}

        <TaskDetailsDrawer
          open={detailsOpen}
          onClose={closeTaskDetails}
          task={detailsTask}
        />

        <TaskForm
          open={formOpen}
          onClose={() => {
            setFormOpen(false);
            setEditTask(null);
          }}
          onSubmit={handleSubmit}
          initialData={editTask}
        />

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

        <SmartTaskModal
          open={smartModalOpen}
          onClose={() => setSmartModalOpen(false)}
          onSubmit={handleSmartTaskSubmit}
          loading={smartLoading}
        />

        <Snackbar
          open={notification.open}
          autoHideDuration={6000}
          onClose={() => setNotification({ ...notification, open: false })}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <MuiAlert
            onClose={() => setNotification({ ...notification, open: false })}
            severity={notification.severity}
            sx={{ width: "100%" }}
          >
            {notification.message}
          </MuiAlert>
        </Snackbar>
      </Box>
    </Box>
  );
}

export default Dashboard;

