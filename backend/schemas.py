from pydantic import BaseModel
from datetime import date
from typing import Optional

class ExpenseCreate(BaseModel):
    title: str
    amount: float
    category: str
    note: Optional[str] = None
    date: date

class ExpenseOut(ExpenseCreate):
    id: int
    month: int
    year: int

    class Config:
        from_attributes = True

class BudgetCreate(BaseModel):
    category: str
    limit: float
    month: int
    year: int

class BudgetOut(BudgetCreate):
    id: int

    class Config:
        from_attributes = True
