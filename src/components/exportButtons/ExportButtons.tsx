"use client";
import React from "react";
import {
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import TableViewIcon from "@mui/icons-material/TableView";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import { useTranslations, useLocale } from "use-intl";
import CircularProgress from "@mui/material/CircularProgress";
import "../../../public/fonts/Amiri-Regular-normal";
import path from "path";

function ExportButtons({
  data,
  fileName = "export",
  loadingExcel = false,
  loadingPDF = false,
  onExportExcel,
  onExportPDF,
}: {
  data: any[];
  fileName?: string;
  loadingExcel?: boolean;
  loadingPDF?: boolean;
  onExportExcel?: (defaultExport: (data: any[]) => void) => void;
  onExportPDF?: (defaultExport: (data: any[]) => void) => void;
}) {
  const locale = useLocale();
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const t = useTranslations("app.exportButtons");

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleExportExcel = async () => {
    if (onExportExcel) {
      onExportExcel((exportData) => {
        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
        XLSX.writeFile(wb, `${fileName}.xlsx`);
        handleClose();
      });
    } else {
      const ws = XLSX.utils.json_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
      XLSX.writeFile(wb, `${fileName}.xlsx`);
      handleClose();
    }
  };

  const handleExportPDF = async () => {
    const ROW_HEIGHT = 6;
    const HEADER_HEIGHT = 12;
    const TITLE_HEIGHT = 10;
    const TOP_MARGIN = 20;
    const BOTTOM_MARGIN = 20;
    const PAGE_HEIGHT = 297; // A4 height in mm
    const getMaxRowsPerPage = () => {
      return Math.floor(
        (PAGE_HEIGHT -
          TOP_MARGIN -
          BOTTOM_MARGIN -
          TITLE_HEIGHT -
          HEADER_HEIGHT) /
          ROW_HEIGHT
      );
    };
    const exportToPDF = (exportData: any[]) => {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      doc.setFont("Amiri-Regular");
      doc.setFontSize(10);
      const keys = exportData.length > 0 ? Object.keys(exportData[0]) : [];
      const marginX = 15;
      const isRTL = locale === "ar";
      const pageWidth = 210;
      const usableWidth = pageWidth - 2 * marginX;
      const startX = isRTL ? pageWidth - marginX : marginX;
      const align = isRTL ? "right" : "left";
      // Dynamically calculate colWidth so all columns fit within margins
      const colWidth =
        keys.length > 0 ? usableWidth / keys.length : usableWidth;
      let y = TOP_MARGIN;
      let rowIndex = 0;
      const maxRowsPerPage = getMaxRowsPerPage();
      // Add logo at the top left (or right for RTL)
      const logoWidth = 15.25;
      const logoHeight = 25;
      const logoX = isRTL ? pageWidth - marginX - logoWidth : marginX;
      var img = new Image();
      img.src = "/images/logo.png";
      doc.addImage(img, "PNG", logoX, 5, logoWidth, logoHeight);
      y += logoHeight + 3;
      // Title
      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text(fileName, startX, y, { align });
      y += TITLE_HEIGHT;
      // Header
      doc.setFontSize(8);
      doc.setTextColor(0, 102, 204);
      // Wrap header text
      let headerMaxLines = 1;
      const headerLinesArr = keys.map((key) => {
        const lines = doc.splitTextToSize(String(key), colWidth - 2);
        if (lines.length > headerMaxLines) headerMaxLines = lines.length;
        return lines;
      });
      for (let lineIdx = 0; lineIdx < headerMaxLines; lineIdx++) {
        keys.forEach((key, i) => {
          const x = isRTL ? startX - i * colWidth : startX + i * colWidth;
          const lines = headerLinesArr[i];
          const text = lines[lineIdx] ?? "";
          doc.text(text, x, y, { align, maxWidth: colWidth - 2 });
        });
        y += HEADER_HEIGHT / headerMaxLines;
      }
      // Rows with pagination and bottom margin
      doc.setFontSize(7);
      doc.setTextColor(60, 60, 60);
      exportData.forEach((row, idx) => {
        // Calculate the height needed for this row
        let maxLines = 1;
        const cellLinesArr = keys.map((key) => {
          const lines = doc.splitTextToSize(
            String(row[key] ?? ""),
            colWidth - 2
          );
          if (lines.length > maxLines) maxLines = lines.length;
          return lines;
        });
        const rowHeightNeeded = maxLines * ROW_HEIGHT;
        // If not enough space for the row (respecting bottom margin), start a new page
        if (y + rowHeightNeeded + BOTTOM_MARGIN > PAGE_HEIGHT) {
          doc.addPage();
          y = TOP_MARGIN;
          // Add logo on new page
          var img = new Image();
          img.src = "/images/logo.png";
          doc.addImage(img, "PNG", logoX, 5, logoWidth, logoHeight);
          y += logoHeight + 3;
          // Title
          doc.setFontSize(14);
          doc.setTextColor(40, 40, 40);
          doc.text(fileName, startX, y, { align });
          y += TITLE_HEIGHT;
          // Header
          doc.setFontSize(8);
          doc.setTextColor(0, 102, 204);
          let headerMaxLines = 1;
          const headerLinesArr = keys.map((key) => {
            const lines = doc.splitTextToSize(String(key), colWidth - 2);
            if (lines.length > headerMaxLines) headerMaxLines = lines.length;
            return lines;
          });
          for (let lineIdx = 0; lineIdx < headerMaxLines; lineIdx++) {
            keys.forEach((key, i) => {
              const x = isRTL ? startX - i * colWidth : startX + i * colWidth;
              const lines = headerLinesArr[i];
              const text = lines[lineIdx] ?? "";
              doc.text(text, x, y, { align, maxWidth: colWidth - 2 });
            });
            y += HEADER_HEIGHT / headerMaxLines;
          }
          doc.setFontSize(7);
          doc.setTextColor(60, 60, 60);
          rowIndex = 0;
        }
        // Draw the row
        for (let lineIdx = 0; lineIdx < maxLines; lineIdx++) {
          keys.forEach((key, i) => {
            const x = isRTL ? startX - i * colWidth : startX + i * colWidth;
            const lines = cellLinesArr[i];
            const text = lines[lineIdx] ?? "";
            doc.text(text, x, y, { align, maxWidth: colWidth - 2 });
          });
          y += ROW_HEIGHT;
        }
        rowIndex++;
      });
      doc.save(`${fileName}.pdf`);
      handleClose();
    };
    if (onExportPDF) {
      onExportPDF(exportToPDF);
    } else {
      exportToPDF(data);
    }
  };

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<FileDownloadIcon />}
        endIcon={<ArrowDropDownIcon />}
        onClick={handleClick}
      >
        {t("export")}
      </Button>
      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        <MenuItem onClick={handleExportExcel} disabled={loadingExcel}>
          <ListItemIcon>
            {loadingExcel ? (
              <CircularProgress size={20} />
            ) : (
              <TableViewIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText>
            {loadingExcel ? t("exporting") : t("exportToExcel")}
          </ListItemText>
        </MenuItem>
        <MenuItem onClick={handleExportPDF} disabled={loadingPDF}>
          <ListItemIcon>
            {loadingPDF ? (
              <CircularProgress size={20} />
            ) : (
              <PictureAsPdfIcon fontSize="small" />
            )}
          </ListItemIcon>
          <ListItemText>
            {loadingPDF ? t("exporting") : t("exportToPDF")}
          </ListItemText>
        </MenuItem>
      </Menu>
    </>
  );
}

export default ExportButtons;
