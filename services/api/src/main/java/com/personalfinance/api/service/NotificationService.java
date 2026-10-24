package com.personalfinance.api.service;

import com.personalfinance.api.dto.notifications.*;
import com.personalfinance.api.model.ReminderEvent;
import com.personalfinance.api.model.UserDevice;
import com.personalfinance.api.repo.UserDeviceRepository;
import com.personalfinance.api.security.SecurityUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.*;

@Service
public class NotificationService {

  private final UserDeviceRepository userDeviceRepository;
  private final RestTemplate restTemplate;
  private final String pushApiUrl;
  private final String expoAccessToken;

  public NotificationService(
      UserDeviceRepository userDeviceRepository,
      RestTemplate restTemplate,
      @Value("${app.expo.pushApiUrl}") String pushApiUrl,
      @Value("${app.expo.accessToken:}") String expoAccessToken
  ) {
    this.userDeviceRepository = userDeviceRepository;
    this.restTemplate = restTemplate;
    this.pushApiUrl = pushApiUrl;
    this.expoAccessToken = expoAccessToken;
  }

  public NotificationResponse registerDevice(String userId, DeviceTokenRequest request) {
    String token = request.expoPushToken;

    Optional<UserDevice> existingOpt = userDeviceRepository.findByUserIdAndExpoPushToken(userId, token);
    UserDevice device;
    if (existingOpt.isPresent()) {
      device = existingOpt.get();
      device.setLastSeenAt(Instant.now());
      device.setPlatform(request.platform);
    } else {
      device = new UserDevice();
      device.setUserId(userId);
      device.setExpoPushToken(token);
      device.setPlatform(request.platform);
      device.setCreatedAt(Instant.now());
      device.setLastSeenAt(Instant.now());
    }
    userDeviceRepository.save(device);
    return new NotificationResponse(true, "Device registered");
  }

  public void sendTest(String userId) {
    List<UserDevice> devices = userDeviceRepository.findByUserId(userId);
    try {
      sendPushToDevices(devices, "Personal Finance", "Test goal reminder notification", Map.of());
    } catch (Exception ignored) {
      // Best-effort for test endpoint
    }
  }

  public void sendGoalReminderToUser(String userId, String title, String body, Map<String, String> data) {
    List<UserDevice> devices = userDeviceRepository.findByUserId(userId);
    if (devices.isEmpty()) return;
    sendPushToDevices(devices, title, body, data);
  }

  private void sendPushToDevices(List<UserDevice> devices, String title, String body, Map<String, String> data) {
    for (UserDevice device : devices) {
      Map<String, Object> payload = new HashMap<>();
      payload.put("to", device.getExpoPushToken());
      payload.put("title", title);
      payload.put("body", body);
      if (data != null && !data.isEmpty()) {
        payload.put("data", data);
      }

      HttpHeaders headers = new HttpHeaders();
      headers.setContentType(MediaType.APPLICATION_JSON);
      if (expoAccessToken != null && !expoAccessToken.isBlank()) {
        headers.set(HttpHeaders.AUTHORIZATION, "Bearer " + expoAccessToken);
      }

      HttpEntity<Map<String, Object>> entity = new HttpEntity<>(payload, headers);
      restTemplate.postForEntity(pushApiUrl, entity, String.class);
    }
  }
}

