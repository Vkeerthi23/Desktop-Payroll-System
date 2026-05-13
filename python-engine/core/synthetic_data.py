import datetime
import random
import os
import sys

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database.models import SessionLocal, Employee, Salary
from core.auth import get_password_hash

def generate_synthetic_data():
    db = SessionLocal()
    
    try:
        # Check if already populated
        if db.query(Employee).count() > 0:
            print("Database already populated. Skipping synthetic data generation.")
            return

        print("Generating synthetic historical data (24 months)...")
        roles = ["Software Engineer", "Product Manager", "UX Designer", "Data Scientist", "HR Specialist", "Marketing Director", "DevOps Engineer", "Financial Analyst", "Sales Executive", "Legal Counsel"]
        departments = ["Engineering", "Product", "Design", "Data", "Human Resources", "Marketing", "Engineering", "Finance", "Sales", "Legal"]
        
        real_names = [
            ("Admin", "User"), ("James", "Holden"), ("Naomi", "Nagata"), ("Amos", "Burton"), 
            ("Chrisjen", "Avasarala"), ("Alex", "Kamal"), ("Bobbie", "Draper"), ("Josephus", "Miller"), 
            ("Clarissa", "Mao"), ("Fred", "Johnson"), ("Camina", "Drummer"), ("Anderson", "Dawes"), 
            ("Julie", "Mao"), ("Sadavir", "Errinwright"), ("Jules-Pierre", "Mao"), ("Praxidike", "Meng"),
            ("Elvi", "Okoye"), ("Monica", "Stuart"), ("Anna", "Volovodov"), ("Marco", "Inaros")
        ]
        
        employees = []
        for i in range(20):
            if i == 0:
                role = "Administrator"
                dept = "IT"
                first_name, last_name = real_names[0]
                email = "admin@company.local"
                password = "admin"
                is_admin = 1
                base = 150000
            else:
                role_idx = random.randint(0, len(roles) - 1)
                role = roles[role_idx]
                dept = departments[role_idx]
                first_name, last_name = real_names[i]
                email = f"{first_name.lower()}.{last_name.lower()}@company.local"
                password = "password"
                is_admin = 0
                base = random.randint(70000, 160000)
            
            emp = Employee(
                first_name=first_name,
                last_name=last_name,
                email=email,
                password_hash=get_password_hash(password),
                is_admin=is_admin,
                role=role,
                department=dept,
                joined_date=datetime.date(2023, 1, 1)
            )
            emp.base_salary = float(base)  # Setter encrypts it
            db.add(emp)
            employees.append(emp)
        
        db.commit()
        
        # Generate 24 months of salary data
        start_date = datetime.date(2023, 1, 1)
        for emp in employees:
            current_salary = emp.base_salary
            for month_offset in range(24):
                year = start_date.year + (start_date.month + month_offset - 1) // 12
                month = (start_date.month + month_offset - 1) % 12 + 1
                
                # Annual raise
                if month_offset > 0 and month_offset % 12 == 0:
                    current_salary *= random.uniform(1.03, 1.07) # 3% to 7% raise
                
                monthly_gross = current_salary / 12
                
                # Add +/- 1% to 4% random noise to simulate overtime, bonuses, or unpaid leave
                # This makes the AI trend chart look dynamic
                noise = random.uniform(-0.01, 0.04) 
                monthly_gross = monthly_gross * (1.0 + noise)
                
                deductions = monthly_gross * 0.25 # 25% tax and benefits
                net = monthly_gross - deductions
                
                sal = Salary(
                    employee_id=emp.id,
                    month=month,
                    year=year,
                    payment_date=datetime.date(year, month, 25)
                )
                sal.base_amount = monthly_gross
                sal.total_deductions = deductions
                sal.net_amount = net
                
                db.add(sal)
                
        db.commit()
        print("Synthetic data generated successfully.")
    except Exception as e:
        print(f"Error generating data: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    generate_synthetic_data()
