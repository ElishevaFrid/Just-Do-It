import { Box, Toolbar } from "@mui/material";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { APP_BAR_HEIGHT, SIDEBAR_WIDTH } from "./layoutConstants";

function MainLayout({ children }) {
  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          minWidth: 0,
          mr: `${SIDEBAR_WIDTH}px`,
        }}
      >
        <Navbar />
        <Toolbar />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            backgroundColor: "#f5f7fb",
            minHeight: `calc(100vh - ${APP_BAR_HEIGHT}px)`,
          }}
        >
          {children}
        </Box>
      </Box>

      <Sidebar />
    </Box>
  );
}

export default MainLayout;
