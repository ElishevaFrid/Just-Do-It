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
} from "@mui/material";
import { NavLink, useLocation } from "react-router-dom";

import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import GroupsIcon from "@mui/icons-material/Groups";
import { useAppSelector } from "../../store/hooks";
import {
  APP_BAR_HEIGHT,
  PRIMARY_GRADIENT,
  SIDEBAR_WIDTH,
} from "./layoutConstants";

function Sidebar() {
  const location = useLocation();
  const isUsersRoute = location.pathname.startsWith("/users");
  const isWorkspacesRoute = location.pathname.startsWith("/workspaces");
  const isDashboardRoute =
    !isUsersRoute && !isWorkspacesRoute && location.pathname === "/";
  const invitations = useAppSelector((state) => state.user.invitations);

  const navItemSx = (selected) => ({
    borderRadius: 1,
    mx: 1,
    mb: 0.5,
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
        backgroundColor: "rgba(102, 126, 234, 0.08)",
      },
    }),
  });

  return (
    <Drawer
      variant="permanent"
      anchor="right"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        zIndex: (theme) => theme.zIndex.drawer,
        "& .MuiDrawer-paper": {
          width: SIDEBAR_WIDTH,
          boxSizing: "border-box",
          backgroundColor: "#ffffff",
          borderLeft: "1px solid #e0e0e0",
          top: 0,
          height: "100%",
        },
      }}
    >
      <Toolbar
        sx={{
          minHeight: `${APP_BAR_HEIGHT}px !important`,
          borderBottom: "1px solid #e0e0e0",
        }}
      >
        <Typography variant="h6" fontWeight="bold">
          📝 TaskFlow
        </Typography>
      </Toolbar>

      <Box sx={{ overflow: "auto", py: 1 }}>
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

          <Divider sx={{ my: 1 }} />

          <ListItemButton
            component={NavLink}
            to="/users"
            selected={isUsersRoute}
            sx={navItemSx(isUsersRoute)}
          >
            <ListItemIcon>
              <PeopleIcon />
            </ListItemIcon>
            <ListItemText primary="משתמשים" />
          </ListItemButton>
        </List>
      </Box>
    </Drawer>
  );
}

export default Sidebar;
