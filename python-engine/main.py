import argparse
import uvicorn
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.responses import StreamingResponse
import io
from database.models import init_db, SessionLocal, Employee, Salary
from core.synthetic_data import generate_synthetic_data
from core.forecasting import forecast_next_month
from core.pdf_generator import generate_payslip_pdf
from core.auth import verify_password, create_access_token, get_current_user, require_admin, ACCESS_TOKEN_EXPIRE_MINUTES
from datetime import timedelta

app = FastAPI(title="Payroll Engine API", description="Python Sidecar for Desktop Payroll System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    print("Initializing Database...")
    init_db()
    print("Ensuring synthetic data exists...")
    generate_synthetic_data()
    print("Startup complete.")

@app.get("/health")
def health_check():
    return {"status": "ok", "version": "1.0.0"}

@app.post("/api/auth/login")
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    db = SessionLocal()
    try:
        user = db.query(Employee).filter(Employee.email == form_data.username).first()
        if not user or not verify_password(form_data.password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect email or password",
                headers={"WWW-Authenticate": "Bearer"},
            )
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )
        return {"access_token": access_token, "token_type": "bearer", "user": {"name": f"{user.first_name} {user.last_name}", "role": user.role, "is_admin": user.is_admin}}
    finally:
        db.close()

@app.get("/api/stats")
def get_dashboard_stats(current_user: Employee = Depends(require_admin)):
    db = SessionLocal()
    try:
        total_employees = db.query(Employee).count()
        # Get the latest month total payout
        forecast = forecast_next_month()
        
        # Recent payslips
        recent_salaries = db.query(Salary).order_by(Salary.year.desc(), Salary.month.desc(), Salary.id.desc()).limit(5).all()
        recent_payslips = []
        for s in recent_salaries:
            emp = s.employee
            recent_payslips.append({
                "id": s.id,
                "name": f"{emp.first_name} {emp.last_name}",
                "role": emp.role,
                "amount": f"${s.net_amount:,.2f}",
                "status": "Paid"
            })
            
        return {
            "total_employees": total_employees,
            "forecast": forecast,
            "recent_payslips": recent_payslips
        }
    finally:
        db.close()

@app.get("/api/employees")
def get_all_employees():
    db = SessionLocal()
    try:
        employees = db.query(Employee).all()
        result = []
        for emp in employees:
            result.append({
                "id": emp.id,
                "name": f"{emp.first_name} {emp.last_name}",
                "email": emp.email,
                "role": emp.role,
                "department": emp.department,
                "joined_date": emp.joined_date.isoformat()
            })
        return result
    finally:
        db.close()

@app.post("/api/payroll/process")
def process_payroll_batch(current_user: Employee = Depends(require_admin)):
    # Simulated endpoint for Start New Batch
    import time
    time.sleep(1) # simulate processing delay
    return {"status": "success", "message": "Batch processed successfully!"}

@app.get("/api/payslips/{slip_id}/pdf")
def download_payslip_pdf(slip_id: int, current_user: Employee = Depends(get_current_user)):
    db = SessionLocal()
    try:
        salary = db.query(Salary).filter(Salary.id == slip_id).first()
        if not salary:
            raise HTTPException(status_code=404, detail="Payslip not found")
        
        # In a real app, verify the current_user is the employee or an admin
        if current_user.id != salary.employee_id and not current_user.is_admin:
            raise HTTPException(status_code=403, detail="Not authorized to view this payslip")

        pdf_buffer = generate_payslip_pdf(salary.employee, salary)
        return StreamingResponse(pdf_buffer, media_type="application/pdf", headers={"Content-Disposition": f"attachment; filename=payslip_{slip_id}.pdf"})
    finally:
        db.close()

@app.get("/api/notifications")
def get_notifications(current_user: Employee = Depends(get_current_user)):
    return [
        {"id": 1, "title": "Payroll Processed", "message": "The previous payroll batch was successfully processed.", "time": "2 hours ago", "type": "success"},
        {"id": 2, "title": "AI Trend Update", "message": "AI model predicts a 10% increase in bonus distribution next month.", "time": "5 hours ago", "type": "info"},
        {"id": 3, "title": "New Employee Onboarding", "message": "3 new employees have been added to the directory.", "time": "1 day ago", "type": "info"}
    ]

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8000, help="Port to run the API on")
    args = parser.parse_args()
    
    print(f"Starting Python Engine on port {args.port}...", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=args.port)
