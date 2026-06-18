import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  Chip,
  Divider,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAppSelector } from "../../store/hooks";
import { clearAuth } from "../../store/userSlice";
import SettingsIcon from "@mui/icons-material/Settings";
import GroupsIcon from "@mui/icons-material/Groups";
import DashboardIcon from "@mui/icons-material/Dashboard";
import {
  APP_BAR_HEIGHT,
  PRIMARY_GRADIENT,
  SIDEBAR_WIDTH,
} from "./layoutConstants";

function Navbar() {
  const currentUser = useAppSelector((state) => state.user.currentUser);
  const workspaces = useAppSelector((state) => state.user.workspaces);
  const selectedWorkspaceId = useAppSelector(
    (state) => state.user.selectedWorkspaceId
  );
  const invitations = useAppSelector((state) => state.user.invitations);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    dispatch(clearAuth());
    navigate("/login");
  };

  const handleSettings = () => {
    handleMenuClose();
    navigate("/settings");
  };

  const handleWorkspaceManagement = () => {
    handleMenuClose();
    navigate("/workspaces");
  };

  const activeWorkspaceName =
    selectedWorkspaceId === null
      ? "המשימות שלי"
      : workspaces.find((w) => w.id === selectedWorkspaceId)?.name || "סביבה";

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        backgroundColor: "#ffffff",
        color: "#333",
        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.05)",
        left: 0,
        right: `${SIDEBAR_WIDTH}px`,
        width: `calc(100% - ${SIDEBAR_WIDTH}px)`,
        height: APP_BAR_HEIGHT,
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <Toolbar sx={{ minHeight: `${APP_BAR_HEIGHT}px !important` }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          width="100%"
        >
          <Box display="flex" alignItems="center" gap={2}>
            <Typography variant="h6" fontWeight="bold">
              מערכת ניהול משימות
            </Typography>
            <Divider orientation="vertical" flexItem sx={{ my: 1 }} />
            <Chip
              icon={<DashboardIcon sx={{ color: "#fff !important" }} />}
              label={activeWorkspaceName}
              sx={{
                background: PRIMARY_GRADIENT,
                color: "#fff",
                fontWeight: "bold",
              }}
            />
            {invitations.length > 0 && (
              <Chip
                icon={<GroupsIcon sx={{ color: "#fff !important" }} />}
                label={`${invitations.length} הזמנות`}
                sx={{
                  background: "#ff9800",
                  color: "#fff",
                  fontWeight: "bold",
                }}
              />
            )}
          </Box>

          <Box display="flex" alignItems="center" gap={2}>
            <Typography>שלום {currentUser?.firstName} 👋</Typography>

            <IconButton
              onClick={handleMenuOpen}
              size="small"
              sx={{
                p: 0,
                "&:hover": {
                  backgroundColor: "rgba(25, 118, 210, 0.08)",
                  borderRadius: "8px",
                },
              }}
            >
              <Avatar sx={{ bgcolor: "#1976d2", width: 40, height: 40 }}>
                {currentUser?.firstName?.charAt(0)?.toUpperCase()}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={open}
              onClose={handleMenuClose}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "right",
              }}
              transformOrigin={{
                vertical: "top",
                horizontal: "right",
              }}
            >
              <MenuItem disabled>
                <Typography variant="caption" color="textSecondary">
                  {currentUser?.email}
                </Typography>
              </MenuItem>
              <MenuItem onClick={handleWorkspaceManagement}>
                <GroupsIcon sx={{ mr: 1, fontSize: 20 }} />
                ניהול סביבות
              </MenuItem>
              <MenuItem onClick={handleSettings}>
                <SettingsIcon sx={{ mr: 1, fontSize: 20 }} />
                הגדרות
              </MenuItem>
              <MenuItem onClick={handleLogout} sx={{ color: "error.main" }}>
                התנתקות
              </MenuItem>
            </Menu>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;
