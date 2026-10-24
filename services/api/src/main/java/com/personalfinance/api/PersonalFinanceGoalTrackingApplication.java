package com.personalfinance.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class PersonalFinanceGoalTrackingApplication {

  public static void main(String[] args) {
    SpringApplication.run(PersonalFinanceGoalTrackingApplication.class, args);
  }
}

