import {
  Paper,
  Typography,
  Box,
  Chip,
  IconButton,
  Checkbox,
  Menu,
  MenuItem,
} from "@mui/material";
import { useState } from "react";

import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";

import {
  TASK_STATUS,
  TASK_STATUS_LABEL,
  TASK_STATUS_COLOR,
} from "../../constants/taskStatus";

function TaskCard({
  task,
  onDelete,
  onEdit,
  onChangeStatus,
  onChangePriority,
}) {
  const [statusAnchor, setStatusAnchor] = useState(null);
  const [priorityAnchor, setPriorityAnchor] = useState(null);

  const statusOpen = Boolean(statusAnchor);
  const priorityOpen = Boolean(priorityAnchor);

  const isDone = task.status === TASK_STATUS.DONE;

  const priorities = ["Low", "Medium", "High", "Critical"];

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Low":
        return "#22c55e";
      case "Medium":
        return "#3b82f6";
      case "High":
        return "#f59e0b";
      case "Critical":
        return "#ef4444";
      default:
        return "#9ca3af";
    }
  };

  const priorityColor = getPriorityColor(task.priority);

  // ===== STATUS =====
  const handleStatusChange = (newStatus) => {
    onChangeStatus(task, newStatus);
    setStatusAnchor(null);
  };

  // ===== PRIORITY =====
  const handlePriorityChange = (p) => {
    onChangePriority(task, p);
    setPriorityAnchor(null);
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 3,
        border: "1px solid rgba(0,0,0,0.06)",
        position: "relative",
        opacity: isDone ? 0.65 : 1,
        backgroundColor: isDone ? "#f9fafb" : "#fff",
        transition: "all 0.2s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 12px 30px rgba(0,0,0,0.12)",
        },
      }}
    >
      {/* LEFT PRIORITY BAR */}
      <Box
        sx={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: "5px",
          backgroundColor: priorityColor,
        }}
      />

      {/* HEADER */}
      <Box display="flex" justifyContent="space-between">
        {/* LEFT SIDE */}
        <Box display="flex" gap={1.2} alignItems="flex-start">
          {/* STATUS CHECKBOX */}
          <Checkbox
            checked={isDone}
            onChange={() =>
              onChangeStatus(
                task,
                isDone ? TASK_STATUS.TODO : TASK_STATUS.DONE
              )
            }
          />

          <Box>
            <Typography
              fontWeight={600}
              sx={{
                textDecoration: isDone ? "line-through" : "none",
              }}
            >
              {task.title}
            </Typography>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                textDecoration: isDone ? "line-through" : "none",
              }}
            >
              {task.description}
            </Typography>
          </Box>
        </Box>

        {/* ACTIONS */}
        <Box display="flex" gap={1}>
          <IconButton onClick={() => onEdit(task)} size="small">
            <EditIcon fontSize="small" />
          </IconButton>

          <IconButton
            onClick={() => onDelete(task.id)}
            size="small"
            color="error"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      {/* FOOTER */}
      <Box
        mt={2}
        display="flex"
        justifyContent="space-between"
        alignItems="center"
      >
        {/* STATUS CHIP */}
        <Chip
          label={TASK_STATUS_LABEL[task.status]}
          onClick={(e) => setStatusAnchor(e.currentTarget)}
          sx={{
            backgroundColor: `${TASK_STATUS_COLOR[task.status]}20`,
            color: TASK_STATUS_COLOR[task.status],
            fontWeight: 600,
            cursor: "pointer",
          }}
        />

        {/* PRIORITY */}
        <Chip
          label={task.priority || "No Priority"}
          onClick={(e) => setPriorityAnchor(e.currentTarget)}
          sx={{
            backgroundColor: `${priorityColor}20`,
            color: priorityColor,
            fontWeight: 600,
            cursor: "pointer",
          }}
        />

        <Typography variant="caption" color="text.secondary">
          {new Date(task.createdAt).toLocaleDateString("he-IL")}
        </Typography>
      </Box>

      {/* STATUS MENU */}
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

      {/* PRIORITY MENU */}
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
                backgroundColor: getPriorityColor(p),
                mr: 1,
              }}
            />
            {p}
          </MenuItem>
        ))}
      </Menu>
    </Paper>
  );
}

export default TaskCard;