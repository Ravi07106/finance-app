package com.personalfinance.api.dto.notifications;

public class NotificationResponse {
  public boolean ok;
  public String detail;

  public NotificationResponse() {}

  public NotificationResponse(boolean ok, String detail) {
    this.ok = ok;
    this.detail = detail;
  }
}

