# Frontend Screen Components - Implementation Guide

## 📱 Screen 1: Dashboard with Workspace Context

### Visual Appearance
```
╔════════════════════════════════════════════════════════════════╗
║  NAVBAR: "Task Management" | [Dashboard] | [X Invitations]   ║
║  Avatar Menu                                                   ║
╠════════════════════════════════════════════════════════════════╣
║ SIDEBAR│  ┌─────────────────────────────────────────────────┐ ║
║  📝     │  │ HEADER                                          │ ║
║TaskFlow │  │ "My Tasks" / "Team Workspace"                  │ ║
║        │  │ "Manage your tasks easily and efficiently 📋"  │ ║
║ 📊 All │  ├─────────────────────────────────────────────────┤ ║
║Tasks   │  │ WORKSPACE SELECTOR                              │ ║
║        │  │ [Dropdown: Personal | Workspace 1 | Team]       │ ║
║ 👥    │  ├─────────────────────────────────────────────────┤ ║
║Spaces │  │ ACTION BUTTONS                                   │ ║
│       │  │ [+ Add Task]  [⚡ Smart Input]                   │ ║
║ 👥   │  ├─────────────────────────────────────────────────┤ ║
║Users  │  │ TASKS LIST                                       │ ║
║        │  │ ┌─────────────────────────────────────────────┐ ║
║        │  │ │ 📌 Task Title                              │ ║
║        │  │ │ Description here...                        │ ║
║        │  │ │ Status: [ Open ]   [✏️ Edit] [🗑️ Delete]  │ ║
║        │  │ └─────────────────────────────────────────────┘ ║
║        │  │ ┌─────────────────────────────────────────────┐ ║
║        │  │ │ 📌 Another Task                            │ ║
║        │  │ │ Priority: High   Due: 2026-06-20           │ ║
║        │  │ │ [✏️ Edit] [🗑️ Delete]                      │ ║
║        │  │ └─────────────────────────────────────────────┘ ║
║        │  └─────────────────────────────────────────────────┘ ║
╚════════════════════════════════════════════════════════════════╝
```

### State Features
- **Active Workspace Indicator**: Shows selected workspace in navbar
- **Workspace Dropdown**: Switch contexts without navigation
- **Task Auto-Reload**: Tasks reload when workspace changes
- **Header Context**: Shows "My Tasks" for personal, workspace name for teams
- **Empty State**: "No tasks yet - click Add Task to begin"

### Code Structure
```javascript
// Key Redux selections
const selectedWorkspaceId = useAppSelector(state => state.user.selectedWorkspaceId);
const workspaces = useAppSelector(state => state.user.workspaces);

// Task loading respects workspace context
useEffect(() => {
  loadTasks(); // API automatically uses X-Active-Workspace-Id header
}, [selectedWorkspaceId]);

// Workspace switching
const handleWorkspaceChange = (event) => {
  dispatch(setSelectedWorkspaceId(event.target.value === "" ? null : event.target.value));
};
```

---

## 🏢 Screen 2: Workspace Management

### Visual Appearance - Full Layout

```
╔════════════════════════════════════════════════════════════════╗
║  NAVBAR: "Task Management" | [Dashboard] | [X Invitations]   ║
║  Avatar Menu (Workspace Management option)                    ║
╠════════════════════════════════════════════════════════════════╣
║ SIDEBAR│  ┌─────────────────────────────────────────────────┐ ║
║  📝     │  │ HEADER                                          │ ║
║TaskFlow │  │ "Workspace Management"                         │ ║
║        │  │ "View workspaces, manage invitations, create..." │ ║
║ 📊 All │  ├─────────────────────────────────────────────────┤ ║
║Tasks   │  │ 🎯 PENDING INVITATIONS SECTION (if > 0)        │ ║
║        │  │                                                  │ ║
║ 👥    │  │ ┌─────────────────────────────────────────────┐ ║
│Spaces │  │ │ 👥 Workspace Name                           │ ║
│       │  │ │ Invited by: user@example.com                │ ║
║ 👥   │  │ │ Status: [PENDING]                            │ ║
║Users  │  │ │                                              │ ║
║        │  │ │ [✓ Accept]  [✗ Decline]                    │ ║
║        │  │ └─────────────────────────────────────────────┘ ║
║        │  │                                                  │ ║
║        │  │ ┌─────────────────────────────────────────────┐ ║
║        │  │ │ 👥 Another Workspace                        │ ║
║        │  │ │ Invited by: team-lead@company.com           │ ║
║        │  │ │ Status: [PENDING]                            │ ║
║        │  │ │                                              │ ║
║        │  │ │ [✓ Accept]  [✗ Decline]                    │ ║
║        │  │ └─────────────────────────────────────────────┘ ║
║        │  │                                                  ║
║        │  ├─────────────────────────────────────────────────┤ ║
║        │  │ MY WORKSPACES                     [+ New Workspace] ║
║        │  │                                                  ║
║        │  │ ┌──────────────────┐  ┌──────────────────┐    ║
║        │  │ │ 📝 Personal      │  │ 👥 Team Sales    │    ║
║        │  │ │ Private Tasks    │  │ Shared Workspace │    ║
║        │  │ │ [ACTIVE ✓]       │  │ [👤 Invite]      │    ║
║        │  │ └──────────────────┘  └──────────────────┘    ║
║        │  │                                                  ║
║        │  │ ┌──────────────────┐  ┌──────────────────┐    ║
║        │  │ │ 👥 Marketing     │  │ 👥 Dev Team      │    ║
║        │  │ │ Shared Workspace │  │ Shared Workspace │    ║
║        │  │ │ [👤 Invite]      │  │ [👤 Invite]      │    ║
║        │  │ └──────────────────┘  └──────────────────┘    ║
║        │  │                                                  ║
║        │  ├─────────────────────────────────────────────────┤ ║
║        │  │ 💡 Info: Tasks created in a workspace are      ║
║        │  │    visible to all members of that workspace.   ║
║        │  └─────────────────────────────────────────────────┘ ║
╚════════════════════════════════════════════════════════════════╝
```

