const companyName = "Tashmi and Kavisha Accessories";
const currency = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
  minimumFractionDigits: 2
});
const dateFormatter = new Intl.DateTimeFormat("en-LK", {
  year: "numeric",
  month: "short",
  day: "2-digit"
});

function formatCurrency(value) {
  return currency.format(Number(value) || 0);
}

function safeFilename(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function loadPdfImage(imageUrl) {
  if (!imageUrl) return null;
  const response = await fetch(new URL(imageUrl, window.location.origin));
  if (!response.ok) return null;

  const blob = await response.blob();
  if (!["image/jpeg", "image/png", "image/webp"].includes(blob.type)) return null;

  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  canvas.getContext("2d").drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.9);
}

export async function createReport({ title, summary, columns, rows }) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable")
  ]);
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const now = new Date();

  doc.setFillColor(23, 32, 51);
  doc.rect(0, 0, pageWidth, 36, "F");
  doc.setFillColor(53, 89, 224);
  doc.roundedRect(12, 9, 15, 15, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("T&K", 19.5, 18.2, { align: "center" });
  doc.setFontSize(15);
  doc.text(companyName, 33, 15);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text(title, 33, 23);
  doc.text("Accessories Inventory & Order Management", 33, 30);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text("REPORT DATE", pageWidth - 12, 13, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(dateFormatter.format(now), pageWidth - 12, 20, { align: "right" });

  const summaryGap = 4;
  const summaryWidth = (pageWidth - 24 - summaryGap * (summary.length - 1)) / summary.length;
  summary.forEach((item, index) => {
    const x = 12 + index * (summaryWidth + summaryGap);
    doc.setFillColor(245, 247, 251);
    doc.roundedRect(x, 42, summaryWidth, 17, 2, 2, "F");
    doc.setTextColor(113, 128, 150);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.text(item.label.toUpperCase(), x + 4, 48);
    doc.setTextColor(23, 32, 51);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(String(item.value), x + 4, 55);
  });

  autoTable(doc, {
    startY: 65,
    head: [columns],
    body: rows,
    theme: "grid",
    margin: { left: 12, right: 12, bottom: 18 },
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 3,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
      overflow: "linebreak",
      valign: "middle"
    },
    headStyles: {
      fillColor: [23, 32, 51],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      minCellHeight: 10
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    didDrawPage: () => {
      doc.setDrawColor(226, 232, 240);
      doc.line(12, pageHeight - 12, pageWidth - 12, pageHeight - 12);
      doc.setTextColor(113, 128, 150);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.text(companyName, 12, pageHeight - 7);
      doc.text(`Page ${doc.internal.getNumberOfPages()}`, pageWidth - 12, pageHeight - 7, { align: "right" });
    }
  });

  return doc;
}

export async function downloadReport({ filename, ...report }) {
  const doc = await createReport(report);
  doc.save(`${safeFilename(filename)}-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export async function downloadInvoicePdf(order) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable")
  ]);
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const invoiceDate = new Date(order.createdAt);

  doc.setProperties({
    title: `Invoice ${order.invoiceNumber || "pending"}`,
    subject: `Order invoice for ${order.shopName}`,
    author: companyName
  });

  doc.setFillColor(23, 32, 51);
  doc.rect(0, 0, pageWidth, 47, "F");
  doc.setFillColor(53, 89, 224);
  doc.roundedRect(14, 11, 16, 16, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("T&K", 22, 21, { align: "center" });
  doc.setFontSize(17);
  doc.text(companyName, 36, 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text("Accessories Inventory & Order Management", 36, 26);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text("SALES INVOICE", pageWidth - 14, 18, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text(`Invoice no: ${order.invoiceNumber || "Not assigned"}`, pageWidth - 14, 26, { align: "right" });

  doc.setFillColor(245, 247, 251);
  doc.roundedRect(14, 56, pageWidth - 28, 27, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(113, 128, 150);
  doc.text("BILLED TO", 19, 64);
  doc.text("INVOICE DATE", pageWidth - 19, 64, { align: "right" });
  doc.setFontSize(11);
  doc.setTextColor(23, 32, 51);
  doc.text(String(order.shopName), 19, 74);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(dateFormatter.format(invoiceDate), pageWidth - 19, 74, { align: "right" });

  autoTable(doc, {
    startY: 92,
    head: [["Item name", "Item code", "Unit price", "Qty", "Amount"]],
    body: order.items.map((item) => [
      item.name,
      item.itemCode,
      formatCurrency(item.unitPrice),
      String(item.quantity),
      formatCurrency(item.lineTotal)
    ]),
    theme: "grid",
    margin: { left: 14, right: 14, bottom: 24 },
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 4,
      textColor: [51, 65, 85],
      lineColor: [226, 232, 240],
      lineWidth: 0.15,
      overflow: "linebreak",
      valign: "middle"
    },
    headStyles: {
      fillColor: [23, 32, 51],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      minCellHeight: 11
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { cellWidth: 30 },
      2: { halign: "right", cellWidth: 32 },
      3: { halign: "right", cellWidth: 16 },
      4: { halign: "right", cellWidth: 32 }
    }
  });

  let totalY = doc.lastAutoTable.finalY + 10;
  if (totalY > pageHeight - 55) {
    doc.addPage();
    totalY = 25;
  }
  doc.setDrawColor(226, 232, 240);
  doc.line(pageWidth - 82, totalY - 5, pageWidth - 14, totalY - 5);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(113, 128, 150);
  doc.text(`Total items: ${order.items.reduce((sum, item) => sum + item.quantity, 0)}`, pageWidth - 82, totalY + 2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(23, 32, 51);
  doc.text("TOTAL", pageWidth - 82, totalY + 12);
  doc.setTextColor(53, 89, 224);
  doc.text(formatCurrency(order.total), pageWidth - 14, totalY + 12, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(113, 128, 150);
  doc.text("Thank you for your order.", pageWidth / 2, totalY + 28, { align: "center" });

  const pageCount = doc.internal.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, pageHeight - 14, pageWidth - 14, pageHeight - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(113, 128, 150);
    doc.text(companyName, 14, pageHeight - 8);
    doc.text(`Page ${page} of ${pageCount}`, pageWidth - 14, pageHeight - 8, { align: "right" });
  }

  const invoiceFilename = safeFilename(`invoice-${order.invoiceNumber || order._id}`) || `invoice-${order._id}`;
  doc.save(`${invoiceFilename}.pdf`);
}

export async function downloadStockChartPdf(products, salesByProductId) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const maxUnits = Math.max(
    ...products.map((product) => product.quantity + (salesByProductId[product._id] || 0)),
    0
  );
  const items = [...products].sort((first, second) => {
    const firstTotal = first.quantity + (salesByProductId[first._id] || 0);
    const secondTotal = second.quantity + (salesByProductId[second._id] || 0);
    return secondTotal - firstTotal;
  });
  const imageDataById = new Map(
    await Promise.all(items.map(async (product) => [product._id, await loadPdfImage(product.imageUrl)]))
  );
  const rowsPerPage = 7;
  const pageCount = Math.max(1, Math.ceil(items.length / rowsPerPage));

  doc.setProperties({
    title: "Items Sold and Available Stock Chart",
    subject: "Lifetime sold quantities and current stock by inventory item",
    author: companyName
  });

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    if (pageIndex > 0) doc.addPage("a4", "landscape");
    const startIndex = pageIndex * rowsPerPage;
    const pageItems = items.slice(startIndex, startIndex + rowsPerPage);

    doc.setFillColor(23, 32, 51);
    doc.rect(0, 0, pageWidth, 36, "F");
    doc.setFillColor(53, 89, 224);
    doc.roundedRect(margin, 9, 15, 15, 3, 3, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("T&K", margin + 7.5, 18.2, { align: "center" });
    doc.setFontSize(15);
    doc.text(companyName, 33, 15);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(203, 213, 225);
    doc.text("Items Sold and Available Stock Chart", 33, 24);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text("REPORT DATE", pageWidth - margin, 13, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(dateFormatter.format(new Date()), pageWidth - margin, 20, { align: "right" });

    doc.setFillColor(79, 70, 229);
    doc.roundedRect(margin, 43, 4, 4, 1, 1, "F");
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text("Sold", margin + 7, 46.2);
    doc.setFillColor(16, 185, 129);
    doc.roundedRect(margin + 27, 43, 4, 4, 1, 1, "F");
    doc.text("Available now", margin + 34, 46.2);

    const rowStartY = 58;
    const rowHeight = 19;
    const imageX = margin;
    const imageSize = 14;
    const labelX = 30;
    const barX = 100;
    const barWidth = 122;
    const trackEndX = barX + barWidth;

    pageItems.forEach((product, rowIndex) => {
      const y = rowStartY + rowIndex * rowHeight;
      const sold = salesByProductId[product._id] || 0;
      const available = product.quantity;
      const total = sold + available;
      const soldWidth = maxUnits > 0 ? (sold / maxUnits) * barWidth : 0;
      const availableWidth = maxUnits > 0 ? (available / maxUnits) * barWidth : 0;

      const imageData = imageDataById.get(product._id);
      if (imageData) {
        doc.addImage(imageData, "JPEG", imageX, y - 4, imageSize, imageSize);
      } else {
        doc.setFillColor(241, 245, 249);
        doc.roundedRect(imageX, y - 4, imageSize, imageSize, 2, 2, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(6);
        doc.setTextColor(148, 163, 184);
        doc.text("IMG", imageX + imageSize / 2, y + 4, { align: "center" });
      }

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(23, 32, 51);
      doc.text(String(product.name).slice(0, 35), labelX, y + 3);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(113, 128, 150);
      doc.text(`Code: ${product.itemCode}`, labelX, y + 8);

      doc.setFillColor(241, 245, 249);
      doc.roundedRect(barX, y, barWidth, 6, 2, 2, "F");
      if (soldWidth > 0) {
        doc.setFillColor(79, 70, 229);
        doc.roundedRect(barX, y, Math.max(soldWidth, 1), 6, 2, 2, "F");
      }
      if (availableWidth > 0) {
        doc.setFillColor(available <= 5 ? 245 : 16, available <= 5 ? 158 : 185, available <= 5 ? 11 : 129);
        doc.rect(barX + soldWidth, y, Math.max(availableWidth, 1), 6, "F");
      }

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(`Sold ${sold}`, barX, y + 12);
      doc.text(`Available ${available}`, barX + 34, y + 12);
      doc.setFont("helvetica", "bold");
      doc.text(`Total ${total}`, trackEndX + 8, y + 4);
    });

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(113, 128, 150);
    doc.text(companyName, margin, pageHeight - 7);
    doc.text(`Page ${pageIndex + 1} of ${pageCount}`, pageWidth - margin, pageHeight - 7, { align: "right" });
  }

  doc.save(`tashmi-kavisha-stock-chart-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export { formatCurrency };
