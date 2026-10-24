package com.personalfinance.api.dto.transactions;

import com.personalfinance.api.model.TransactionType;

import java.time.Instant;

public class TransactionUpdateRequest {
  public TransactionType type;
  public Double amount;
  public String category;
  public Instant date;
  public String goalId;
}

