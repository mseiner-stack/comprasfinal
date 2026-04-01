import jsPDF from 'jspdf';
import { Product } from './data';

export function exportShoppingListPDF(
  supermarketItems: Product[],
  avinkaItems: Product[],
  purchasedIds: Set<string>,
  unavailableIds: Set<string>
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  let yPosition = 20;
  const margin = 15;
  const contentWidth = pageWidth - 2 * margin;

  // Title
  doc.setFontSize(20);
  doc.setTextColor(0, 0, 0);
  doc.text('Shopping List', margin, yPosition);
  yPosition += 10;

  // Date
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  const today = new Date().toLocaleDateString('es-ES', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  doc.text(`Generated: ${today}`, margin, yPosition);
  yPosition += 8;

  const addSection = (title: string, items: Product[], color: [number, number, number]) => {
    if (items.length === 0) return;

    // Check if we need a new page
    if (yPosition > pageHeight - 40) {
      doc.addPage();
      yPosition = 20;
    }

    // Section header
    doc.setFontSize(14);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(title, margin, yPosition);
    yPosition += 6;

    // Progress line
    doc.setDrawColor(color[0], color[1], color[2]);
    doc.setLineWidth(0.5);
    doc.line(margin, yPosition, margin + contentWidth, yPosition);
    yPosition += 4;

    // Items
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);

    items.forEach(item => {
      if (yPosition > pageHeight - 20) {
        doc.addPage();
        yPosition = 20;
      }

      const amountToBuy = item.minStock - item.currentStock;
      const isPurchased = purchasedIds.has(item.id);
      const isUnavailable = unavailableIds.has(item.id);

      // Checkbox and item text
      let status = '☐';
      if (isPurchased) {
        status = '☑';
        doc.setTextColor(150, 150, 150);
      } else if (isUnavailable) {
        status = '✗';
        doc.setTextColor(200, 0, 0);
      }

      const itemText = `${status}  ${item.name}`;
      doc.text(itemText, margin + 2, yPosition);

      // Quantity
      const qtyText = `${amountToBuy} ${item.unit}`;
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(9);
      doc.text(qtyText, margin + contentWidth - 25, yPosition, { align: 'right' });

      yPosition += 6;
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
    });

    yPosition += 2;
  };

  // Add sections
  addSection('SUPERMARKET', supermarketItems, [25, 118, 210]); // Blue
  addSection('AVINKA', avinkaItems, [255, 140, 0]); // Orange

  // Summary
  if (yPosition > pageHeight - 30) {
    doc.addPage();
    yPosition = 20;
  }

  const allItems = [...supermarketItems, ...avinkaItems];
  const completedCount = allItems.filter(i => purchasedIds.has(i.id) || unavailableIds.has(i.id)).length;

  doc.setFontSize(11);
  doc.setTextColor(0, 0, 0);
  doc.text(`Total Items: ${allItems.length}`, margin, yPosition);
  yPosition += 6;
  doc.text(`Completed: ${completedCount}/${allItems.length}`, margin, yPosition);

  // Save
  doc.save('shopping-list.pdf');
}
