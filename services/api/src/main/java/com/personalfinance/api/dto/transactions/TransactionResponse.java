package com.personalfinance.api.dto.transactions;

import com.personalfinance.api.model.TransactionType;

import java.time.Instant;

public class TransactionResponse {
  public String id;
  public TransactionType type;
  public Double amount;
  public String category;
  public Instant date;
  public String goalId;
  public Instant createdAt;
}

