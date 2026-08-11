import { useState } from "react";
import {
  Box,
  Button,
  Popover,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Typography,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import SortIcon from "@mui/icons-material/Sort";

const FILTER_OPTIONS = [
  { key: "all", label: "הכל" },
  { key: "today", label: "היום" },
  { key: "important", label: "חשובות" },
  { key: "in_progress", label: "בתהליך" },
  { key: "completed", label: "הושלמו" },
];

const STATUS_OPTIONS = [
  { key: "all", label: "כל המצבים" },
  { key: "todo", label: "לביצוע" },
  { key: "in_progress", label: "בתהליך" },
  { key: "done", label: "הושלם" },
];

const PRIORITY_OPTIONS = [
  { key: "all", label: "כל העדיפויות" },
  { key: "High", label: "גבוה" },
  { key: "Medium", label: "בינוני" },
  { key: "Low", label: "נמוך" },
];

const SORT_OPTIONS = [
  { key: "priority", label: "עדיפות קודם" },
  { key: "dueDate", label: "תאריך יעד קודם" },
  { key: "createdAt", label: "חדש קודם" },
];

function TaskFilters({
  activeView,
  onViewChange,
  filters,
  onFilterChange,
  sortBy,
  onSortChange,
}) {
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [sortAnchor, setSortAnchor] = useState(null);

  const handleFilterOpen = (event) => setFilterAnchor(event.currentTarget);
  const handleFilterClose = () => setFilterAnchor(null);
  const handleSortOpen = (event) => setSortAnchor(event.currentTarget);
  const handleSortClose = () => setSortAnchor(null);

  return (
    <Box>
      <Stack
        direction={{ xs: "column", md: "row" }}
        alignItems={{ xs: "stretch", md: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <ToggleButtonGroup
          value={activeView}
          exclusive
          onChange={(_, value) => value && onViewChange(value)}
          fullWidth
          sx={{
            borderRadius: 3,
            border: "1px solid #E2E8F0",
            bgcolor: "#fff",
            overflow: "hidden",
            '& .MuiToggleButton-root': {
              textTransform: "none",
              color: "#475569",
              border: "none",
              px: 2,
              py: 1.25,
            },
            '& .Mui-selected': {
              bgcolor: "#4F46E5",
              color: "#fff",
              fontWeight: 700,
            },
          }}
        >
          {FILTER_OPTIONS.map((filter) => (
            <ToggleButton key={filter.key} value={filter.key}>
              {filter.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Stack direction="row" spacing={1} flexWrap="wrap">
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={handleFilterOpen}
            sx={{ borderRadius: 2, minWidth: 120, textTransform: "none" }}
          >
            סינון
          </Button>
          <Button
            variant="outlined"
            startIcon={<SortIcon />}
            onClick={handleSortOpen}
            sx={{ borderRadius: 2, minWidth: 120, textTransform: "none" }}
          >
            מיון
          </Button>
        </Stack>
      </Stack>

      <Popover
        open={Boolean(filterAnchor)}
        anchorEl={filterAnchor}
        onClose={handleFilterClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{ sx: { minWidth: 260, p: 2 } }}
      >
        <Typography variant="subtitle2" fontWeight={700} mb={1}>
          פילטרים מתקדמים
        </Typography>
        <FormControl fullWidth size="small" sx={{ mb: 2 }}>
          <InputLabel id="task-status-filter-label">סטטוס</InputLabel>
          <Select
            labelId="task-status-filter-label"
            value={filters.status}
            label="סטטוס"
            onChange={(event) =>
              onFilterChange({ ...filters, status: event.target.value })
            }
          >
            {STATUS_OPTIONS.map((option) => (
              <MenuItem key={option.key} value={option.key}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel id="task-priority-filter-label">עדיפות</InputLabel>
          <Select
            labelId="task-priority-filter-label"
            value={filters.priority}
            label="עדיפות"
            onChange={(event) =>
              onFilterChange({ ...filters, priority: event.target.value })
            }
          >
            {PRIORITY_OPTIONS.map((option) => (
              <MenuItem key={option.key} value={option.key}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Popover>

      <Popover
        open={Boolean(sortAnchor)}
        anchorEl={sortAnchor}
        onClose={handleSortClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{ sx: { minWidth: 200 } }}
      >
        {SORT_OPTIONS.map((option) => (
          <MenuItem
            key={option.key}
            selected={sortBy === option.key}
            onClick={() => {
              onSortChange(option.key);
              handleSortClose();
            }}
          >
            {option.label}
          </MenuItem>
        ))}
      </Popover>
    </Box>
  );
}

export default TaskFilters;
