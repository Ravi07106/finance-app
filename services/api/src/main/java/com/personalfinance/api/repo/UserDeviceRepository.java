package com.personalfinance.api.repo;

import com.personalfinance.api.model.UserDevice;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserDeviceRepository extends MongoRepository<UserDevice, String> {
  Optional<UserDevice> findByUserIdAndExpoPushToken(String userId, String expoPushToken);

  java.util.List<UserDevice> findByUserId(String userId);
}

