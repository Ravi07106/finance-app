package com.personalfinance.api.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "goals")
@CompoundIndex(name = "user_deadline_idx", def = "{'userId': 1, 'deadline': 1}")
public class Goal {
  @Id
  private String id;

  @Indexed
  private String userId;

  private String title;

  private Double targetAmount;

  private Double savedAmount;

  private Instant deadline;

  private Instant createdAt;
  private Instant updatedAt;

  public Goal() {}

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }

  public String getUserId() { return userId; }
  public void setUserId(String userId) { this.userId = userId; }

  public String getTitle() { return title; }
  public void setTitle(String title) { this.title = title; }

  public Double getTargetAmount() { return targetAmount; }
  public void setTargetAmount(Double targetAmount) { this.targetAmount = targetAmount; }

  public Double getSavedAmount() { return savedAmount; }
  public void setSavedAmount(Double savedAmount) { this.savedAmount = savedAmount; }

  public Instant getDeadline() { return deadline; }
  public void setDeadline(Instant deadline) { this.deadline = deadline; }

  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

  public Instant getUpdatedAt() { return updatedAt; }
  public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}

