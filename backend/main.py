from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, date
import models, schemas, database

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Peso Pincher API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# --- Expenses ---

@app.get("/expenses", response_model=List[schemas.ExpenseOut])
def get_expenses(
    month: Optional[int] = None,
    year: Optional[int] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Expense)
    if month:
        query = query.filter(models.Expense.month == month)
    if year:
        query = query.filter(models.Expense.year == year)
    if category:
        query = query.filter(models.Expense.category == category)
    return query.order_by(models.Expense.date.desc()).all()

@app.post("/expenses", response_model=schemas.ExpenseOut)
def create_expense(expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    parsed_date = expense.date
    db_expense = models.Expense(
        title=expense.title,
        amount=expense.amount,
        category=expense.category,
        note=expense.note,
        date=parsed_date,
        month=parsed_date.month,
        year=parsed_date.year,
    )
    db.add(db_expense)
    db.commit()
    db.refresh(db_expense)
    return db_expense

@app.put("/expenses/{expense_id}", response_model=schemas.ExpenseOut)
def update_expense(expense_id: int, expense: schemas.ExpenseCreate, db: Session = Depends(get_db)):
    db_expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not db_expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db_expense.title = expense.title
    db_expense.amount = expense.amount
    db_expense.category = expense.category
    db_expense.note = expense.note
    db_expense.date = expense.date
    db_expense.month = expense.date.month
    db_expense.year = expense.date.year
    db.commit()
    db.refresh(db_expense)
    return db_expense

@app.delete("/expenses/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db)):
    db_expense = db.query(models.Expense).filter(models.Expense.id == expense_id).first()
    if not db_expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    db.delete(db_expense)
    db.commit()
    return {"message": "Deleted"}

# --- Budgets ---

@app.get("/budgets", response_model=List[schemas.BudgetOut])
def get_budgets(month: Optional[int] = None, year: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(models.Budget)
    if month:
        query = query.filter(models.Budget.month == month)
    if year:
        query = query.filter(models.Budget.year == year)
    return query.all()

@app.post("/budgets", response_model=schemas.BudgetOut)
def set_budget(budget: schemas.BudgetCreate, db: Session = Depends(get_db)):
    existing = db.query(models.Budget).filter(
        models.Budget.category == budget.category,
        models.Budget.month == budget.month,
        models.Budget.year == budget.year
    ).first()
    if existing:
        existing.limit = budget.limit
        db.commit()
        db.refresh(existing)
        return existing
    db_budget = models.Budget(**budget.dict())
    db.add(db_budget)
    db.commit()
    db.refresh(db_budget)
    return db_budget

# --- Summary / Analytics ---

@app.get("/summary")
def get_summary(month: int, year: int, db: Session = Depends(get_db)):
    expenses = db.query(models.Expense).filter(
        models.Expense.month == month,
        models.Expense.year == year
    ).all()

    total = sum(e.amount for e in expenses)
    by_category = {}
    for e in expenses:
        by_category[e.category] = by_category.get(e.category, 0) + e.amount

    budgets = db.query(models.Budget).filter(
        models.Budget.month == month,
        models.Budget.year == year
    ).all()
    budget_map = {b.category: b.limit for b in budgets}

    return {
        "total": total,
        "by_category": by_category,
        "budgets": budget_map,
        "month": month,
        "year": year,
    }

@app.get("/summary/yearly")
def get_yearly_summary(year: int, db: Session = Depends(get_db)):
    expenses = db.query(models.Expense).filter(models.Expense.year == year).all()
    monthly = {}
    for e in expenses:
        monthly[e.month] = monthly.get(e.month, 0) + e.amount
    return {"year": year, "monthly_totals": monthly}

@app.get("/years")
def get_available_years(db: Session = Depends(get_db)):
    results = db.query(models.Expense.year).distinct().all()
    years = sorted(set(r[0] for r in results), reverse=True)
    if not years:
        years = [datetime.now().year]
    return {"years": years}
