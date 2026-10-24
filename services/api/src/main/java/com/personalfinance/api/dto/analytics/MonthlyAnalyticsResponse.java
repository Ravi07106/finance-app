package com.personalfinance.api.dto.analytics;

import java.util.List;

public class MonthlyAnalyticsResponse {
  public String month; // YYYY-MM
  public Double totalIncome;
  public Double totalExpense;
  public Double net;
  public List<CategorySpendItem> categories;
}