### Section 1: Pending Invitations

**Visible When**: `invitations.length > 0`

```javascript
{invitations.length > 0 && (
  <Card sx={{ background: "rgba(255,255,255,0.95)", mb: 4 }}>
    <CardContent>
      <Box display="flex" alignItems="center" mb={3}>
        <PersonAddIcon sx={{ fontSize: 32, color: "#667eea", mr: 2 }} />
        <Typography variant="h5" fontWeight="bold">
          جديد Invitations ({invitations.length})
        </Typography>
      </Box>
      <Divider sx={{ my: 2 }} />
      <Grid container spacing={2}>
        {invitations.map((invitation) => (
          <Grid item xs={12} md={6} key={invitation.id}>
            <InvitationCard invitation={invitation} />
          </Grid>
        ))}
      </Grid>
    </CardContent>
  </Card>
)}
```

**InvitationCard Component Structure**:
```
┌─────────────────────────────────┐
│ 📌 Workspace Name        [PENDING]
│ Invited by: user@email.com      │
│                                  │
│ [✓ Accept]    [✗ Decline]       │
└─────────────────────────────────┘
```

**Interaction**:
- Click "Accept" → calls respondToInvitation(id, true)
- Click "Decline" → calls respondToInvitation(id, false)
- Shows loading spinner during response
- Auto-removes on successful response
- Shows success notification

---

### Section 2: My Workspaces

**Header with Action**:
```javascript
<Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
  <Typography variant="h5" fontWeight="bold">
    My Workspaces
  </Typography>
  <Button
    variant="contained"
    startIcon={<AddIcon />}
    onClick={() => setCreateDialogOpen(true)}
  >
    New Workspace
  </Button>
</Box>
```

**Empty State** (when no workspaces):
```
┌─────────────────────────────────┐
│   No workspaces yet             │
│   [Create First Workspace]      │
└─────────────────────────────────┘
```

**Workspace Cards Grid** (2 columns on desktop, 1 on mobile):

**Personal Tasks Card** (Always present):
```
╔═════════════════════════════╗
║ 📝 My Personal Tasks        ║
║ Private personal tasks      ║
║ [ACTIVE ✓] (if selected)   ║
╚═════════════════════════════╝
  (Gradient: Primary)
  Click to select
  On hover: transforms, shadow
```

**Workspace Cards** (One per team workspace):
```
╔═════════════════════════════╗
║ 👥 Workspace Name           ║
║ Shared workspace            ║
║ [👤 Invite]  [ACTIVE ✓]   ║
╚═════════════════════════════╝
  (Gradient: Secondary)
  Click to select
  Hover: [Invite User] appears
```

**Code Structure**:
```javascript
<Grid container spacing={2}>
  {/* Personal Tasks Card */}
  <Grid item xs={12} md={6}>
    <Paper
      sx={{ p: 3, background: "linear-gradient(...)" }}
      onClick={() => dispatch(setSelectedWorkspaceId(null))}
    >
      <Typography variant="h6">📝 My Personal Tasks</Typography>
      <Typography variant="caption">Private personal tasks</Typography>
      {selectedWorkspaceId === null && <Chip label="Active" />}
    </Paper>
  </Grid>

  {/* Workspace Cards */}
  {workspaces.map((workspace) => (
    <Grid item xs={12} md={6} key={workspace.id}>
      <Paper
        onClick={() => dispatch(setSelectedWorkspaceId(workspace.id))}
        sx={{ p: 3, background: "linear-gradient(...)" }}
      >
        <Box display="flex" justifyContent="space-between">
          <Box>
            <Typography variant="h6">👥 {workspace.name}</Typography>
          </Box>
          <Box display="flex" gap={1}>
            {selectedWorkspaceId === workspace.id && <Chip label="Active" />}
            <IconButton 
              onClick={(e) => {
                e.stopPropagation();
                setSelectedWorkspaceForInvite(workspace.id);
                setInviteDialogOpen(true);
              }}
            >
              <PersonAddIcon />
            </IconButton>
          </Box>
        </Box>
      </Paper>
    </Grid>
  ))}
</Grid>
```

