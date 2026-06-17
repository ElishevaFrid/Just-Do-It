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
  Typography,
  Box,
} from "@mui/material";

function SmartTaskModal({ open, onClose, onSubmit, loading = false }) {
  const [text, setText] = useState("");
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!text.trim()) {
      setError("אנא הזן טקסט חופשי כדי ליצור משימות");
      return;
    }

    setError(null);

    try {
      await onSubmit(text);
      setText("");
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "שגיאה ביצירת המשימות"
      );
    }
  };

  const handleClose = () => {
    if (!loading) {
      setText("");
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>הזנה חכמה</DialogTitle>
      <DialogContent>
        <Box mb={2}>
          <Typography variant="body2" color="text.secondary">
            הזן טקסט חופשי כגון:
            "לקנות חלב ולחם מחר\nלסדר את החדר של הילד\nלהתקשר לאמא בערב"
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          multiline
          rows={10}
          placeholder="כתוב כאן את המשימות שלך בצורה חופשית..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
          sx={{ fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif" }}
        />
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} disabled={loading}>
          ביטול
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={loading || !text.trim()}
          sx={{ position: "relative" }}
        >
          {loading ? (
            <>
              <CircularProgress
                size={20}
                sx={{ position: "absolute" }}
              />
              מטפל בבקשה...
            </>
          ) : (
            "צור משימות"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default SmartTaskModal;
