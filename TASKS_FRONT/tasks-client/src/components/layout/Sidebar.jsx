import {
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Typography,
  Box,
  Divider,
  Badge,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { NavLink, useLocation } from "react-router-dom";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import GroupsIcon from "@mui/icons-material/Groups";
import SettingsIcon from "@mui/icons-material/Settings";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AddIcon from "@mui/icons-material/Add";
import { useAppSelector } from "../../store/hooks";
import {
  APP_BAR_HEIGHT,
  PRIMARY_GRADIENT,
  SIDEBAR_WIDTH,
} from "./layoutConstants";

function Sidebar({ open = false, onClose }) {
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const isUsersRoute = location.pathname.startsWith("/users");
  const isWorkspacesRoute = location.pathname.startsWith("/workspaces");
  const isDashboardRoute =
    !isUsersRoute && !isWorkspacesRoute && location.pathname === "/";
  const invitations = useAppSelector((state) => state.user.invitations);

  const navItemSx = (selected) => ({
    borderRadius: 2,
    mx: 1,
    mb: 1,
    px: 1,
    transition: "all 0.2s ease",
    ...(selected && {
      background: PRIMARY_GRADIENT,
      color: "#fff",
      "& .MuiListItemIcon-root": {
        color: "#fff",
      },
      "&:hover": {
        background: PRIMARY_GRADIENT,
        opacity: 0.95,
      },
    }),
    ...(!selected && {
      "&:hover": {
        backgroundColor: "rgba(79, 70, 229, 0.08)",
      },
    }),
  });

  const sidebarContent = (
    <Box sx={{ width: "100%", maxWidth: SIDEBAR_WIDTH, p: 2, height: "100%" }}>
      <Toolbar
        sx={{
          minHeight: `${APP_BAR_HEIGHT}px !important`,
          px: 0,
          mb: 1,
          borderBottom: "1px solid #E2E8F0",
        }}
      >
        <Box display="flex" flexDirection="column" gap={0.5}>
          <Typography variant="h6" fontWeight={800}>
            TaskFlow
          </Typography>
          <Typography variant="body2" color="text.secondary">
            ניהול משימות פרודוקטיבי
          </Typography>
        </Box>
      </Toolbar>

      <Box sx={{ overflowY: "auto",height: "calc(100% - 140px)" }}>
        <Typography
          variant="subtitle2"
          color="text.secondary"
          sx={{ mb: 1, mt: 2, px: 1 }}
        >
          ניווט
        </Typography>
        <List>
          <ListItemButton
            component={NavLink}
            to="/"
            selected={isDashboardRoute}
            sx={navItemSx(isDashboardRoute)}
          >
            <ListItemIcon>
              <DashboardIcon />
            </ListItemIcon>
            <ListItemText primary="כל המשימות" />
          </ListItemButton>

          <ListItemButton
            component={NavLink}
            to="/workspaces"
            selected={isWorkspacesRoute}
            sx={navItemSx(isWorkspacesRoute)}
          >
            <ListItemIcon>
              <Badge badgeContent={invitations.length} color="error">
                <GroupsIcon />
              </Badge>
            </ListItemIcon>
            <ListItemText primary="סביבות עבודה" />
          </ListItemButton>
        </List>

        <Divider sx={{ my: 2, borderColor: "#E2E8F0" }} />

        <Typography
          variant="subtitle2"
          color="text.secondary"
          sx={{ mb: 1, px: 1 }}
        >
          אזורים
        </Typography>
        <List>
          <ListItemButton sx={navItemSx(false)}>
            <ListItemIcon>
              <AccountCircleIcon />
            </ListItemIcon>
            <ListItemText primary="אישי" />
          </ListItemButton>
          <ListItemButton sx={navItemSx(false)}>
            <ListItemIcon>
              <AddIcon />
            </ListItemIcon>
            <ListItemText primary="הוספת סביבה" />
          </ListItemButton>
        </List>
      </Box>

      <Box sx={{ mt: 2, pt: 2, borderTop: "1px solid #E2E8F0" }}>
        <List>
          <ListItemButton sx={navItemSx(false)}>
            <ListItemIcon>
              <SettingsIcon />
            </ListItemIcon>
            <ListItemText primary="הגדרות" />
          </ListItemButton>
          <ListItemButton sx={navItemSx(false)}>
            <ListItemIcon>
              <AccountCircleIcon />
            </ListItemIcon>
            <ListItemText primary="פרופיל" />
          </ListItemButton>
        </List>
      </Box>
    </Box>
  );

  return isMobile ? (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      ModalProps={{
        keepMounted: true,
      }}
      PaperProps={{
        sx: {
          width: '100%',
          maxWidth: SIDEBAR_WIDTH,
          boxSizing: 'border-box',
        },
      }}
    >
      {sidebarContent}
    </Drawer>
  ) : (
    <Drawer
      variant="permanent"
      anchor="right"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        zIndex: (theme) => theme.zIndex.drawer,
        '& .MuiDrawer-paper': {
          width: SIDEBAR_WIDTH,
          boxSizing: 'border-box',
          backgroundColor: '#ffffff',
          borderLeft: '1px solid #E2E8F0',
          top: 0,
          height: '100%',
        },
      }}
    >
      {sidebarContent}
    </Drawer>
  );
}

export default Sidebar;
