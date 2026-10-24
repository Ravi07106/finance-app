package com.personalfinance.api.dto.goals;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class GoalUpdateRequest {
  public String title;

  public Double targetAmount;

  public Instant deadline;
}

