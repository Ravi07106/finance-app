package com.personalfinance.api.dto.goals;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;

public class ContributionRequest {
  @NotNull
  @DecimalMin("0.01")
  public Double amount;

  public Instant date;
}

