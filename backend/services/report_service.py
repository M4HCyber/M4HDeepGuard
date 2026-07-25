"""
M4HDeepGuard - PDF report generation using ReportLab.
Produces a branded, professional report for a completed detection job.
"""
import os
import uuid
from datetime import datetime

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image, HRFlowable,
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER

BRAND_PURPLE = colors.HexColor("#43637E")
BRAND_DARK = colors.HexColor("#14141f")
BRAND_RED = colors.HexColor("#ef4444")
BRAND_GREEN = colors.HexColor("#22c55e")


def _styles():
    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="BrandTitle", fontSize=22, textColor=BRAND_DARK, spaceAfter=2, fontName="Helvetica-Bold",
    ))
    styles.add(ParagraphStyle(
        name="BrandTagline", fontSize=9, textColor=colors.grey, spaceAfter=18,
    ))
    styles.add(ParagraphStyle(
        name="SectionHeading", fontSize=13, textColor=BRAND_DARK, spaceBefore=16, spaceAfter=8,
        fontName="Helvetica-Bold",
    ))
    styles.add(ParagraphStyle(
        name="VerdictBig", fontSize=20, alignment=TA_CENTER, fontName="Helvetica-Bold",
    ))
    return styles


def generate_analysis_pdf(job, result, reports_folder):
    """Returns absolute file path to the generated PDF."""
    styles = _styles()
    filename = f"M4HDeepGuard_Report_{uuid.uuid4().hex[:10]}.pdf"
    output_path = os.path.join(reports_folder, filename)

    doc = SimpleDocTemplate(
        output_path, pagesize=A4,
        topMargin=20 * mm, bottomMargin=20 * mm, leftMargin=20 * mm, rightMargin=20 * mm,
    )
    story = []

    # ---- Header ----
    story.append(Paragraph("🛡️ M4HDeepGuard", styles["BrandTitle"]))
    story.append(Paragraph(
        "AI-Powered Deepfake Voice &amp; Video Detection for Social Engineering Defense",
        styles["BrandTagline"],
    ))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#e5e5ef")))
    story.append(Spacer(1, 12))

    # ---- Verdict ----
    verdict = result.verdict.value.upper()
    verdict_color = BRAND_RED if verdict == "DEEPFAKE" else BRAND_GREEN
    verdict_style = ParagraphStyle(
        "VerdictColored", parent=styles["VerdictBig"], textColor=verdict_color,
    )
    story.append(Paragraph(f"VERDICT: {verdict}", verdict_style))
    story.append(Spacer(1, 16))

    # ---- Summary Table ----
    summary_data = [
        ["File Name", job.original_filename],
        ["Media Type", job.media_type.value.capitalize()],
        ["Probability (Deepfake)", f"{result.probability * 100:.1f}%"],
        ["Confidence Score", f"{result.confidence_score * 100:.1f}%"],
        ["Risk Score", f"{result.risk_score:.1f} / 100"],
        ["Inference Time", f"{result.inference_time_ms:.0f} ms"],
        ["Report Generated", datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")],
    ]
    table = Table(summary_data, colWidths=[160, 300])
    table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("TEXTCOLOR", (0, 0), (0, -1), BRAND_DARK),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("LINEBELOW", (0, 0), (-1, -2), 0.5, colors.HexColor("#e5e5ef")),
    ]))
    story.append(table)

    # ---- Explanation ----
    story.append(Paragraph("AI Explanation", styles["SectionHeading"]))
    story.append(Paragraph(result.explanation, styles["BodyText"]))

    # ---- Visualization ----
    image_path = None
    if result.gradcam_image_path:
        candidate = os.path.join(reports_folder, result.gradcam_image_path)
        if os.path.exists(candidate):
            image_path = candidate
            image_title = "Grad-CAM Visualization"
    if result.mfcc_image_path:
        candidate = os.path.join(reports_folder, result.mfcc_image_path)
        if os.path.exists(candidate):
            image_path = candidate
            image_title = "MFCC / Mel Spectrogram Visualization"

    if image_path:
        story.append(Paragraph(image_title, styles["SectionHeading"]))
        story.append(Image(image_path, width=400, height=260))

    # ---- Recommendations ----
    story.append(Paragraph("Security Recommendations", styles["SectionHeading"]))
    for rec in (result.recommendations or []):
        story.append(Paragraph(f"• {rec}", styles["BodyText"]))

    if result.raw_model_output and result.raw_model_output.get("placeholder"):
        story.append(Spacer(1, 12))
        story.append(Paragraph(
            "<i>Note: this result was produced using a placeholder (untrained) model. "
            "See documentation for enabling production-grade detection weights.</i>",
            styles["BodyText"],
        ))

    doc.build(story)
    return output_path, filename
