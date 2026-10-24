package com.personalfinance.api.dto.notifications;

import jakarta.validation.constraints.NotBlank;

public class DeviceTokenRequest {
  @NotBlank
  public String expoPushToken;

  public String platform; // optional
}

