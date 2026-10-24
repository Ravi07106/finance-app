package com.personalfinance.api.dto.goals;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class GoalCreateRequest {
  public String title;

  @NotNull
  @DecimalMin("0.01")
  public Double targetAmount;

  @NotNull
  public Instant deadline;
}

