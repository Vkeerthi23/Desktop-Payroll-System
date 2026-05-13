import io
import os
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import inch

def generate_payslip_pdf(employee, salary) -> io.BytesIO:
    buffer = io.BytesIO()
    
    # Create the PDF object, using the buffer as its "file."
    p = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    # Draw Company Header
    p.setFont("Helvetica-Bold", 24)
    p.setFillColor(colors.darkblue)
    p.drawString(1 * inch, height - 1 * inch, "ACME Corporation")
    
    p.setFont("Helvetica", 12)
    p.setFillColor(colors.gray)
    p.drawString(1 * inch, height - 1.3 * inch, "Payroll Intelligence System")
    
    # Draw Title
    p.setFont("Helvetica-Bold", 18)
    p.setFillColor(colors.black)
    p.drawString(1 * inch, height - 2 * inch, f"Payslip - {salary.month}/{salary.year}")
    
    # Employee Details Box
    p.rect(1 * inch, height - 3.2 * inch, 6.5 * inch, 1 * inch)
    p.setFont("Helvetica-Bold", 12)
    p.drawString(1.2 * inch, height - 2.5 * inch, f"Employee Name: {employee.first_name} {employee.last_name}")
    p.setFont("Helvetica", 12)
    p.drawString(1.2 * inch, height - 2.75 * inch, f"Role: {employee.role}")
    p.drawString(4.5 * inch, height - 2.75 * inch, f"Department: {employee.department}")
    p.drawString(1.2 * inch, height - 3 * inch, f"Email: {employee.email}")
    
    # Earnings & Deductions
    p.setFont("Helvetica-Bold", 14)
    p.drawString(1 * inch, height - 4 * inch, "Earnings & Deductions")
    
    # Table Headers
    y = height - 4.5 * inch
    p.setFont("Helvetica-Bold", 12)
    p.drawString(1.2 * inch, y, "Description")
    p.drawString(5.5 * inch, y, "Amount (USD)")
    p.line(1 * inch, y - 5, 7.5 * inch, y - 5)
    
    # Rows
    y -= 30
    p.setFont("Helvetica", 12)
    p.drawString(1.2 * inch, y, "Base Salary (Gross)")
    p.drawString(5.5 * inch, y, f"${salary.base_amount:,.2f}")
    
    y -= 25
    p.drawString(1.2 * inch, y, "Taxes & Deductions (25%)")
    p.setFillColor(colors.red)
    p.drawString(5.5 * inch, y, f"-${salary.total_deductions:,.2f}")
    
    p.setFillColor(colors.black)
    p.line(1 * inch, y - 10, 7.5 * inch, y - 10)
    
    y -= 30
    p.setFont("Helvetica-Bold", 14)
    p.drawString(1.2 * inch, y, "Net Payment")
    p.setFillColor(colors.green)
    p.drawString(5.5 * inch, y, f"${salary.net_amount:,.2f}")
    
    # Footer
    p.setFillColor(colors.black)
    p.setFont("Helvetica-Oblique", 10)
    p.drawString(1 * inch, 1 * inch, "This is a computer-generated document. No signature is required.")
    p.drawString(1 * inch, 0.8 * inch, f"Payment Date: {salary.payment_date}")
    
    p.showPage()
    p.save()
    
    buffer.seek(0)
    return buffer
