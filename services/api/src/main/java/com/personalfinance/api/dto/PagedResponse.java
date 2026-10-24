package com.personalfinance.api.dto;

import java.util.List;

public class PagedResponse<T> {
  public List<T> items;
  public long total;
  public int page;
  public int pageSize;

  public PagedResponse() {}

  public PagedResponse(List<T> items, long total, int page, int pageSize) {
    this.items = items;
    this.total = total;
    this.page = page;
    this.pageSize = pageSize;
  }
}

