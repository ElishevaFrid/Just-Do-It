import {
  Paper,
  Typography,
  Box,
  Chip,
  IconButton,
  Checkbox,
  Menu,
  MenuItem,
  Stack,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";

import {
  TASK_STATUS,
  TASK_STATUS_LABEL,
  TASK_STATUS_COLOR,
} from "../../constants/taskStatus";

const PRIORITY_MAP = {
  High: { label: "גבוה", color: "#EF4444" },
  Medium: { label: "בינוני", color: "#F59E0B" },
  Low: { label: "נמוך", color: "#22C55E" },
  Critical: { label: "קריטי", color: "#EF4444" },
};

const priorities = Object.keys(PRIORITY_MAP);

const getPriorityAccent = (priority) => {
  return PRIORITY_MAP[priority]?.color ?? "#94A3B8";
};

const formatDueLabel = (dueDate, status) => {
  if (!dueDate) return "ללא תאריך יעד";
  const date = new Date(dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const formatted = date.toLocaleDateString("he-IL", {
    day: "numeric",
    month: "short",
  });

  if (status !== TASK_STATUS.DONE && date < today) {
    return `אחרון ${formatted}`;
  }

  return formatted;
};

function TaskCard({
  task,
  onDelete,
  onEdit,
  onChangeStatus,
  onChangePriority,
  onOpenDetails,
}) {
  const theme = useTheme();
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [statusAnchor, setStatusAnchor] = useState(null);
  const [priorityAnchor, setPriorityAnchor] = useState(null);

  const statusOpen = Boolean(statusAnchor);
  const priorityOpen = Boolean(priorityAnchor);
  const menuOpen = Boolean(menuAnchor);

  const isDone = task.status === TASK_STATUS.DONE;
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== TASK_STATUS.DONE;
  const priorityColor = getPriorityAccent(task.priority);

  const handleMenuClose = () => setMenuAnchor(null);

  const handleEditClick = () => {
    onEdit?.(task);
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    onDelete?.(task.id);
    handleMenuClose();
  };

  const handleStatusChange = (newStatus) => {
    onChangeStatus(task, newStatus);
    setStatusAnchor(null);
  };

  const handlePriorityChange = (p) => {
    onChangePriority(task, p);
    setPriorityAnchor(null);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        minWidth: { xs: 260, sm: 280, md: 320 },
        maxWidth: 320,
        flex: "0 0 auto",
        borderRadius: 3,
        border: "1px solid #E2E8F0",
        position: "relative",
        opacity: isDone ? 0.75 : 1,
        backgroundColor: isDone ? "#F8FAFC" : "#FFFFFF",
        transition: "all 0.2s ease",
        cursor: "default",
        '&:hover': {
          transform: "translateY(-2px)",
          boxShadow: "0 16px 40px rgba(15, 23, 42, 0.08)",
        },
      }}
    >
      <Box
        sx={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: 4,
          backgroundColor: priorityColor,
          borderTopRightRadius: theme.direction === "rtl" ? 0 : 12,
          borderBottomRightRadius: theme.direction === "rtl" ? 0 : 12,
          borderTopLeftRadius: theme.direction === "rtl" ? 12 : 0,
          borderBottomLeftRadius: theme.direction === "rtl" ? 12 : 0,
          right: theme.direction === "rtl" ? "auto" : 0,
          left: theme.direction === "rtl" ? 0 : "auto",
        }}
      />

      <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap={2}>
        <Box display="flex" gap={1} alignItems="flex-start" sx={{ width: "100%" }}>
          <Checkbox
            checked={isDone}
            onChange={() =>
              onChangeStatus(task, isDone ? TASK_STATUS.TODO : TASK_STATUS.DONE)
            }
            sx={{ mt: 0.5, p: 0.5 }}
          />
          <Box
            sx={{ width: "100%", cursor: "pointer" }}
            onClick={() => onOpenDetails?.(task)}
          >
            <Typography
              variant="subtitle1"
              fontWeight={700}
              sx={{
                textDecoration: isDone ? "line-through" : "none",
                mb: 0.75,
                color: isDone ? "text.disabled" : "text.primary",
              }}
            >
              {task.title}
            </Typography>
            <Typography
              variant="body2"
              color={isDone ? "text.disabled" : "text.secondary"}
              sx={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {task.description || "ללא תיאור"}
            </Typography>
          </Box>
        </Box>

        <Box>
          <IconButton onClick={(event) => setMenuAnchor(event.currentTarget)} size="small">
            <MoreVertIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Stack direction="row" flexWrap="wrap" gap={1} mt={2}>
        <Chip
          label={TASK_STATUS_LABEL[task.status]}
          size="small"
          onClick={(e) => setStatusAnchor(e.currentTarget)}
          sx={{
            backgroundColor: `${TASK_STATUS_COLOR[task.status]}20`,
            color: TASK_STATUS_COLOR[task.status],
            fontWeight: 600,
            cursor: "pointer",
            borderRadius: 1.5,
          }}
        />
        <Chip
          label={task.priority ? PRIORITY_MAP[task.priority]?.label || task.priority : "ללא עדיפות"}
          size="small"
          onClick={(e) => setPriorityAnchor(e.currentTarget)}
          sx={{
            backgroundColor: `${priorityColor}20`,
            color: priorityColor,
            fontWeight: 600,
            cursor: "pointer",
            borderRadius: 1.5,
          }}
        />
      </Stack>

      <Box mt={2} display="flex" justifyContent="space-between" alignItems="center" gap={1}>
        <Box display="flex" alignItems="center" gap={0.75}>
          <CalendarTodayIcon sx={{ fontSize: 16, color: isOverdue ? "error.main" : "text.secondary" }} />
          <Typography variant="caption" color={isOverdue ? "error.main" : "text.secondary"}>
            {formatDueLabel(task.dueDate, task.status)}
          </Typography>
        </Box>
        <Typography
          variant="caption"
          color={task.status === TASK_STATUS.DONE ? "success.main" : "text.secondary"}
          sx={{ fontWeight: 600 }}
        >
          {TASK_STATUS_LABEL[task.status]}
        </Typography>
      </Box>

      <Menu
        anchorEl={statusAnchor}
        open={statusOpen}
        onClose={() => setStatusAnchor(null)}
      >
        {Object.values(TASK_STATUS).map((status) => (
          <MenuItem key={status} onClick={() => handleStatusChange(status)}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: TASK_STATUS_COLOR[status],
                mr: 1,
              }}
            />
            {TASK_STATUS_LABEL[status]}
          </MenuItem>
        ))}
      </Menu>

      <Menu anchorEl={menuAnchor} open={menuOpen} onClose={handleMenuClose}>
        <MenuItem onClick={handleEditClick}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          ערוך
        </MenuItem>
        <MenuItem onClick={handleDeleteClick}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          מחק
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={priorityAnchor}
        open={priorityOpen}
        onClose={() => setPriorityAnchor(null)}
      >
        {priorities.map((p) => (
          <MenuItem key={p} onClick={() => handlePriorityChange(p)}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                backgroundColor: getPriorityAccent(p),
                mr: 1,
              }}
            />
            {PRIORITY_MAP[p].label}
          </MenuItem>
        ))}
      </Menu>
    </Paper>
  );
}

export default TaskCard;