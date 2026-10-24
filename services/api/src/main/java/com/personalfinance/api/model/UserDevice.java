package com.personalfinance.api.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "user_devices")
public class UserDevice {
  @Id
  private String id;

  @Indexed
  private String userId;

  @Indexed(unique = true)
  private String expoPushToken;

  private String platform; // optional: "ios" or "android"

  private Instant createdAt;
  private Instant lastSeenAt;

  public UserDevice() {}

  public String getId() { return id; }
  public void setId(String id) { this.id = id; }

  public String getUserId() { return userId; }
  public void setUserId(String userId) { this.userId = userId; }

  public String getExpoPushToken() { return expoPushToken; }
  public void setExpoPushToken(String expoPushToken) { this.expoPushToken = expoPushToken; }

  public String getPlatform() { return platform; }
  public void setPlatform(String platform) { this.platform = platform; }

  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

  public Instant getLastSeenAt() { return lastSeenAt; }
  public void setLastSeenAt(Instant lastSeenAt) { this.lastSeenAt = lastSeenAt; }
}

