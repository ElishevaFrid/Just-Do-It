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

const drawerWidth = 240;


function Sidebar() {
    const location = useLocation();
    const isUsersRoute = location.pathname.startsWith("/users");
    const isWorkspacesRoute = location.pathname.startsWith("/workspaces");
    const invitations = useAppSelector((state) => state.user.invitations);

    return (
        <Drawer
            variant="permanent"
            anchor="right"
            sx={{
                width: 240,
                flexShrink: 0,

                "& .MuiDrawer-paper": {
                    width: 240,
                    boxSizing: "border-box",
                    backgroundColor: "#ffffff",
                    borderLeft: "1px solid #e0e0e0",
                },
            }}
        >
            <Toolbar>
                <Typography
                    variant="h6"
                    fontWeight="bold"
                >
                    📝 TaskFlow
                </Typography>
            </Toolbar>

            <Box sx={{ overflow: "auto" }}>
                <List>

                    <ListItemButton
                        component={NavLink}
                        to="/"
                        selected={!isUsersRoute && !isWorkspacesRoute && location.pathname === "/"}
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

