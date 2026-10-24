package com.personalfinance.api.dto.auth;

import jakarta.validation.constraints.NotBlank;

public class RefreshRequest {
  @NotBlank
  public String refreshToken;
}

