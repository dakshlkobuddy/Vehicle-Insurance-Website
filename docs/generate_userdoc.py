from pathlib import Path
from datetime import date


OUT = Path(__file__).with_name("Vehicle_Insurance_Userdoc.pdf")
PAGE_W, PAGE_H = 595, 842
MARGIN = 52


class PdfDoc:
    def __init__(self):
        self.pages = []

    def add_page(self, elements):
        self.pages.append(elements)

    def _esc(self, text):
        return str(text).replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")

    def _text(self, x, y, text, size=10, font="F1", color=(0.12, 0.16, 0.22)):
        r, g, b = color
        return f"{r:.3f} {g:.3f} {b:.3f} rg BT /{font} {size} Tf 1 0 0 1 {x:.2f} {y:.2f} Tm ({self._esc(text)}) Tj ET\n"

    def _line(self, x1, y1, x2, y2, color=(0.0, 0.55, 0.75), width=1):
        r, g, b = color
        return f"{r:.3f} {g:.3f} {b:.3f} RG {width:.2f} w {x1:.2f} {y1:.2f} m {x2:.2f} {y2:.2f} l S\n"

    def _rect(self, x, y, w, h, fill=None, stroke=None, width=1):
        cmd = ""
        if fill:
            r, g, b = fill
            cmd += f"{r:.3f} {g:.3f} {b:.3f} rg "
        if stroke:
            r, g, b = stroke
            cmd += f"{r:.3f} {g:.3f} {b:.3f} RG {width:.2f} w "
        cmd += f"{x:.2f} {y:.2f} {w:.2f} {h:.2f} re "
        cmd += "B\n" if fill and stroke else ("f\n" if fill else "S\n")
        return cmd

    def wrap(self, text, max_chars=86):
        words = str(text).split()
        lines, line = [], ""
        for word in words:
            candidate = f"{line} {word}".strip()
            if len(candidate) <= max_chars:
                line = candidate
            else:
                if line:
                    lines.append(line)
                line = word
        if line:
            lines.append(line)
        return lines or [""]

    def write_pdf(self, path):
        objects = []

        def add_obj(content):
            objects.append(content)
            return len(objects)

        catalog_id = add_obj("<< /Type /Catalog /Pages 2 0 R >>")
        pages_id = add_obj("")
        font1_id = add_obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>")
        font2_id = add_obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>")
        font3_id = add_obj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>")

        page_ids = []
        for elements in self.pages:
            stream = "".join(elements).encode("latin-1", "replace")
            stream_id = add_obj(f"<< /Length {len(stream)} >>\nstream\n" + stream.decode("latin-1") + "endstream")
            page_id = add_obj(
                f"<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 {PAGE_W} {PAGE_H}] "
                f"/Resources << /Font << /F1 {font1_id} 0 R /F2 {font2_id} 0 R /F3 {font3_id} 0 R >> >> "
                f"/Contents {stream_id} 0 R >>"
            )
            page_ids.append(page_id)

        objects[pages_id - 1] = f"<< /Type /Pages /Kids [{' '.join(f'{pid} 0 R' for pid in page_ids)}] /Count {len(page_ids)} >>"

        pdf = bytearray(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
        offsets = [0]
        for i, obj in enumerate(objects, start=1):
            offsets.append(len(pdf))
            pdf.extend(f"{i} 0 obj\n{obj}\nendobj\n".encode("latin-1", "replace"))
        xref = len(pdf)
        pdf.extend(f"xref\n0 {len(objects)+1}\n0000000000 65535 f \n".encode("ascii"))
        for off in offsets[1:]:
            pdf.extend(f"{off:010d} 00000 n \n".encode("ascii"))
        pdf.extend(
            f"trailer\n<< /Size {len(objects)+1} /Root {catalog_id} 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode("ascii")
        )
        path.write_bytes(pdf)


class PageBuilder:
    def __init__(self, pdf, title, page_no, total=11):
        self.pdf = pdf
        self.e = []
        self.y = PAGE_H - 64
        self.page_no = page_no
        self.total = total
        if page_no != 1:
            self.header(title)

    def header(self, title):
        self.e.append(self.pdf._text(MARGIN, PAGE_H - 36, "Vehicle Insurance Management System", 9, "F2", (0.0, 0.45, 0.65)))
        self.e.append(self.pdf._text(PAGE_W - 168, PAGE_H - 36, "User Documentation", 9, "F1", (0.45, 0.50, 0.56)))
        self.e.append(self.pdf._line(MARGIN, PAGE_H - 48, PAGE_W - MARGIN, PAGE_H - 48, (0.0, 0.55, 0.75), 0.8))
        self.h1(title)

    def footer(self):
        self.e.append(self.pdf._line(MARGIN, 44, PAGE_W - MARGIN, 44, (0.75, 0.80, 0.86), 0.5))
        self.e.append(self.pdf._text(MARGIN, 28, "Transit - Insure Your Ride", 8, "F1", (0.45, 0.50, 0.56)))
        self.e.append(self.pdf._text(PAGE_W - 110, 28, f"Page {self.page_no} of {self.total}", 8, "F1", (0.45, 0.50, 0.56)))

    def h1(self, text):
        self.e.append(self.pdf._text(MARGIN, self.y, text, 19, "F2", (0.05, 0.17, 0.28)))
        self.y -= 26
        self.e.append(self.pdf._line(MARGIN, self.y, PAGE_W - MARGIN, self.y, (0.0, 0.55, 0.75), 1.2))
        self.y -= 22

    def h2(self, text):
        self.y -= 8
        self.e.append(self.pdf._text(MARGIN, self.y, text, 13, "F2", (0.05, 0.22, 0.35)))
        self.y -= 18

    def p(self, text, max_chars=88):
        for line in self.pdf.wrap(text, max_chars):
            self.e.append(self.pdf._text(MARGIN, self.y, line, 10, "F1", (0.13, 0.17, 0.22)))
            self.y -= 14
        self.y -= 5

    def bullets(self, items, max_chars=82):
        for item in items:
            lines = self.pdf.wrap(item, max_chars)
            self.e.append(self.pdf._text(MARGIN + 4, self.y, "-", 10, "F2", (0.0, 0.45, 0.65)))
            self.e.append(self.pdf._text(MARGIN + 18, self.y, lines[0], 10, "F1", (0.13, 0.17, 0.22)))
            self.y -= 14
            for line in lines[1:]:
                self.e.append(self.pdf._text(MARGIN + 18, self.y, line, 10, "F1", (0.13, 0.17, 0.22)))
                self.y -= 14
            self.y -= 2
        self.y -= 6

    def steps(self, items):
        for idx, item in enumerate(items, start=1):
            lines = self.pdf.wrap(item, 78)
            self.e.append(self.pdf._text(MARGIN + 4, self.y, f"{idx}.", 10, "F2", (0.0, 0.45, 0.65)))
            self.e.append(self.pdf._text(MARGIN + 24, self.y, lines[0], 10, "F1", (0.13, 0.17, 0.22)))
            self.y -= 14
            for line in lines[1:]:
                self.e.append(self.pdf._text(MARGIN + 24, self.y, line, 10, "F1", (0.13, 0.17, 0.22)))
                self.y -= 14
            self.y -= 2
        self.y -= 6

    def table(self, rows, widths):
        row_h = 24
        x0 = MARGIN
        for r, row in enumerate(rows):
            x = x0
            fill = (0.90, 0.96, 0.98) if r == 0 else ((0.98, 0.99, 1.0) if r % 2 else (1, 1, 1))
            self.e.append(self.pdf._rect(x0, self.y - 6, sum(widths), row_h, fill=fill, stroke=(0.78, 0.84, 0.90), width=0.5))
            for c, cell in enumerate(row):
                font = "F2" if r == 0 else "F1"
                self.e.append(self.pdf._text(x + 6, self.y + 2, str(cell)[:48], 9, font, (0.08, 0.16, 0.22)))
                x += widths[c]
            self.y -= row_h
        self.y -= 12

    def note(self, text):
        self.e.append(self.pdf._rect(MARGIN, self.y - 36, PAGE_W - 2 * MARGIN, 42, fill=(0.94, 0.98, 1.0), stroke=(0.55, 0.78, 0.88), width=0.8))
        self.e.append(self.pdf._text(MARGIN + 12, self.y - 8, "Note", 10, "F2", (0.0, 0.45, 0.65)))
        for i, line in enumerate(self.pdf.wrap(text, 76)):
            self.e.append(self.pdf._text(MARGIN + 52, self.y - 8 - (i * 13), line, 9, "F1", (0.13, 0.17, 0.22)))
        self.y -= 56

    def finish(self):
        self.footer()
        return self.e


def page1(pdf):
    e = []
    e.append(pdf._rect(0, 0, PAGE_W, PAGE_H, fill=(0.05, 0.12, 0.20)))
    e.append(pdf._rect(0, 0, PAGE_W, 210, fill=(0.00, 0.48, 0.66)))
    e.append(pdf._text(70, 650, "Vehicle Insurance", 34, "F2", (1, 1, 1)))
    e.append(pdf._text(70, 610, "Management System", 34, "F2", (1, 1, 1)))
    e.append(pdf._line(70, 585, 410, 585, (0.0, 0.82, 1.0), 2))
    e.append(pdf._text(70, 548, "User Documentation", 22, "F2", (0.85, 0.96, 1.0)))
    e.append(pdf._text(70, 520, "Admin Portal and Underwriter Portal", 13, "F1", (0.75, 0.86, 0.94)))
    e.append(pdf._rect(70, 380, 455, 104, fill=(0.09, 0.18, 0.29), stroke=(0.0, 0.55, 0.75), width=1))
    e.append(pdf._text(92, 444, "Project", 10, "F2", (0.0, 0.82, 1.0)))
    e.append(pdf._text(190, 444, "Transit - Insure Your Ride", 10, "F1", (1, 1, 1)))
    e.append(pdf._text(92, 418, "Version", 10, "F2", (0.0, 0.82, 1.0)))
    e.append(pdf._text(190, 418, "1.0", 10, "F1", (1, 1, 1)))
    e.append(pdf._text(92, 392, "Date", 10, "F2", (0.0, 0.82, 1.0)))
    e.append(pdf._text(190, 392, date.today().strftime("%d %B %Y"), 10, "F1", (1, 1, 1)))
    e.append(pdf._text(70, 120, "Prepared as a user guide for daily vehicle insurance operations.", 10, "F1", (0.78, 0.88, 0.94)))
    e.append(pdf._text(PAGE_W - 110, 28, "Page 1 of 11", 8, "F1", (0.75, 0.86, 0.94)))
    return e


def build():
    pdf = PdfDoc()
    pdf.add_page(page1(pdf))

    p = PageBuilder(pdf, "Table of Contents", 2)
    p.table([
        ["Page", "Section"],
        ["1", "Cover Page"],
        ["2", "Table of Contents"],
        ["3", "Application Overview"],
        ["4", "Login and Portal Selection"],
        ["5", "Admin Dashboard and Underwriter Creation"],
        ["6", "Admin Underwriter Management"],
        ["7", "Admin Vehicle Lookup"],
        ["8", "Underwriter Dashboard and New Policy"],
        ["9", "Policy Renewal and Policy Type Update"],
        ["10", "View Policies, Invoice Download, and Delete Policy"],
        ["11", "Validation Rules and Troubleshooting"],
    ], [70, 410])
    p.note("This document follows the reference user-document format and keeps the same 11-page length for the Vehicle Insurance project.")
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "Application Overview", 3)
    p.p("The Vehicle Insurance Management System is a web application for maintaining vehicle insurance policies, underwriter accounts, premium calculations, renewals, history, and invoice downloads.")
    p.h2("User Roles")
    p.table([
        ["Role", "Main Responsibility"],
        ["Admin", "Create, view, update password, delete underwriters, and inspect policies by underwriter."],
        ["Underwriter", "Create, renew, update, view, invoice, and delete assigned vehicle policies."],
    ], [110, 370])
    p.h2("Major Modules")
    p.bullets([
        "Authentication and portal selection for Admin and Underwriter users.",
        "Admin account management for underwriters.",
        "Policy management covering new insurance, renewal, type update, viewing, invoice download, and deletion.",
        "Dashboard cards and tables for quick operational summaries.",
        "Audit and policy history records for policy creation, renewal, type change, and deletion.",
    ])
    p.h2("Technology Summary")
    p.table([
        ["Layer", "Technology"],
        ["Frontend", "Angular standalone components with reactive and template-driven forms."],
        ["Backend", "Spring Boot REST API with JPA repositories."],
        ["Database", "H2 file database stored under backend data directory."],
    ], [110, 370])
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "Login and Portal Selection", 4)
    p.p("The application starts from the login page. Users first select the required portal, then enter the credentials for that role.")
    p.h2("Admin Login")
    p.steps([
        "Open the application URL in the browser.",
        "Select Admin Portal.",
        "Enter username admin and password admin123 for the seeded admin account.",
        "Click Sign In to open the Admin Dashboard.",
    ])
    p.h2("Underwriter Login")
    p.steps([
        "Select Underwriter Portal.",
        "Enter the Underwriter ID, for example UW001 or the generated underwriter code.",
        "Enter the password assigned by the admin.",
        "After successful login, the Underwriter Dashboard opens.",
    ])
    p.note("Use the Logout button in the top-right corner to end the current session before switching roles.")
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "Admin Dashboard and Underwriter Creation", 5)
    p.h2("Admin Dashboard")
    p.p("The Admin Dashboard shows operational summary cards such as registered underwriters, active records, total policies, and expired policies. It also provides recent underwriter details for quick review.")
    p.h2("Create Underwriter")
    p.steps([
        "From the Admin sidebar, choose Create Underwriter.",
        "Review the auto-generated Underwriter ID.",
        "Enter name, date of birth, joining date, email, and password information.",
        "Submit the form to create both the underwriter profile and login user.",
        "Use Create Another to register a new underwriter after successful creation.",
    ])
    p.h2("Important Validation")
    p.bullets([
        "Mandatory fields must be filled before submission.",
        "Email format is checked before creating the account.",
        "Generated underwriter codes are used for Underwriter Portal login.",
    ])
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "Admin Underwriter Management", 6)
    p.h2("View All Underwriters")
    p.p("This screen allows the admin to search an underwriter by code and view details such as name, status, joining date, and associated policy count.")
    p.steps([
        "Open View All Underwriters from the sidebar.",
        "Enter an Underwriter Code and click Search.",
        "Review underwriter details and the policy table shown below the result.",
        "Use the Update Password shortcut when a password reset is required.",
    ])
    p.h2("Update Password")
    p.steps([
        "Open Update Password.",
        "Search the underwriter account.",
        "Enter and confirm the new password.",
        "Submit to update the login password.",
    ])
    p.h2("Delete Underwriter")
    p.p("The delete feature removes an underwriter after confirmation. The admin should verify that the selected underwriter is correct before confirming deletion.")
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "Admin Vehicle Lookup", 7)
    p.p("Vehicle Lookup helps the admin inspect all vehicle policies created under a selected underwriter. This is useful for supervision and reporting.")
    p.steps([
        "Open Vehicle Lookup from the Admin sidebar.",
        "Enter the Underwriter Code, for example UW001.",
        "Click View Vehicles.",
        "Review policy number, vehicle number, owner, insurance type, expiry date, and status.",
        "Click Download in the Invoice column to download a policy invoice when required.",
    ])
    p.h2("Displayed Columns")
    p.table([
        ["Column", "Meaning"],
        ["Policy#", "Unique generated policy number."],
        ["Vehicle", "Registered vehicle number."],
        ["Owner", "Policy owner name."],
        ["Type", "Full or Third Party coverage."],
        ["Invoice", "Downloads the policy invoice as an HTML file."],
    ], [110, 370])
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "Underwriter Dashboard and New Policy", 8)
    p.h2("Underwriter Dashboard")
    p.p("The Underwriter Dashboard summarizes policies created by the underwriter and provides quick actions for new insurance, renewal, policy type update, viewing, and deletion.")
    p.h2("Create New Policy")
    p.steps([
        "Open New Insurance from the Underwriter sidebar.",
        "Confirm the auto-generated Policy ID.",
        "Enter vehicle number in AA-00-AA-0000 format.",
        "Enter owner name and a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
        "Select vehicle type and enter engine number, chassis number, purchase date, and start date.",
        "Review the auto-calculated expiry date and premium amount.",
        "Click Create Policy.",
    ])
    p.note("Required messages are shown only after clicking Create Policy and only for the fields that are still empty.")
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "Policy Renewal and Policy Type Update", 9)
    p.h2("Renew Insurance")
    p.steps([
        "Open Renew Insurance.",
        "Choose a policy from the displayed policy list.",
        "Select renewal duration from 1 to 5 years.",
        "Review the calculated premium and discount.",
        "Confirm renewal to extend the policy expiry date.",
    ])
    p.h2("Update Policy Type")
    p.steps([
        "Open Update Policy Type.",
        "Search by policy number.",
        "Review existing policy details.",
        "Change policy type from Full to Third Party if applicable.",
        "Submit the update.",
    ])
    p.note("A Third Party policy cannot be converted back to Full Insurance in the current workflow.")
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "View Policies, Invoice Download, and Delete Policy", 10)
    p.h2("View All Policies")
    p.steps([
        "Open View All Policies from the Underwriter sidebar.",
        "Browse all policies or search by Policy ID.",
        "Review policy number, vehicle number, owner, insurance type, expiry date, and status.",
        "Use the Download button to generate the policy invoice.",
    ])
    p.h2("Delete Policy")
    p.steps([
        "Open Delete Policy.",
        "Search or select the policy to delete.",
        "Enter a descriptive deletion reason.",
        "Click Delete Policy and confirm the action in the modal.",
    ])
    p.bullets([
        "Deletion reason is mandatory and stored in policy history.",
        "Reason error clears as soon as the user starts entering a valid reason.",
        "The action is irreversible after final confirmation.",
    ])
    pdf.add_page(p.finish())

    p = PageBuilder(pdf, "Validation Rules and Troubleshooting", 11)
    p.h2("Validation Rules")
    p.table([
        ["Field", "Rule"],
        ["Vehicle Number", "Format AA-00-AA-0000."],
        ["Owner Phone", "10 digits, starts with 6, 7, 8, or 9."],
        ["Engine Number", "Exactly 15 digits."],
        ["Chassis Number", "Exactly 17 alphanumeric characters."],
        ["Purchase Date", "Required and within allowed date range."],
        ["Start Date", "Required and used to calculate expiry."],
    ], [135, 345])
    p.h2("Troubleshooting")
    p.bullets([
        "If login fails, verify that the correct portal is selected before entering credentials.",
        "If the premium is not visible, select the vehicle type and policy duration again.",
        "If invoice download does not start, ensure the backend is running on port 8079 and frontend proxy is active.",
        "If database data is missing, restart the backend and verify the H2 file database path.",
    ])
    p.h2("Support Notes")
    p.p("The application is designed for internal operational use. Admin users should maintain underwriter accounts, while underwriters should maintain policy records accurately before creating, renewing, updating, or deleting policies.")
    pdf.add_page(p.finish())

    pdf.write_pdf(OUT)


if __name__ == "__main__":
    build()
    print(OUT)
