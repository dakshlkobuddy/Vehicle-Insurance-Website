from pathlib import Path
from datetime import date

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt


OUT = Path(__file__).with_name("Vehicle_Insurance_Release_Notes.docx")


def add_para(doc, text="", bold=False, size=11, align=None, space_after=6):
    para = doc.add_paragraph()
    if align is not None:
        para.alignment = align
    run = para.add_run(text)
    run.bold = bold
    run.font.name = "Calibri"
    run.font.size = Pt(size)
    para.paragraph_format.space_after = Pt(space_after)
    return para


def build():
    doc = Document()
    for section in doc.sections:
        section.top_margin = Pt(72)
        section.bottom_margin = Pt(72)
        section.left_margin = Pt(72)
        section.right_margin = Pt(72)

    today = date.today().strftime("%d-%m-%Y")

    add_para(doc)
    add_para(
        doc,
        "Release Notes - Vehicle Insurance Management System",
        bold=True,
        size=16,
        align=WD_ALIGN_PARAGRAPH.CENTER,
        space_after=18,
    )
    add_para(doc)
    add_para(doc, f"Release Date: {today}")
    add_para(doc, "Release Notes Version: 1.0")
    add_para(doc, f"Release Notes Date: {today}", space_after=18)

    add_para(doc, "Overview", bold=True, size=13, space_after=12)
    add_para(
        doc,
        "It is an intrinsic platform for vehicle insurance operations for administrators and "
        "underwriters. It accommodates efficient underwriter account management, vehicle policy "
        "creation, premium calculation, policy renewal, policy type updates, policy lookup, invoice "
        "download, and policy deletion with history tracking. This release introduces new "
        "functionality and optimizations which address major requirements for user experience "
        "enhancement.",
        space_after=18,
    )

    add_para(doc, "Features", bold=True, size=13)
    features = [
        "Admin Module",
        "Underwriter Module",
        "Authentication and Portal Selection Module",
        "Policy Creation Module",
        "Premium Calculation Module",
        "Policy Renewal Module",
        "Policy Type Update Module",
        "Policy Invoice Module",
        "Policy History and Audit Module",
        "Delete Policy Module",
        "Vehicle Lookup Module",
    ]
    for item in features:
        add_para(doc, item)
    add_para(doc, space_after=8)

    add_para(doc, "Object", bold=True, size=13)
    objectives = [
        "Implementation of new functional requirements.",
        "Fixing all bugs reported.",
        "Enhancement of existing functionalities for better performance.",
        "Improvement of form validations for cleaner user interaction.",
        "Addition of invoice download support for policy records.",
    ]
    for item in objectives:
        add_para(doc, item)
    add_para(doc, space_after=8)

    add_para(doc, "User Impacts", bold=True, size=13, space_after=12)
    impacts = [
        "Administrators will be empowered to manage underwriter accounts, update passwords, "
        "delete underwriters, and inspect vehicle policies created under each underwriter.",
        "Underwriters will be empowered to create new insurance policies, renew existing "
        "policies, update coverage type, download invoices, and delete policies with mandatory "
        "reason tracking.",
        "Users will experience improved validation messages, cleaner required-field behavior, "
        "and better guidance while entering vehicle, owner, phone, engine, chassis, and date details.",
    ]
    for item in impacts:
        add_para(doc, item)

    add_para(doc, "Angular 19")
    add_para(doc, "Spring Boot 3.5.0")
    add_para(doc, "Java 17")
    add_para(doc, "H2 File Database")
    add_para(doc, "REST API with JPA Repositories", space_after=18)

    add_para(
        doc,
        "This release is intended to make the experience much easier and user-friendly for "
        "admins and underwriters using the vehicle insurance management system.",
    )

    doc.save(OUT)


if __name__ == "__main__":
    build()
    print(OUT)
