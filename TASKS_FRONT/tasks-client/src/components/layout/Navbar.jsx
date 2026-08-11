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
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useAppSelector } from "../../store/hooks";
import { clearAuth } from "../../store/userSlice";
import SettingsIcon from "@mui/icons-material/Settings";
import GroupsIcon from "@mui/icons-material/Groups";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import {
  APP_BAR_HEIGHT,
  PRIMARY_GRADIENT,
  SIDEBAR_WIDTH,
} from "./layoutConstants";

function Navbar({ onMenuClick }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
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
        color: "#172033",
        boxShadow: "0 2px 12px rgba(15, 23, 42, 0.08)",
        left: 0,
        right: isMobile ? 0 : `${SIDEBAR_WIDTH}px`,
        width: isMobile ? "100%" : `calc(100% - ${SIDEBAR_WIDTH}px)`,
        height: APP_BAR_HEIGHT,
        zIndex: (theme) => theme.zIndex.drawer + 2,
      }}
    >
      <Toolbar sx={{ minHeight: `${APP_BAR_HEIGHT}px !important`, px: { xs: 2, md: 3 } }}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          width="100%"
          gap={2}
        >
          <Box display="flex" alignItems="center" gap={1}>
            {isMobile && (
              <IconButton
                onClick={onMenuClick}
                size="small"
                sx={{ borderRadius: 2, bgcolor: "#F8FAFC" }}
              >
                <MenuIcon />
              </IconButton>
            )}
            <Typography variant="h6" fontWeight="bold">
              מערכת ניהול משימות
            </Typography>
            <Divider
              orientation="vertical"
              flexItem
              sx={{ my: 1, borderColor: "#E2E8F0" }}
            />
            <Chip
              icon={<DashboardIcon sx={{ color: "#fff !important" }} />}
              label={activeWorkspaceName}
              sx={{
                background: PRIMARY_GRADIENT,
                color: "#fff",
                fontWeight: "bold",
                borderRadius: 2,
              }}
            />
            {invitations.length > 0 && (
              <Chip
                icon={<GroupsIcon sx={{ color: "#fff !important" }} />}
                label={`${invitations.length} הזמנות`}
                sx={{
                  background: "#7C3AED",
                  color: "#fff",
                  fontWeight: "bold",
                  borderRadius: 2,
                }}
              />
            )}
          </Box>

          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="body2" color="text.secondary">
              שלום {currentUser?.firstName}
            </Typography>

            <IconButton
              onClick={handleMenuOpen}
              size="small"
              sx={{
                p: 0,
                borderRadius: 2,
                bgcolor: "#EEF2FF",
                '&:hover': { bgcolor: '#E0E7FF' },
              }}
            >
              <Avatar sx={{ bgcolor: "#4F46E5", width: 40, height: 40 }}>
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
                <Typography variant="caption" color="text.secondary">
                  {currentUser?.email}
                </Typography>
              </MenuItem>
              <MenuItem onClick={handleWorkspaceManagement}>
                <GroupsIcon sx={{ ml: 1, fontSize: 20 }} />
                ניהול סביבות
              </MenuItem>
              <MenuItem onClick={handleSettings}>
                <SettingsIcon sx={{ ml: 1, fontSize: 20 }} />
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
