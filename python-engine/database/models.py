from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, create_engine
from sqlalchemy.orm import declarative_base, relationship, sessionmaker
import datetime
import os
import sys

# Add parent directory to path so we can import core
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from core.encryption import encrypt_float, decrypt_float

Base = declarative_base()

class CompanyConfig(Base):
    __tablename__ = 'company_config'
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String, unique=True, index=True, nullable=False)
    value = Column(String, nullable=False)

class Employee(Base):
    __tablename__ = 'employees'
    id = Column(Integer, primary_key=True, index=True)
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False, default="")
    is_admin = Column(Integer, default=0)
    role = Column(String, nullable=False)
    department = Column(String, nullable=False)
    _base_salary_encrypted = Column("base_salary", String, nullable=False)
    joined_date = Column(Date, nullable=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    attendances = relationship("Attendance", back_populates="employee")
    deductions = relationship("Deduction", back_populates="employee")
    salaries = relationship("Salary", back_populates="employee")

    @property
    def base_salary(self) -> float:
        return decrypt_float(self._base_salary_encrypted)

    @base_salary.setter
    def base_salary(self, value: float):
        self._base_salary_encrypted = encrypt_float(value)

class Attendance(Base):
    __tablename__ = 'attendance'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey('employees.id'))
    date = Column(Date, nullable=False)
    status = Column(String, nullable=False) # Present, Absent, Leave
    hours_worked = Column(Float, default=0.0)

    employee = relationship("Employee", back_populates="attendances")

class Deduction(Base):
    __tablename__ = 'deductions'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey('employees.id'))
    type = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    date = Column(Date, nullable=False)

    employee = relationship("Employee", back_populates="deductions")

class Salary(Base):
    __tablename__ = 'salaries'
    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(Integer, ForeignKey('employees.id'))
    month = Column(Integer, nullable=False)
    year = Column(Integer, nullable=False)
    _base_amount_encrypted = Column("base_amount", String, nullable=False)
    _total_deductions_encrypted = Column("total_deductions", String, nullable=False)
    _net_amount_encrypted = Column("net_amount", String, nullable=False)
    payment_date = Column(Date, nullable=False)

    employee = relationship("Employee", back_populates="salaries")

    @property
    def base_amount(self) -> float: return decrypt_float(self._base_amount_encrypted)
    @base_amount.setter
    def base_amount(self, value: float): self._base_amount_encrypted = encrypt_float(value)

    @property
    def total_deductions(self) -> float: return decrypt_float(self._total_deductions_encrypted)
    @total_deductions.setter
    def total_deductions(self, value: float): self._total_deductions_encrypted = encrypt_float(value)

    @property
    def net_amount(self) -> float: return decrypt_float(self._net_amount_encrypted)
    @net_amount.setter
    def net_amount(self, value: float): self._net_amount_encrypted = encrypt_float(value)

class AuditLog(Base):
    __tablename__ = 'audit_logs'
    id = Column(Integer, primary_key=True, index=True)
    action = Column(String, nullable=False)
    table_name = Column(String, nullable=False)
    record_id = Column(Integer, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    details = Column(String)

# Database Engine Setup
db_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "payroll.db")
engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    Base.metadata.create_all(bind=engine)
