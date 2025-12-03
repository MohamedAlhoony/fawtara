"use client";
import React, { useEffect } from "react";
import jsPDF from "jspdf";
import { useUser } from "@/lib/providers/UserProvider";
import "../../../public/fonts/Amiri-Regular-normal";
interface PDFDialogProps<T = any> {
  open: boolean;
  onClose: () => void;
  data: T;
  fileName?: string;
  renderPDF: (doc: jsPDF, data: T, user: any) => void;
  loading?: boolean;
}

const PDFDialog = <T,>({
  open,
  onClose,
  data,
  fileName = "document",
  renderPDF,
  loading = false,
}: PDFDialogProps<T>) => {
  const { user } = useUser();

  useEffect(() => {
    if (open && data && user && !loading) {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      doc.setFont("Amiri-Regular");
      renderPDF(doc, data, user);
      const blob = doc.output("blob");
      const url = URL.createObjectURL(blob);

      // Open in new tab and trigger print
      const printWindow = window.open(url, "_blank");
      if (printWindow) {
        printWindow.onload = () => {
          printWindow.focus();
          printWindow.print();
        };
      }

      // Cleanup and close dialog after opening
      setTimeout(() => {
        URL.revokeObjectURL(url);
        onClose();
      }, 1000);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, data, user, renderPDF, loading]);

  return null;
};

export default PDFDialog;
