import { Box, Typography, Divider } from "@mui/material";

function TaskSection({ title, count, children, subtitle, action }) {
  return (
    <Box sx={{ mb: 4, width: "100%" }}>
      <Box
        sx={{
          mb: 2,
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ letterSpacing: 0.2 }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flexWrap: "wrap",
            justifyContent: "flex-end",
          }}
        >
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
            {count} משימות
          </Typography>
          {action}
        </Box>
      </Box>

      <Divider sx={{ borderColor: "#E2E8F0" }} />
      <Box sx={{ mt: 2 }}>{children}</Box>
    </Box>
  );
}

export default TaskSection;
