package com.personalfinance.api.dto.auth;

public class UserDto {
  public String id;
  public String name;
  public String email;

  public UserDto() {}

  public UserDto(String id, String name, String email) {
    this.id = id;
    this.name = name;
    this.email = email;
  }
}

