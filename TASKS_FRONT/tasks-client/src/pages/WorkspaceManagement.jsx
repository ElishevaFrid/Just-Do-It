import { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  CircularProgress,
  Grid,
  Paper,
  IconButton,
  Tooltip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import DeleteIcon from "@mui/icons-material/Delete";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  fetchWorkspaces,
  fetchInvitations,
  respondToInvitation,
  createWorkspace,
  setSelectedWorkspaceId,
} from "../store/userSlice";

function WorkspaceManagement() {
  const dispatch = useAppDispatch();
  const workspaces = useAppSelector((state) => state.user.workspaces);
  const invitations = useAppSelector((state) => state.user.invitations);
  const selectedWorkspaceId = useAppSelector(
    (state) => state.user.selectedWorkspaceId
  );
  const currentUser = useAppSelector((state) => state.user.currentUser);

  const [loading, setLoading] = useState(true);
  const [responding, setResponding] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [creating, setCreating] = useState(false);
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [selectedWorkspaceForInvite, setSelectedWorkspaceForInvite] =
    useState(null);
  const [notification, setNotification] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          dispatch(fetchWorkspaces()),
          dispatch(fetchInvitations()),
        ]);
      } catch (err) {
        console.error("Failed to load workspaces:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [dispatch]);

  const handleRespondToInvitation = async (invitationId, accepted) => {
    try {
      setResponding(invitationId);
      await dispatch(respondToInvitation({ invitationId, accepted }));

      setNotification({
        open: true,
        message: accepted
          ? "הזמנה התקבלה בהצלחה! 🎉"
          : "הזמנה נדחתה.",
        severity: "success",
      });
    } catch (err) {
      setNotification({
        open: true,
        message: "שגיאה בטיפול בהזמנה.",
        severity: "error",
      });
    } finally {
      setResponding(null);
    }
  };

  const handleCreateWorkspace = async () => {
    if (!newWorkspaceName.trim()) {
      setNotification({
        open: true,
        message: "הזן שם סביבה תקני.",
        severity: "warning",
      });
      return;
    }

    try {
      setCreating(true);
      await dispatch(createWorkspace(newWorkspaceName.trim())).unwrap();

      setNotification({
        open: true,
        message: "הסביבה נוצרה בהצלחה! 🎉",
        severity: "success",
      });

      setCreateDialogOpen(false);
      setNewWorkspaceName("");
    } catch (err) {
      setNotification({
        open: true,
        message: typeof err === "string" ? err : "שגיאה ביצירת הסביבה.",
        severity: "error",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleInviteUser = async () => {
    if (!inviteEmail.trim() || !selectedWorkspaceForInvite) {
      setNotification({
        open: true,
        message: "הזן דוא״ל וסביבה תקניים.",
        severity: "warning",
      });
      return;
    }

    // TODO: Call API to send invitation
    setNotification({
      open: true,
      message: "שליחת הזמנה: בקרוב יתווסף.",
      severity: "info",
    });

    setInviteDialogOpen(false);
    setInviteEmail("");
    setSelectedWorkspaceForInvite(null);
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
        paddingY: 4,
        paddingX: 2,
      }}
    >
      <Box maxWidth="1200px" margin="0 auto">
        {/* Header */}
        <Box mb={4}>
          <Typography
            variant="h3"
            fontWeight="bold"
            sx={{ color: "#ffffff", mb: 1 }}
          >
            ניהול סביבות עבודה
          </Typography>
          <Typography variant="body1" sx={{ color: "rgba(255,255,255,0.9)" }}>
            צפה בסביבות שלך, טפל בהזמנות, וצור סביבות חדשות
          </Typography>
        </Box>

        {/* Pending Invitations Section */}
        {invitations.length > 0 && (
          <Box mb={4}>
            <Card
              sx={{
                background: "rgba(255,255,255,0.95)",
                backdropFilter: "blur(10px)",
                borderRadius: 2,
                boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center" mb={3}>
                  <PersonAddIcon
                    sx={{
                      fontSize: 32,
                      color: "#667eea",
                      marginRight: 2,
                    }}
                  />
                  <Typography variant="h5" fontWeight="bold">
                    הזמנות חדשות ({invitations.length})
                  </Typography>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Grid container spacing={2}>
                  {invitations.map((invitation) => (
                    <Grid item xs={12} md={6} key={invitation.id}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 2,
                          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
                          borderRadius: 2,
                          border: "1px solid rgba(102,126,234,0.2)",
                        }}
                      >
                        <Box display="flex" justifyContent="space-between" alignItems="start" mb={2}>
                          <Box>
                            <Typography variant="h6" fontWeight="bold" sx={{ color: "#333" }}>
                              {invitation.workspaceName}
                            </Typography>
                            <Typography variant="caption" sx={{ color: "#666" }}>
                              הזמנה מ-{" "}
                              <strong>{invitation.invitedByEmail}</strong>
                            </Typography>
                          </Box>
                          <Chip
                            label="בהמתנה"
                            size="small"
                            sx={{
                              background: "#fff3cd",
                              color: "#856404",
                              fontWeight: "bold",
                            }}
                          />
                        </Box>

                        <Box display="flex" gap={2} mt={3}>
                          <Button
                            variant="contained"
                            startIcon={<CheckCircleIcon />}
                            sx={{
                              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                              flex: 1,
                              textTransform: "none",
                              fontWeight: "bold",
                              borderRadius: 1,
                            }}
                            onClick={() =>
                              handleRespondToInvitation(invitation.id, true)
                            }
                            disabled={responding === invitation.id}
                          >
                            {responding === invitation.id ? (
                              <CircularProgress size={20} sx={{ mr: 1 }} />
                            ) : null}
                            קבל
                          </Button>
                          <Button
                            variant="outlined"
                            startIcon={<CancelIcon />}
                            sx={{
                              color: "#dc3545",
                              borderColor: "#dc3545",
                              flex: 1,
                              textTransform: "none",
                              fontWeight: "bold",
                              borderRadius: 1,
                              "&:hover": {
                                background: "#ffe5e5",
                              },
                            }}
                            onClick={() =>
                              handleRespondToInvitation(invitation.id, false)
                            }
                            disabled={responding === invitation.id}
                          >
                            דחה
                          </Button>
                        </Box>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Box>
        )}

        {/* My Workspaces Section */}
        <Card
          sx={{
            background: "rgba(255,255,255,0.95)",
            backdropFilter: "blur(10px)",
            borderRadius: 2,
            boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
          }}
        >
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h5" fontWeight="bold">
                הסביבות שלי
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                sx={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  textTransform: "none",
                  fontWeight: "bold",
                  borderRadius: 1,
                }}
                onClick={() => setCreateDialogOpen(true)}
              >
                סביבה חדשה
              </Button>
            </Box>

            <Divider sx={{ my: 2 }} />

            {workspaces.length === 0 ? (
              <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                minHeight="200px"
              >
                <Typography variant="body1" sx={{ color: "#999", mb: 2 }}>
                  אין לך סביבות עדיין
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setCreateDialogOpen(true)}
                  sx={{
                    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  }}
                >
                  צור סביבה ראשונה
                </Button>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {/* Personal Tasks Card */}
                <Grid item xs={12} md={6}>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 3,
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      borderRadius: 2,
                      cursor: "pointer",
                      transition: "all 0.3s ease",
                      border: selectedWorkspaceId === null ? "3px solid #333" : "1px solid transparent",
                      "&:hover": {
                        transform: "translateY(-4px)",
                        boxShadow: "0 12px 24px rgba(102,126,234,0.3)",
                      },
                    }}
                    onClick={() => dispatch(setSelectedWorkspaceId(null))}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="start">
                      <Box>
                        <Typography
                          variant="h6"
                          fontWeight="bold"
                          sx={{ color: "#ffffff", mb: 1 }}
                        >
                          📝 המשימות שלי
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: "rgba(255,255,255,0.8)" }}
                        >
                          משימות אישיות פרטיות
                        </Typography>
                      </Box>
                      {selectedWorkspaceId === null && (
                        <Chip
                          label="פעיל"
                          size="small"
                          sx={{
                            background: "#4caf50",
                            color: "#fff",
                            fontWeight: "bold",
                          }}
                        />
                      )}
                    </Box>
                  </Paper>
                </Grid>

                {/* Workspace Cards */}
                {workspaces.map((workspace) => (
                  <Grid item xs={12} md={6} key={workspace.id}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                        borderRadius: 2,
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        border: selectedWorkspaceId === workspace.id ? "3px solid #333" : "1px solid transparent",
                        "&:hover": {
                          transform: "translateY(-4px)",
                          boxShadow: "0 12px 24px rgba(245,87,108,0.3)",
                        },
                      }}
                      onClick={() => dispatch(setSelectedWorkspaceId(workspace.id))}
                    >
                      <Box display="flex" justifyContent="space-between" alignItems="start">
                        <Box>
                          <Typography
                            variant="h6"
                            fontWeight="bold"
                            sx={{ color: "#ffffff", mb: 1 }}
                          >
                            👥 {workspace.name}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "rgba(255,255,255,0.8)" }}
                          >
                            סביבת עבודה משותפת
                          </Typography>
                        </Box>
                        <Box display="flex" gap={1}>
                          {selectedWorkspaceId === workspace.id && (
                            <Chip
                              label="פעיל"
                              size="small"
                              sx={{
                                background: "#4caf50",
                                color: "#fff",
                                fontWeight: "bold",
                              }}
                            />
                          )}
                          <Tooltip title="הזמן משתמש">
                            <IconButton
                              size="small"
                              sx={{ color: "#fff" }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedWorkspaceForInvite(workspace.id);
                                setInviteDialogOpen(true);
                              }}
                            >
                              <PersonAddIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            )}
          </CardContent>
        </Card>

        {/* Info Alert */}
        <Alert
          severity="info"
          sx={{ mt: 4 }}
        >
          💡 כל משימה שתיצור בסביבה נשמרת בקבוצה ודורשת אישור מ-{" "}
          <strong>כל חברי הסביבה</strong>.
        </Alert>
      </Box>

      {/* Create Workspace Dialog */}
      <Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: "bold" }}>
          צור סביבת עבודה חדשה
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="שם הסביבה"
            fullWidth
            variant="outlined"
            value={newWorkspaceName}
            onChange={(e) => setNewWorkspaceName(e.target.value)}
            placeholder="למשל: צוות מכירות"
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateDialogOpen(false)}>ביטול</Button>
          <Button
            onClick={handleCreateWorkspace}
            variant="contained"
            disabled={creating}
            sx={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
          >
            {creating ? "יוצר..." : "צור"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Invite User Dialog */}
      <Dialog open={inviteDialogOpen} onClose={() => setInviteDialogOpen(false)}>
        <DialogTitle sx={{ fontWeight: "bold" }}>
          הזמן משתמש לסביבה
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="דוא״ל של המשתמש"
            fullWidth
            type="email"
            variant="outlined"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder="user@example.com"
            sx={{ mt: 2 }}
          />
          {selectedWorkspaceForInvite && (
            <Typography variant="caption" sx={{ display: "block", mt: 2, color: "#666" }}>
              סביבה:{" "}
              <strong>
                {workspaces.find((w) => w.id === selectedWorkspaceForInvite)?.name}
              </strong>
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInviteDialogOpen(false)}>ביטול</Button>
          <Button
            onClick={handleInviteUser}
            variant="contained"
            sx={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
          >
            שלח הזמנה
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notification Snackbar */}
      {notification.open && (
        <Box
          sx={{
            position: "fixed",
            bottom: 20,
            right: 20,
            zIndex: 1000,
          }}
        >
          <Alert
            severity={notification.severity}
            onClose={() => setNotification({ ...notification, open: false })}
          >
            {notification.message}
          </Alert>
        </Box>
      )}
    </Box>
  );
}

export default WorkspaceManagement;
