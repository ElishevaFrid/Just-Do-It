# Frontend Design Guide - Task Management System

## Overview
The frontend has been redesigned to support workspace-aware task management with full invitation and collaboration features.

---

## 🎨 Design System

### Color Scheme
- **Primary Gradient**: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)` (Purple/Blue)
- **Secondary Gradient**: `linear-gradient(135deg, #f093fb 0%, #f5576c 100%)` (Pink/Red)
- **Success**: `#4caf50` (Green)
- **Warning**: `#ff9800` (Orange)
- **Danger**: `#dc3545` (Red)
- **Background**: `#f5f7fb` (Light Gray)
- **Text**: `#333333` (Dark Gray)

### Typography
- **Heading**: Bold, 24-32px, Primary Color
- **Subtitle**: Regular, 16-18px, Secondary Text
- **Body**: Regular, 14-16px, Default Text
- **Caption**: Regular, 12-14px, Gray Text

### Components
- **Cards**: White background, rounded corners (8px), soft shadow
- **Buttons**: Rounded corners (4-8px), gradient backgrounds, smooth transitions
- **Inputs**: Rounded corners (4px), bordered style, focus state with color change
- **Chips**: Rounded pills (20px), compact design with icons

---

## 📱 Screen Layouts

### 1. **Dashboard** (`/`)
**Purpose**: Main task management interface with workspace context

#### Layout Structure
```
┌─────────────────────────────────────────────────────┐
│  Navbar (Fixed Top)                                 │
│  ├─ Logo + "المشاريع الجديدة"                       │
│  ├─ Active Workspace: [Dashboard Chip]              │
│  ├─ Notifications Badge: [X Invitations]            │
│  └─ User Menu (Avatar + Dropdown)                   │
├─────────────────────────────────────────────────────┤
│  Sidebar (Fixed Right)  │  Main Content            │
│  ├─ TaskFlow Logo       │  ┌─────────────────────┐ │
│  ├─ Dashboard           │  │ Header               │ │
│  ├─ Workspaces (Badge)  │  │ "My Tasks"           │ │
│  ├─ Users               │  ├─────────────────────┤ │
│  └─ Settings            │  │ Workspace Selector  │ │
│                         │  │ [Select ▼]          │ │
│                         │  ├─────────────────────┤ │
│                         │  │ [+ Add Task] [⚡]    │ │
│                         │  │ [Smart Input]       │ │
│                         │  ├─────────────────────┤ │
│                         │  │ Task Cards List      │ │
│                         │  │ ┌───────────────────┐│ │
│                         │  │ │ Task 1 Card       ││ │
│                         │  │ │ Edit | Delete     ││ │
│                         │  │ └───────────────────┘│ │
│                         │  │ ┌───────────────────┐│ │
│                         │  │ │ Task 2 Card       ││ │
│                         │  │ │ Edit | Delete     ││ │
│                         │  │ └───────────────────┘│ │
│                         │  └─────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

#### Features
- **Workspace Selector**
  - Dropdown with "Personal" (default) and user's workspaces
  - Triggers task reload on change
  - Currently selected workspace highlighted in navbar

- **Task Operations**
  - Add new task button (creates in active workspace context)
  - Smart text parsing for bulk task creation
  - Quick-add tasks with smart AI parsing
  - Edit tasks inline (with confirmation)
  - Delete tasks with confirmation dialog

- **Task Display**
  - Task cards showing title, description, status
  - Edit and delete actions per task
  - Empty state when no tasks exist
  - Loading spinner during data fetch

#### State Management
```javascript
Redux State:
- selectedWorkspaceId: null (personal) or number (workspace ID)
- workspaces: Array<WorkspaceDto>
- tasks: Array<TaskItem>
```

---

### 2. **Workspace Management** (`/workspaces`)
**Purpose**: Manage workspaces, handle invitations, view memberships

#### Layout Structure
```
┌─────────────────────────────────────────────────────┐
│  Navbar (Fixed Top)                                 │
├─────────────────────────────────────────────────────┤
│  Sidebar (Fixed Right)  │  Main Content            │
│                         │  ┌─────────────────────┐ │
│                         │  │ Header               │ │
│                         │  │ "Workspace Management"│ │
│                         │  ├─────────────────────┤ │
│                         │  │ PENDING INVITATIONS  │ │
│                         │  │ (If count > 0)       │ │
│                         │  │ ┌───────────────────┐│ │
│                         │  │ │ 👥 Workspace Name  ││ │
│                         │  │ │ Invited by: email  ││ │
│                         │  │ │ Status: Pending    ││ │
│                         │  │ │ [✓ Accept] [✗ Deny]││ │
│                         │  │ └───────────────────┘│ │
│                         │  ├─────────────────────┤ │
│                         │  │ MY WORKSPACES       │ │
│                         │  │ ┌───────────────────┐│ │
│                         │  │ │ 📝 Personal Tasks  ││ │
│                         │  │ │ Private tasks    │ ││ │
│                         │  │ │ (gradient bg)      ││ │
│                         │  │ └───────────────────┘│ │
│                         │  │ ┌───────────────────┐│ │
│                         │  │ │ 👥 Team Workspace ││ │
│                         │  │ │ Shared workspace │ ││ │
│                         │  │ │ [👤 Invite User] ││ │
│                         │  │ └───────────────────┘│ │
│                         │  │ [+ New Workspace]   │ │
│                         │  ├─────────────────────┤ │
│                         │  │ Info Alert           │ │
│                         │  │ 💡 Tasks created...│ │
│                         │  └─────────────────────┘ │
└─────────────────────────────────────────────────────┘
```

#### Features
- **Pending Invitations Section**
  - Show all pending invitations with:
    - Workspace name
    - Invited by (email)
    - Accept/Decline buttons
    - Loading states during response
  - Auto-remove invitation on response
  - Add workspace to workspaces list on accept

- **Workspaces Grid**
  - Personal tasks card (always available)
  - User's workspace cards with gradient backgrounds
  - Click card to set as active workspace (navigates back to dashboard)
  - Highlight active workspace with border/badge
  - Invite user button on workspace hover

- **Dialogs**
  - Create Workspace
    - Input field for workspace name
    - Create button
    - Validation for empty name
  - Invite User
    - Email input field
    - Workspace selector
    - Send invite button
    - Success/error notifications

#### State Management
```javascript
Redux State:
- workspaces: Array<WorkspaceDto>
- invitations: Array<WorkspaceInvitationDto>
- selectedWorkspaceId: null or number
- loading: boolean
- responding: null or invitationId
```

---

### 3. **Navbar** (Component)
**Purpose**: Top navigation bar showing app context

#### Components
- **Logo Section**
  - App title: "Task Management System"
  
- **Context Display**
  - Active Workspace Chip
    - Icon: DashboardIcon
    - Text: Workspace name or "My Tasks"
    - Background: Primary gradient
    - Text: White
    
  - Invitations Badge
    - Icon: GroupsIcon with Badge
    - Displays count of pending invitations
    - Background: Orange
    - Only shows if count > 0

- **User Menu**
  - Avatar (user's first letter)
  - Dropdown menu with:
    - User email (disabled item)
    - Workspace Management link
    - Settings link
    - Logout button (red text)

#### Interaction
- Click avatar → open menu
- Click "Workspaces" → navigate to `/workspaces`
- Click "Settings" → navigate to `/settings`
- Click "Logout" → clear auth, navigate to `/login`

---

### 4. **Sidebar** (Component)
**Purpose**: Main navigation menu

#### Items
1. **Dashboard** 
   - Icon: DashboardIcon
   - Route: `/`
   - Label: "My Tasks"
   - Active when on dashboard

2. **Workspaces** (NEW)
   - Icon: GroupsIcon with Badge
   - Badge: Count of pending invitations
   - Route: `/workspaces`
   - Label: "Workspaces"
   - Active when on workspace management

3. **Users**
   - Icon: PeopleIcon
   - Route: `/users`
   - Label: "Users"
   - Active when on users page

#### Styling
- Fixed right side drawer (240px width)
- White background with subtle border
- Active item highlighted with primary color
- Smooth transitions on hover

---

## 🔄 Data Flow

### Workspace Selection Flow
```
User selects workspace in Dashboard
    ↓
Dispatches setSelectedWorkspaceId()
    ↓
Redux updates selectedWorkspaceId + localStorage
    ↓
apiClient.js reads from localStorage
    ↓
Injects X-Active-Workspace-Id header
    ↓
Backend reads header
    ↓
Returns workspace-scoped tasks
    ↓
Dashboard re-renders with new tasks
```

### Invitation Response Flow
```
User clicks Accept/Decline on invitation
    ↓
Dispatches respondToInvitation()
    ↓
API call: POST /workspaces/invitations/{id}/respond
    ↓
Backend:
  - Updates invitation status
  - If accepted: adds user to workspace members
    ↓
API response includes workspace data (if accepted)
    ↓
Redux:
  - Removes invitation from invitations array
  - If accepted: adds workspace to workspaces array
    ↓
UI updates to reflect changes
    ↓
Show success notification
```

### Task Creation Flow (with Workspace Context)
```
User creates task in active workspace
    ↓
TaskForm.jsx sends POST /tasks
    ↓
apiClient.js injects:
  - Authorization header (JWT token)
  - X-Active-Workspace-Id header
    ↓
Backend:
  - Extracts userId from token
  - Extracts workspaceId from header
  - Validates workspace membership
  - Creates task with WorkspaceId
    ↓
Returns created task
    ↓
Dashboard reloads tasks
    ↓
New task appears in list
```

---

## 🎯 Key Features & Implementation

### 1. **Workspace Context Centralization**
- Active workspace stored in Redux + localStorage
- Header-based workspace context (X-Active-Workspace-Id)
- Frontend never explicitly passes workspaceId to task APIs
- Backend enforces workspace membership

### 2. **Invitation Management**
- Display pending invitations prominently
- One-click accept/decline
- Auto-add to workspaces on accept
- Badge notification in navbar and sidebar

### 3. **Workspace Switching**
- Dropdown selector in dashboard
- Quick-switch cards in workspace management
- Active workspace highlighted
- Tasks reload on switch

### 4. **Role-Based Workspace Access**
- User can only see workspaces they're members of
- Can only access tasks from those workspaces
- Backend enforces membership validation

---

## 📊 Component Hierarchy

```
App.jsx
├─ MainLayout
│  ├─ Navbar
│  │  └─ User Menu (useAppSelector hooks)
│  ├─ Sidebar
│  │  └─ Navigation links (useAppSelector hooks)
│  └─ Routes
│     ├─ Dashboard (/)
│     │  ├─ Workspace Selector
│     │  ├─ TaskForm Dialog
│     │  ├─ TaskCard (repeated)
│     │  ├─ SmartTaskModal
│     │  └─ Notifications
│     ├─ WorkspaceManagement (/workspaces)
│     │  ├─ Invitations Section
│     │  │  └─ InvitationCard (repeated)
│     │  ├─ Workspaces Grid
│     │  │  └─ WorkspaceCard (repeated)
│     │  ├─ CreateWorkspaceDialog
│     │  ├─ InviteUserDialog
│     │  └─ Notifications
│     ├─ UsersList (/users)
│     └─ UserDetails (/users/:id)
```

---

## 🔐 Security Features

### Frontend Security
1. **JWT Token Management**
   - Stored in localStorage (vulnerable note: consider sessionStorage)
   - Automatically injected in Authorization header
   - Cleared on logout

2. **Workspace Membership Validation**
   - Backend enforces membership before allowing task access
   - Frontend reflects backend restrictions

3. **User ID Extraction**
   - Backend extracts userId from JWT token claims
   - Cannot be overridden by frontend

4. **Workspace Context Header**
   - X-Active-Workspace-Id read from localStorage
   - Backend validates user is member of requested workspace
   - Invalid workspace returns 403 Forbidden

---

## 📝 API Integration Points

### Task API Calls
```javascript
// No workspaceId parameter - uses header instead
getTasks()                    // GET /tasks
createTask(task)              // POST /tasks
updateTask(id, task)          // PUT /tasks/{id}
deleteTask(id)                // DELETE /tasks/{id}
createTasksFromText(text)     // POST /tasks/bulk
createTasksFromSmartText(text)// POST /tasks/smart-create
```

### Workspace API Calls
```javascript
getWorkspaces()                    // GET /workspaces
getWorkspaceInvitations()         // GET /workspaces/invitations
respondToInvitation(id, accepted) // POST /workspaces/invitations/{id}/respond
// TODO: createWorkspace()         // POST /workspaces
// TODO: inviteUserToWorkspace()   // POST /workspaces/{id}/invite
```

---

## 🚀 Future Enhancements

1. **Workspace Creation**
   - Dialog already built
   - Need backend endpoint: POST /workspaces
   - Return created workspace
   - Add to Redux workspaces array

2. **User Invitation**
   - Dialog already built
   - Need backend endpoint: POST /workspaces/{id}/invite
   - Send email/notification
   - Create WorkspaceInvitation record

3. **Workspace Settings**
   - Edit workspace name
   - Remove members
   - Change member roles (Owner/Member)
   - Delete workspace

4. **Real-time Updates**
   - WebSocket connections for live task updates
   - Real-time invitation notifications
   - Presence indicators for workspace members

5. **Analytics & Reporting**
   - Task completion rates by workspace
   - Team productivity metrics
   - Task distribution charts

---

## 📚 Related Files

### Frontend Pages
- `TASKS_FRONT/tasks-client/src/pages/Dashboard.jsx`
- `TASKS_FRONT/tasks-client/src/pages/WorkspaceManagement.jsx`

### Frontend Components
- `TASKS_FRONT/tasks-client/src/components/layout/Navbar.jsx`
- `TASKS_FRONT/tasks-client/src/components/layout/Sidebar.jsx`

### Redux State
- `TASKS_FRONT/tasks-client/src/store/userSlice.js`

### API Services
- `TASKS_FRONT/tasks-client/src/api/apiClient.js`
- `TASKS_FRONT/tasks-client/src/api/tasksService.js`
- `TASKS_FRONT/tasks-client/src/api/workspacesService.js`

### Backend Controllers
- `TASKS/TASKS/Controllers/TasksController.cs`
- `TASKS/TASKS/Controllers/WorkspacesController.cs`
- `TASKS/TASKS/Controllers/AuthController.cs`

### Backend Models
- `TASKS/TASKS/Models/Workspace.cs`
- `TASKS/TASKS/Models/WorkspaceMember.cs`
- `TASKS/TASKS/Models/WorkspaceInvitation.cs`
