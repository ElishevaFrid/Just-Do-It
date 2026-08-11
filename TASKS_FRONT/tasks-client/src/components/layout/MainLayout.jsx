import { useState } from "react";
import { Box, Toolbar, useMediaQuery, useTheme } from "@mui/material";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { APP_BAR_HEIGHT, SIDEBAR_WIDTH, BACKGROUND_COLOR } from "./layoutConstants";

function MainLayout({ children }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", backgroundColor: BACKGROUND_COLOR }}>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          flexDirection: "column",
          flex: "1 1 0",
          minWidth: 0,
          pr: isMobile ? 0 : `${SIDEBAR_WIDTH}px`,
        }}
      >
        <Navbar onMenuClick={() => setSidebarOpen((open) => !open)} />
        <Toolbar />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 2, md: 3 },
            minHeight: `calc(100vh - ${APP_BAR_HEIGHT}px)`,
          }}
        >
          {children}
        </Box>
      </Box>


    </Box>
  );
}

export default MainLayout;
