package com.personalfinance.api.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "transactions")
@CompoundIndex(name = "user_date_idx", def = "{'userId': 1, 'date': -1}")
@CompoundIndex(name = "user_type_date_idx", def = "{'userId': 1, 'type': 1, 'date': -1}")
public class Transaction {
  @Id
  private String id;

  @Indexed
  private String userId;

  private TransactionType type;

  private Double amount; // stored as positive; semantics come from `type`

  private String category; // e.g. food, travel, shopping, savings

  private Instant date;

  // Optional link for goal-related savings contributions
  private String goalId;

  private Instant createdAt;

  public Transaction() {}

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }

  public String getUserId() { return userId; }
  public void setUserId(String userId) { this.userId = userId; }

  public TransactionType getType() { return type; }
  public void setType(TransactionType type) { this.type = type; }

  public Double getAmount() { return amount; }
  public void setAmount(Double amount) { this.amount = amount; }

  public String getCategory() { return category; }
  public void setCategory(String category) { this.category = category; }

  public Instant getDate() { return date; }
  public void setDate(Instant date) { this.date = date; }

  public String getGoalId() { return goalId; }
  public void setGoalId(String goalId) { this.goalId = goalId; }

  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}

