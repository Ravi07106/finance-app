package com.personalfinance.api.dto.transactions;

import com.personalfinance.api.model.TransactionType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.Instant;

public class TransactionCreateRequest {
  @NotNull
  public TransactionType type;

  @NotNull
  @Positive
  public Double amount;

  @NotBlank
  public String category;

  public Instant date; // optional; defaults to now

  // Required when type == SAVINGS
  public String goalId;
}

