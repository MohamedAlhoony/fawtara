"use client";

import React from "react";
import { Box, Typography } from "@mui/material";
import Image from "next/image";

interface MaintenanceOverlayProps {
  show: boolean;
}

export const MaintenanceOverlay: React.FC<MaintenanceOverlayProps> = ({
  show,
}) => {
  if (!show) return null;

  return (
    <Box
      sx={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        backdropFilter: "blur(5px)",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Image
          src="/work-in-progress.gif"
          alt="Work in Progress"
          width={300}
          height={300}
          priority
          style={{
            maxWidth: "90vw",
            height: "auto",
          }}
        />
        <Typography
          variant="h5"
          sx={{
            color: "white",
            textAlign: "center",
            fontWeight: "bold",
            mt: 2,
          }}
        >
          النظام قيد الصيانة
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: "rgba(255, 255, 255, 0.8)",
            textAlign: "center",
          }}
        >
          System Under Maintenance
        </Typography>
      </Box>
    </Box>
  );
};
