package com.personalfinance.api.dto.insights;

import java.util.List;

public class InsightsResponse {
  public List<String> suggestions;

  public InsightsResponse() {}

  public InsightsResponse(List<String> suggestions) {
    this.suggestions = suggestions;
  }
}

