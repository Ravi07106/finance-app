package com.personalfinance.api.dto.auth;

import jakarta.validation.constraints.NotBlank;

public class LogoutRequest {
  @NotBlank
  public String refreshToken;
}

