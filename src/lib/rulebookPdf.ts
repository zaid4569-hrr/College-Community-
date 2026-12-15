import { jsPDF } from 'jspdf';

export const RULEBOOK_SECTIONS = [
  {
    title: '1. Eligibility & Campus Verification',
    points: [
      'Open to all enrolled SRPCE students (srpce.ac.in) and invited inter-college participants.',
      'Carry your valid College ID card and your Innovative Titans Digital QR Pass at check-in.',
      'Duplicate registrations or impersonation will result in immediate disqualification.',
    ],
  },
  {
    title: '2. Hackathon & Contest Guidelines',
    points: [
      'Team sizes must strictly follow each event’s published minimum and maximum limits.',
      'All core code, designs, and prototypes must be built during the official sprint window.',
      'Open-source libraries and APIs are allowed with proper attribution; plagiarism is prohibited.',
    ],
  },
  {
    title: '3. Titan Pro+ Membership & Swags',
    points: [
      'Titan Pro+ provides priority hackathon seating, free entry to paid workshops, and official swags & stickers.',
      'Swag kits are distributed at the SRPCE Auditorium Helpdesk upon QR verification.',
    ],
  },
  {
    title: '4. Code of Conduct & Security Policy',
    points: [
      'Maintain respectful, inclusive collaboration across all labs, Discord/WhatsApp channels, and venues.',
      'Do not attempt unauthorized scanning, tampering, or automated scraping of community portals.',
    ],
  },
];

export function downloadRuleBookPdf(): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 56;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 595, 92, 'F');

  doc.setTextColor(163, 230, 53);
  doc.setFontSize(10);
  doc.text('INNOVATIVE TITANS · SRPCE NAGPUR (srpce.ac.in)', 44, 36);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.text('Official Event Rule Book & Code of Conduct', 44, 64);

  y = 128;
  doc.setTextColor(15, 23, 42);

  for (const section of RULEBOOK_SECTIONS) {
    doc.setFontSize(13);
    doc.setTextColor(124, 58, 237);
    doc.text(section.title, 44, y);
    y += 20;

    doc.setFontSize(10.5);
    doc.setTextColor(51, 65, 85);
    for (const pt of section.points) {
      const lines = doc.splitTextToSize(`• ${pt}`, 505);
      doc.text(lines, 52, y);
      y += lines.length * 15 + 4;
    }
    y += 12;
  }

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Generated on ${new Date().toLocaleDateString('en-IN')} · Innovative Titans SRPCE`,
    44,
    790
  );

  doc.save('Innovative-Titans-SRPCE-RuleBook.pdf');
}
