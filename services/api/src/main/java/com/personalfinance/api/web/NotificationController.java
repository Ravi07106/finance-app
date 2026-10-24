package com.personalfinance.api.web;

import com.personalfinance.api.dto.notifications.*;
import com.personalfinance.api.security.SecurityUtils;
import com.personalfinance.api.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

  private final NotificationService notificationService;

  public NotificationController(NotificationService notificationService) {
    this.notificationService = notificationService;
  }

  @PostMapping("/device-token")
  public ResponseEntity<NotificationResponse> registerDevice(
      @Valid @RequestBody DeviceTokenRequest request
  ) {
    String userId = SecurityUtils.currentUserId();
    return ResponseEntity.ok(notificationService.registerDevice(userId, request));
  }

  @PostMapping("/test")
  public ResponseEntity<NotificationResponse> test() {
    String userId = SecurityUtils.currentUserId();
    notificationService.sendTest(userId);
    return ResponseEntity.ok(new NotificationResponse(true, "Test push sent (best-effort)"));
  }
}

