package com.personalfinance.api.dto.analytics;

public class CategorySpendItem {
  public String category;
  public Double expenseAmount;

  public CategorySpendItem() {}

  public CategorySpendItem(String category, Double expenseAmount) {
    this.category = category;
    this.expenseAmount = expenseAmount;
  }
}