---

## 🎯 Dialogs & Modals

### Dialog 1: Create Workspace

```
╔════════════════════════════════════╗
║ Create New Workspace               ║
╠════════════════════════════════════╣
║                                    ║
║ Workspace Name:                    ║
║ [_____________________]             ║
║                                    ║
╠════════════════════════════════════╣
║                      [Cancel] [Create] ║
╚════════════════════════════════════╝
```

**Code**:
```javascript
<Dialog open={createDialogOpen} onClose={() => setCreateDialogOpen(false)}>
  <DialogTitle>Create New Workspace</DialogTitle>
  <DialogContent>
    <TextField
      autoFocus
      margin="dense"
      label="Workspace Name"
      fullWidth
      variant="outlined"
      value={newWorkspaceName}
      onChange={(e) => setNewWorkspaceName(e.target.value)}
      placeholder="e.g., Sales Team"
    />
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setCreateDialogOpen(false)}>Cancel</Button>
    <Button onClick={handleCreateWorkspace} variant="contained">
      Create
    </Button>
  </DialogActions>
</Dialog>
```

**Features**:
- Auto-focus on input
- Validation: reject empty names
- TODO: Backend API integration
- Success notification on create
- Add new workspace to Redux state

---

### Dialog 2: Invite User to Workspace

```
╔════════════════════════════════════╗
║ Invite User to Workspace           ║
╠════════════════════════════════════╣
║                                    ║
║ User Email:                        ║
║ [_____________________]             ║
║                                    ║
║ Workspace: Sales Team              ║
║ (displayed, not editable)          ║
║                                    ║
╠════════════════════════════════════╣
║                      [Cancel] [Send] ║
╚════════════════════════════════════╝
```

**Code**:
```javascript
<Dialog open={inviteDialogOpen} onClose={() => setInviteDialogOpen(false)}>
  <DialogTitle>Invite User to Workspace</DialogTitle>
  <DialogContent>
    <TextField
      autoFocus
      margin="dense"
      label="User Email"
      fullWidth
      type="email"
      variant="outlined"
      value={inviteEmail}
      onChange={(e) => setInviteEmail(e.target.value)}
      placeholder="user@example.com"
    />
    {selectedWorkspaceForInvite && (
      <Typography variant="caption" sx={{ mt: 2 }}>
        Workspace: <strong>
          {workspaces.find(w => w.id === selectedWorkspaceForInvite)?.name}
        </strong>
      </Typography>
    )}
  </DialogContent>
  <DialogActions>
    <Button onClick={() => setInviteDialogOpen(false)}>Cancel</Button>
    <Button onClick={handleInviteUser} variant="contained">
      Send Invite
    </Button>
  </DialogActions>
</Dialog>
```

**Features**:
- Auto-focus on email input
- Shows selected workspace
- Validation: email format + workspace selected
- TODO: Backend API integration
- Success/error notifications
- Clear form on close

---

## 🎨 Enhanced Navbar

### Visual Layout

```
╔════════════════════════════════════════════════════════════╗
║ Logo │ [Dashboard Chip] │ [X Invitations]  │  Hi John! │
║                                            │  [👤 Menu] ║
╚════════════════════════════════════════════════════════════╝
```

### Components Breakdown

**Left Section**:
```javascript
<Box display="flex" alignItems="center" gap={2}>
  <Typography variant="h6" fontWeight="bold">
    Task Management System
  </Typography>
  <Divider orientation="vertical" flexItem />
  <Chip
    icon={<DashboardIcon />}
    label={activeWorkspaceName}
    sx={{
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      color: "#fff",
      fontWeight: "bold",
    }}
  />
  {invitations.length > 0 && (
    <Chip
      icon={<GroupsIcon />}
      label={`${invitations.length} Invitations`}
      sx={{
        background: "#ff9800",
        color: "#fff",
        fontWeight: "bold",
      }}
    />
  )}
</Box>
```

