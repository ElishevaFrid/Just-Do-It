import { useMemo } from "react";
import {
  Drawer,
  Box,
  Typography,
  Divider,
  Chip,
  IconButton,
  Stack,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import FlagIcon from "@mui/icons-material/Flag";
import InfoIcon from "@mui/icons-material/Info";

function formatDueDate(dueDate) {
  if (!dueDate) return "לא נקבע";
  return new Date(dueDate).toLocaleDateString("he-IL", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function TaskDetailsDrawer({ open, onClose, task }) {
  const priorityLabel = useMemo(() => {
    if (!task?.priority) return "ללא עדיפות";
    if (task.priority === "High") return "גבוה";
    if (task.priority === "Medium") return "בינוני";
    if (task.priority === "Low") return "נמוך";
    return task.priority;
  }, [task]);

  if (!task) return null;

  return (
    <Drawer anchor="left" open={open} onClose={onClose}>
      <Box sx={{ width: { xs: 320, sm: 380 }, p: 3, minHeight: '100%' }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box>
            <Typography variant="h6" fontWeight={700}>
              פרטי המשימה
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {task.title}
            </Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        <Divider sx={{ mb: 3, borderColor: '#E2E8F0' }} />

        <Stack spacing={2}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              תיאור
            </Typography>
            <Typography>{task.description || 'אין תיאור זמין.'}</Typography>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Chip
              label={`סטטוס: ${task.status === 2 ? 'הושלם' : task.status === 1 ? 'בתהליך' : 'לביצוע'}`}
              icon={<InfoIcon />}
              sx={{ borderRadius: 2, bgcolor: '#F8FAFC', color: '#172033', fontWeight: 600 }}
            />
            <Chip
              label={`עדיפות: ${priorityLabel}`}
              icon={<FlagIcon />}
              sx={{ borderRadius: 2, bgcolor: '#F8FAFC', color: '#172033', fontWeight: 600 }}
            />
            <Chip
              label={`תאריך יעד: ${formatDueDate(task.dueDate)}`}
              icon={<CalendarTodayIcon />}
              sx={{ borderRadius: 2, bgcolor: '#F8FAFC', color: '#172033', fontWeight: 600 }}
            />
          </Stack>

          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              פרטי משימה
            </Typography>
            <Stack spacing={1}>
              <Typography variant="body2" color="text.secondary">
                נוצר על ידי: {task.createdByUserId || 'לא ידוע'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                משימות שויכו: {task.assignedToUserId ? `משתמש ${task.assignedToUserId}` : 'ריק'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                נוצר בתאריך: {new Date(task.createdAt).toLocaleDateString('he-IL')}
              </Typography>
            </Stack>
          </Box>
        </Stack>
      </Box>
    </Drawer>
  );
}

export default TaskDetailsDrawer;
