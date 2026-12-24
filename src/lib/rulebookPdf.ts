import { jsPDF } from 'jspdf';
import type { CampusEvent } from '../types';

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

/**
 * Generates and downloads a rulebook PDF tailored to a specific registered event.
 */
export function downloadEventRuleBookPdf(event: CampusEvent): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 56;

  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, 595, 108, 'F');

  doc.setTextColor(163, 230, 53);
  doc.setFontSize(10);
  doc.text(`INNOVATIVE TITANS · SRPCE · ${event.category.toUpperCase()} RULE BOOK`, 44, 34);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  const titleLines = doc.splitTextToSize(event.title, 505);
  doc.text(titleLines, 44, 62);

  y = 138;
  doc.setFontSize(10.5);
  doc.setTextColor(51, 65, 85);
  doc.text(
    `Venue: ${event.venue} | Mode: ${event.mode} | Prize Pool: ${event.prizePool}`,
    44,
    y
  );
  y += 18;
  doc.text(
    `Schedule: ${new Date(event.date).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })}`,
    44,
    y
  );
  y += 28;

  doc.setFontSize(13);
  doc.setTextColor(124, 58, 237);
  doc.text('Event-Specific Rules & Guidelines', 44, y);
  y += 20;

  doc.setFontSize(10.5);
  doc.setTextColor(51, 65, 85);
  const rules =
    event.rules && event.rules.length > 0
      ? event.rules
      : ['Carry your valid SRPCE ID and QR confirmation pass at check-in.'];

  rules.forEach((rule, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}. ${rule}`, 505);
    doc.text(lines, 48, y);
    y += lines.length * 15 + 6;
  });

  y += 16;
  doc.setFontSize(12);
  doc.setTextColor(124, 58, 237);
  doc.text('General Code of Conduct', 44, y);
  y += 18;
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);
  for (const pt of RULEBOOK_SECTIONS[3].points) {
    const lines = doc.splitTextToSize(`• ${pt}`, 505);
    doc.text(lines, 48, y);
    y += lines.length * 14 + 4;
  }

  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Organizer Contact: ${event.organizerContact} · Innovative Titans SRPCE`,
    44,
    790
  );

  const safeSlug = event.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  doc.save(`${safeSlug}-RuleBook.pdf`);
}
