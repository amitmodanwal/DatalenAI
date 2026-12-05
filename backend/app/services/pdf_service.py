import os
import io
import datetime
from typing import Dict, Any, List
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

class PDFReportService:
    @classmethod
    def generate_pdf(cls, session_title: str, file_name: str, audit: Dict[str, Any],
                     stats: Dict[str, Any], insights: Dict[str, Any]) -> io.BytesIO:
        """Generates a professional DataLens AI Analytical Report PDF."""
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=36,
            leftMargin=36,
            topMargin=36,
            bottomMargin=36
        )

        styles = getSampleStyleSheet()

        # Custom Palette: Deep Navy, Electric Blue, Teal, Slate
        c_primary = colors.HexColor("#0B132B")
        c_secondary = colors.HexColor("#2563EB")
        c_teal = colors.HexColor("#0D9488")
        c_dark = colors.HexColor("#1E293B")
        c_muted = colors.HexColor("#64748B")
        c_light = colors.HexColor("#F8FAFC")
        c_border = colors.HexColor("#E2E8F0")

        # Custom Paragraph Styles
        title_style = ParagraphStyle(
            'DocTitle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=22,
            leading=26,
            textColor=c_primary,
            spaceAfter=4
        )

        subtitle_style = ParagraphStyle(
            'DocSubtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=11,
            leading=14,
            textColor=c_muted,
            spaceAfter=12
        )

        h1_style = ParagraphStyle(
            'SectionH1',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=14,
            leading=18,
            textColor=c_secondary,
            spaceBefore=14,
            spaceAfter=6
        )

        body_style = ParagraphStyle(
            'Body',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9.5,
            leading=13.5,
            textColor=c_dark,
            spaceAfter=6
        )

        bullet_style = ParagraphStyle(
            'Bullet',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9,
            leading=13,
            textColor=c_dark,
            leftIndent=15,
            firstLineIndent=-10,
            spaceAfter=4
        )

        badge_style = ParagraphStyle(
            'Badge',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=8,
            leading=10,
            textColor=colors.white
        )

        table_header_style = ParagraphStyle(
            'TableHeader',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=8.5,
            leading=11,
            textColor=c_primary
        )

        table_cell_style = ParagraphStyle(
            'TableCell',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=8.5,
            leading=11,
            textColor=c_dark
        )

        story = []

        # 1. Header Banner
        header_table = Table([
            [
                Paragraph("<b>DataLens AI</b>", ParagraphStyle('Logo', fontName='Helvetica-Bold', fontSize=18, textColor=c_primary)),
                Paragraph(f"<b>Report Date:</b> {datetime.datetime.utcnow().strftime('%B %d, %Y')}<br/><font color='#64748B'>CONFIDENTIAL & VERIFIED</font>", ParagraphStyle('Meta', fontName='Helvetica', fontSize=8.5, textColor=c_dark, alignment=2))
            ]
        ], colWidths=[3.5 * inch, 4 * inch])
        header_table.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6)
        ]))
        story.append(header_table)
        story.append(HRFlowable(width="100%", thickness=2, color=c_secondary, spaceAfter=14))

        # 2. Title & Metadata
        story.append(Paragraph(f"Analytical Report: {session_title}", title_style))
        story.append(Paragraph(f"Source Dataset: <b>{file_name}</b> • Architecture: Layered Ephemeral Intelligence • Privacy-First", subtitle_style))
        story.append(Spacer(1, 6))

        # 3. Executive KPI Cards
        quality_score = audit.get("quality_score", 100.0)
        kpi_data = [
            [
                Paragraph(f"<b>Total Records</b><br/><font size=13 color='#0B132B'><b>{audit.get('total_records', 0):,}</b></font>", body_style),
                Paragraph(f"<b>Total Columns</b><br/><font size=13 color='#0B132B'><b>{audit.get('total_columns', 0)}</b></font>", body_style),
                Paragraph(f"<b>Missing Cells</b><br/><font size=13 color='#0B132B'><b>{audit.get('missing_cells', 0)} ({audit.get('missing_percentage', 0)}%)</b></font>", body_style),
                Paragraph(f"<b>Quality Score</b><br/><font size=13 color='#0D9488'><b>{quality_score} / 100</b></font>", body_style),
            ]
        ]
        kpi_table = Table(kpi_data, colWidths=[1.87 * inch, 1.87 * inch, 1.87 * inch, 1.87 * inch])
        kpi_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), c_light),
            ('BOX', (0, 0), (-1, -1), 1, c_border),
            ('INNERGRID', (0, 0), (-1, -1), 0.5, c_border),
            ('TOPPADDING', (0, 0), (-1, -1), 8),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
            ('LEFTPADDING', (0, 0), (-1, -1), 8),
            ('RIGHTPADDING', (0, 0), (-1, -1), 8),
        ]))
        story.append(kpi_table)
        story.append(Spacer(1, 14))

        # 4. Executive Summary
        story.append(Paragraph("1. Executive Summary & Health Assessment", h1_style))
        summary_text = insights.get("summary", "Automated statistical analysis completed successfully across all observed records.")
        story.append(Paragraph(summary_text, body_style))
        story.append(Spacer(1, 10))

        # 5. Data Quality Audit Table
        story.append(Paragraph("2. Data Quality Audit & Schema Inspection", h1_style))
        audit_headers = [
            Paragraph("Column Name", table_header_style),
            Paragraph("Type", table_header_style),
            Paragraph("Nulls (%)", table_header_style),
            Paragraph("Unique", table_header_style),
            Paragraph("Outliers", table_header_style),
            Paragraph("Health Status", table_header_style),
        ]
        audit_rows = [audit_headers]
        for col in audit.get("columns", [])[:15]:
            status_color = "#0D9488" if col.get("status") == "Good" else "#F59E0B" if col.get("status") == "Warning" else "#EF4444"
            status_p = Paragraph(f"<font color='{status_color}'><b>{col.get('status')}</b></font>", table_cell_style)
            audit_rows.append([
                Paragraph(f"<b>{col.get('name')}</b>", table_cell_style),
                Paragraph(col.get("dtype", "unknown")[:10], table_cell_style),
                Paragraph(f"{col.get('null_count')} ({col.get('null_percentage')}%)", table_cell_style),
                Paragraph(str(col.get("unique_count", 0)), table_cell_style),
                Paragraph(str(col.get("outliers_count", 0)), table_cell_style),
                status_p
            ])
        
        audit_table = Table(audit_rows, colWidths=[2.2 * inch, 1.1 * inch, 1.2 * inch, 0.9 * inch, 0.9 * inch, 1.2 * inch])
        audit_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#F1F5F9")),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('GRID', (0, 0), (-1, -1), 0.5, c_border),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        story.append(audit_table)
        story.append(Spacer(1, 14))

        # 6. Statistical Summary
        num_stats = stats.get("numerical", [])
        if num_stats:
            story.append(Paragraph("3. Numerical Descriptive Statistics", h1_style))
            num_headers = [
                Paragraph("Column", table_header_style),
                Paragraph("Mean", table_header_style),
                Paragraph("Median", table_header_style),
                Paragraph("Min", table_header_style),
                Paragraph("Max", table_header_style),
                Paragraph("Std Dev", table_header_style),
            ]
            num_rows = [num_headers]
            for ns in num_stats[:10]:
                num_rows.append([
                    Paragraph(f"<b>{ns.get('column')}</b>", table_cell_style),
                    Paragraph(f"{ns.get('mean')}", table_cell_style),
                    Paragraph(f"{ns.get('median')}", table_cell_style),
                    Paragraph(f"{ns.get('min')}", table_cell_style),
                    Paragraph(f"{ns.get('max')}", table_cell_style),
                    Paragraph(f"{ns.get('std')}", table_cell_style),
                ])
            num_table = Table(num_rows, colWidths=[2.1 * inch, 1.1 * inch, 1.1 * inch, 1.1 * inch, 1.1 * inch, 1.0 * inch])
            num_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#F1F5F9")),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
                ('TOPPADDING', (0, 0), (-1, -1), 4),
                ('GRID', (0, 0), (-1, -1), 0.5, c_border),
            ]))
            story.append(num_table)
            story.append(Spacer(1, 14))

        # 7. Key Findings & Trends
        story.append(Paragraph("4. Key Findings & Observed Trends", h1_style))
        for finding in insights.get("key_findings", []):
            story.append(Paragraph(f"• <b>Finding:</b> {finding}", bullet_style))
        for trend in insights.get("trends", []):
            story.append(Paragraph(f"• <b>Trend:</b> {trend}", bullet_style))
        story.append(Spacer(1, 10))

        # 8. Correlations & Anomalies
        corrs = insights.get("correlations", [])
        if corrs:
            story.append(Paragraph("5. Notable Correlations & Associations", h1_style))
            for c in corrs:
                story.append(Paragraph(f"• <b>{c.get('pair')}:</b> Pearson r = {c.get('r')} ({c.get('interpretation')})", bullet_style))
            story.append(Spacer(1, 10))

        # 9. Recommendations & Limitations
        story.append(Paragraph("6. Actionable Recommendations", h1_style))
        for rec in insights.get("recommendations", []):
            story.append(Paragraph(f"• <b>Recommendation:</b> {rec}", bullet_style))
        story.append(Spacer(1, 10))

        story.append(Paragraph("7. Methodological Limitations & Privacy Notice", h1_style))
        for lim in insights.get("limitations", []):
            story.append(Paragraph(f"• <font color='#64748B'>{lim}</font>", bullet_style))
        story.append(Spacer(1, 14))

        # 10. Footer Note
        story.append(HRFlowable(width="100%", thickness=1, color=c_border, spaceBefore=10, spaceAfter=8))
        story.append(Paragraph(
            "<b>DataLens AI</b> • <i>'Intelligence when you need it. Not a byte left behind.'</i> • Privacy-First Analytics Platform",
            ParagraphStyle('Footer', fontName='Helvetica', fontSize=8, textColor=c_muted, alignment=1)
        ))

        doc.build(story)
        buffer.seek(0)
        return buffer
