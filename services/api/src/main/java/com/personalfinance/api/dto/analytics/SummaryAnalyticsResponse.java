package com.personalfinance.api.dto.analytics;

public class SummaryAnalyticsResponse {
  public Double totalIncome;
  public Double totalExpense;
  public Double net;
  public CategorySpendItem topCategory;
  public Double savingsTotal; // total SAVINGS contributions
  public Double savingsRatePercent; // savings/income * 100
}

