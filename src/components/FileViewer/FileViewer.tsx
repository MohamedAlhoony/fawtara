"use client";
import React, { useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Typography,
} from "@mui/material";
import {
  Close,
  ChevronLeft,
  ChevronRight,
  Download,
  InsertDriveFile,
} from "@mui/icons-material";
import { apiUrl } from "@/lib/axios";

interface FileData {
  id: string;
  file: {
    path: string;
    originalName: string;
    mimetype?: string;
  };
}

interface FileViewerProps {
  files: FileData[];
  buttonLabel?: string;
  buttonVariant?: "text" | "outlined" | "contained";
  buttonSize?: "small" | "medium" | "large";
}

const FileViewer: React.FC<FileViewerProps> = ({
  files,
  buttonLabel = "View Files",
  buttonVariant = "outlined",
  buttonSize = "small",
}) => {
  const [open, setOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!files || files.length === 0) {
    return <Typography variant="body1">-</Typography>;
  }

  const handleOpen = () => {
    setCurrentIndex(0);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handlePrevious = () => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : files.length - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev < files.length - 1 ? prev + 1 : 0));
  };

  const currentFile = files[currentIndex];
  const fileUrl = `${apiUrl}/${currentFile.file.path}`;
  const isImage = currentFile.file.mimetype?.startsWith("image/");

  return (
    <>
      <Button
        variant={buttonVariant}
        size={buttonSize}
        onClick={handleOpen}
        startIcon={<InsertDriveFile />}
      >
        {buttonLabel} ({files.length})
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "background.paper",
            minHeight: "80vh",
          },
        }}
      >
        <Box
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            zIndex: 1,
          }}
        >
          <IconButton onClick={handleClose} color="inherit">
            <Close />
          </IconButton>
        </Box>

        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            p: 4,
            position: "relative",
          }}
        >
          {/* File Counter */}
          <Box
            sx={{
              position: "absolute",
              top: 16,
              left: "50%",
              transform: "translateX(-50%)",
              bgcolor: "rgba(0, 0, 0, 0.6)",
              color: "white",
              px: 2,
              py: 1,
              borderRadius: 1,
            }}
          >
            <Typography variant="body2">
              {currentIndex + 1} / {files.length}
            </Typography>
          </Box>

          {/* Navigation Arrows */}
          {files.length > 1 && (
            <>
              <IconButton
                onClick={handlePrevious}
                sx={{
                  position: "absolute",
                  left: 16,
                  top: "50%",
                  transform: "translateY(-50%)",
                  bgcolor: "rgba(0, 0, 0, 0.6)",
                  color: "white",
                  "&:hover": {
                    bgcolor: "rgba(0, 0, 0, 0.8)",
                  },
                }}
              >
                <ChevronLeft fontSize="large" />
              </IconButton>

              <IconButton
                onClick={handleNext}
                sx={{
                  position: "absolute",
                  right: 16,
                  top: "50%",
                  transform: "translateY(-50%)",
                  bgcolor: "rgba(0, 0, 0, 0.6)",
                  color: "white",
                  "&:hover": {
                    bgcolor: "rgba(0, 0, 0, 0.8)",
                  },
                }}
              >
                <ChevronRight fontSize="large" />
              </IconButton>
            </>
          )}

          {/* File Display */}
          <Box
            sx={{
              width: "100%",
              height: "60vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 3,
            }}
          >
            {isImage ? (
              <img
                src={fileUrl}
                alt={currentFile.file.originalName}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            ) : (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                }}
              >
                <InsertDriveFile sx={{ fontSize: 80, color: "text.secondary" }} />
                <Typography variant="h6" color="text.secondary">
                  Preview not available
                </Typography>
              </Box>
            )}
          </Box>

          {/* File Info and Actions */}
          <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 2,
            }}
          >
            <Typography variant="h6" align="center">
              {currentFile.file.originalName}
            </Typography>

            <Button
              variant="contained"
              startIcon={<Download />}
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
            >
              Download File
            </Button>
          </Box>

          {/* Thumbnail Navigation */}
          {files.length > 1 && (
            <Box
              sx={{
                display: "flex",
                gap: 1,
                mt: 3,
                overflowX: "auto",
                maxWidth: "100%",
                pb: 1,
              }}
            >
              {files.map((file, index) => {
                const thumbUrl = `${apiUrl}/${file.file.path}`;
                const isThumbImage = file.file.mimetype?.startsWith("image/");

                return (
                  <Box
                    key={file.id}
                    onClick={() => setCurrentIndex(index)}
                    sx={{
                      minWidth: 80,
                      height: 80,
                      border: 2,
                      borderColor:
                        index === currentIndex ? "primary.main" : "divider",
                      borderRadius: 1,
                      cursor: "pointer",
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: "background.default",
                      "&:hover": {
                        borderColor: "primary.light",
                      },
                    }}
                  >
                    {isThumbImage ? (
                      <img
                        src={thumbUrl}
                        alt={file.file.originalName}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <InsertDriveFile color="action" />
                    )}
                  </Box>
                );
              })}
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FileViewer;
