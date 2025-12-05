const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class PDFGenerator {
  constructor() {
    this.doc = null;
  }

  createDocument() {
    this.doc = new PDFDocument({ 
      margin: 50,
      size: 'A4'
    });
    return this.doc;
  }

  addHeader(title, subtitle = '') {
    this.doc
      .fontSize(20)
      .fillColor('#667eea')
      .text(title, { align: 'center' })
      .moveDown(0.5);
    
    if (subtitle) {
      this.doc
        .fontSize(12)
        .fillColor('#666')
        .text(subtitle, { align: 'center' })
        .moveDown(1);
    } else {
      this.doc.moveDown(1);
    }
    
    // Add horizontal line
    this.doc
      .strokeColor('#667eea')
      .lineWidth(2)
      .moveTo(50, this.doc.y)
      .lineTo(545, this.doc.y)
      .stroke()
      .moveDown(1);
  }

  addSection(title) {
    this.doc
      .fontSize(14)
      .fillColor('#667eea')
      .text(title)
      .moveDown(0.5);
  }

  addTable(headers, rows, columnWidths = null) {
    const startX = 50;
    const startY = this.doc.y;
    const tableWidth = 495;
    const rowHeight = 25;
    
    // Calculate column widths if not provided
    if (!columnWidths) {
      const numColumns = headers.length;
      columnWidths = new Array(numColumns).fill(tableWidth / numColumns);
    }

    // Draw header
    this.doc.fillColor('#667eea');
    let currentX = startX;
    headers.forEach((header, i) => {
      this.doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .text(header, currentX + 5, startY + 5, {
          width: columnWidths[i] - 10,
          align: 'left'
        });
      currentX += columnWidths[i];
    });

    // Draw header background
    this.doc
      .rect(startX, startY, tableWidth, rowHeight)
      .stroke();

    let currentY = startY + rowHeight;

    // Draw rows
    rows.forEach((row, rowIndex) => {
      // Check if we need a new page
      if (currentY > 700) {
        this.doc.addPage();
        currentY = 50;
        
        // Redraw headers on new page
        currentX = startX;
        this.doc.fillColor('#667eea');
        headers.forEach((header, i) => {
          this.doc
            .fontSize(10)
            .font('Helvetica-Bold')
            .text(header, currentX + 5, currentY + 5, {
              width: columnWidths[i] - 10,
              align: 'left'
            });
          currentX += columnWidths[i];
        });
        this.doc.rect(startX, currentY, tableWidth, rowHeight).stroke();
        currentY += rowHeight;
      }

      currentX = startX;
      this.doc.fillColor('#333').font('Helvetica');
      
      row.forEach((cell, i) => {
        this.doc
          .fontSize(9)
          .text(String(cell || '-'), currentX + 5, currentY + 5, {
            width: columnWidths[i] - 10,
            align: 'left',
            ellipsis: true
          });
        currentX += columnWidths[i];
      });

      // Draw row border
      this.doc
        .rect(startX, currentY, tableWidth, rowHeight)
        .stroke();
      
      currentY += rowHeight;
    });

    this.doc.y = currentY + 10;
  }

  addKeyValue(key, value) {
    this.doc
      .fontSize(10)
      .fillColor('#666')
      .text(key + ': ', { continued: true })
      .fillColor('#333')
      .text(String(value))
      .moveDown(0.3);
  }

  addSummaryBox(items) {
    const startY = this.doc.y;
    const boxHeight = items.length * 25 + 20;
    
    // Check if box fits on current page
    if (startY + boxHeight > 750) {
      this.doc.addPage();
    }

    // Draw box
    this.doc
      .rect(50, this.doc.y, 495, boxHeight)
      .fillAndStroke('#f0f4ff', '#667eea');

    this.doc.y += 10;

    items.forEach(item => {
      this.doc
        .fontSize(11)
        .fillColor('#667eea')
        .font('Helvetica-Bold')
        .text(item.label + ': ', 60, this.doc.y, { continued: true })
        .fillColor('#333')
        .font('Helvetica')
        .text(String(item.value))
        .moveDown(0.5);
    });

    this.doc.moveDown(1);
  }

  addFooter(text) {
    const bottomY = 750;
    this.doc
      .fontSize(8)
      .fillColor('#999')
      .text(text, 50, bottomY, {
        align: 'center',
        width: 495
      });
  }

  async saveToFile(filePath) {
    return new Promise((resolve, reject) => {
      try {
        const stream = fs.createWriteStream(filePath);
        
        stream.on('error', (error) => {
          console.error('Stream error:', error);
          reject(error);
        });
        
        stream.on('finish', () => {
          console.log('PDF saved successfully:', filePath);
          resolve(filePath);
        });
        
        this.doc.pipe(stream);
        this.doc.end();
      } catch (error) {
        console.error('Error in saveToFile:', error);
        reject(error);
      }
    });
  }

  getBuffer() {
    return new Promise((resolve, reject) => {
      try {
        const buffers = [];
        this.doc.on('data', buffers.push.bind(buffers));
        this.doc.on('end', () => resolve(Buffer.concat(buffers)));
        this.doc.on('error', reject);
        this.doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }
}

module.exports = PDFGenerator;
