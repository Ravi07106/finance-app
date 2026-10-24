package com.personalfinance.api.dto.goals;

import java.time.Instant;

public class GoalResponse {
  public String id;
  public String title;
  public Double targetAmount;
  public Double savedAmount;
  public Instant deadline;
  public double progressPercent;
}