**Right Section** (User Menu):
```javascript
<Box display="flex" alignItems="center" gap={2}>
  <Typography>Hi {currentUser?.firstName} 👋</Typography>
  <IconButton onClick={handleMenuOpen} size="small">
    <Avatar sx={{ bgcolor: '#1976d2', width: 40, height: 40 }}>
      {currentUser?.firstName?.charAt(0)?.toUpperCase()}
    </Avatar>
  </IconButton>
  <Menu anchorEl={anchorEl} open={open} onClose={handleMenuClose}>
    <MenuItem disabled>
      <Typography variant="caption">{currentUser?.email}</Typography>
    </MenuItem>
    <MenuItem onClick={handleWorkspaceManagement}>
      <GroupsIcon sx={{ mr: 1 }} />
      Workspace Management
    </MenuItem>
    <MenuItem onClick={handleSettings}>
      <SettingsIcon sx={{ mr: 1 }} />
      Settings
    </MenuItem>
    <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
      Logout
    </MenuItem>
  </Menu>
</Box>
```

---

## 🎨 Enhanced Sidebar

### Visual Layout

```
╔═══════════════════════╗
║ 📝 TaskFlow           ║
╠═══════════════════════╣
║ 📊 All Tasks          ║
║                       ║
║ 👥 Workspaces [3]     ║ ← Badge shows invitation count
║ ───────────────────── ║
║ 👥 Users              ║
╚═══════════════════════╝
```

### Code Structure

```javascript
import { Badge } from "@mui/material";
import { useAppSelector } from "../../store/hooks";

function Sidebar() {
  const invitations = useAppSelector(state => state.user.invitations);
  const isWorkspacesRoute = location.pathname.startsWith("/workspaces");

  return (
    <Drawer variant="permanent" anchor="right">
      <Toolbar>
        <Typography variant="h6" fontWeight="bold">
          📝 TaskFlow
        </Typography>
      </Toolbar>
      <List>
        <ListItemButton component={NavLink} to="/">
          <ListItemIcon><DashboardIcon /></ListItemIcon>
          <ListItemText primary="All Tasks" />
        </ListItemButton>

        <ListItemButton component={NavLink} to="/workspaces" selected={isWorkspacesRoute}>
          <ListItemIcon>
            <Badge badgeContent={invitations.length} color="error">
              <GroupsIcon />
            </Badge>
          </ListItemIcon>
          <ListItemText primary="Workspaces" />
        </ListItemButton>

        <Divider sx={{ my: 1 }} />

        <ListItemButton component={NavLink} to="/users">
          <ListItemIcon><PeopleIcon /></ListItemIcon>
          <ListItemText primary="Users" />
        </ListItemButton>
      </List>
    </Drawer>
  );
}
```

---

## 📊 State & Notifications

### Notification Types

**Success** (Green):
```
✓ Successfully accepted invitation!
```

**Error** (Red):
```
✗ Failed to respond to invitation
```

**Info** (Blue):
```
ℹ️ Creating workspace: Coming soon
```

**Warning** (Orange):
```
⚠️ Please enter a valid email
```

### Code
```javascript
const [notification, setNotification] = useState({
  open: false,
  message: "",
  severity: "success" | "error" | "info" | "warning"
});

// Show notification
setNotification({
  open: true,
  message: "Workspace created successfully!",
  severity: "success"
});

// Render
<Snackbar
  open={notification.open}
  autoHideDuration={6000}
  onClose={() => setNotification({ ...notification, open: false })}
  anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
>
  <Alert severity={notification.severity}>
    {notification.message}
  </Alert>
</Snackbar>
```

---

## 🔄 Navigation Flow

### Route Structure
```
/               → Dashboard (default, task management)
/workspaces     → Workspace Management (new)
/users          → Users List
/users/:id      → User Details
/settings       → Settings (placeholder)
/login          → Login Page
/create-user    → User Registration
```

### Navigation Methods

**From Navbar**:
- Click "Workspace Management" → `/workspaces`
- Click "Settings" → `/settings`
- Click "Logout" → `/login`

**From Sidebar**:
- Click "All Tasks" → `/`
- Click "Workspaces" → `/workspaces` (with badge showing invitations)
- Click "Users" → `/users`

**From WorkspaceManagement**:
- Click workspace card → stays on `/workspaces` but updates Redux selected workspace
- Can navigate back to `/` to see tasks in selected workspace

---

## 🎯 Integration Checklist

- [x] WorkspaceManagement component created
- [x] Enhanced Navbar with workspace context
- [x] Enhanced Sidebar with invitations badge
- [x] App.jsx routes updated
- [x] Redux thunks for workspace/invitation operations
- [ ] Backend API: POST /workspaces (create)
- [ ] Backend API: POST /workspaces/{id}/invite (invite user)
- [ ] Test workspace selection flow
- [ ] Test invitation accept/decline
- [ ] Test workspace switching
- [ ] Test task creation in workspace context
- [ ] Test empty states
- [ ] Test loading states
- [ ] Test error handling

---
