import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  CircularProgress,
  Alert,
  Box,
} from "@mui/material";

function QuickTaskDialog({ open, onClose, onSubmit, loading = false }) {
  const [text, setText] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    const lines = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (lines.length === 0) {
      setError("אנא הזן לפחות משימה אחת");
      return;
    }

    try {
      setError(null);
      await onSubmit(text);
      setText("");
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "שגיאה ביצירת המשימות"
      );
    }
  };

  const handleClose = () => {
    setText("");
    setError(null);
    onClose();
  };

  const taskCount = text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0).length;

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>הזנה בקליק - הוסף משימות מרובות</DialogTitle>

      <DialogContent>
        <Box sx={{ mt: 2 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <TextField
            fullWidth
            multiline
            rows={8}
            placeholder={`דוגמה:\nתקרא דוא"ל חשוב\nסיום דף התחברות\nתיקון באג ברחי`}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={loading}
            sx={{
              fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif",
            }}
          />

          <Box sx={{ mt: 2, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: "14px", color: "#666" }}>
              משימות: {taskCount}
            </span>
            <span style={{ fontSize: "14px", color: "#999" }}>
              משימה אחת בכל שורה
            </span>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} disabled={loading}>
          ביטול
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading || taskCount === 0}
          sx={{
            position: "relative",
          }}
        >
          {loading ? (
            <>
              <CircularProgress
                size={24}
                sx={{
                  position: "absolute",
                }}
              />
              יצירה...
            </>
          ) : (
            `צור ${taskCount} משימות`
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default QuickTaskDialog;
