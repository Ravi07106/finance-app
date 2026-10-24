package com.personalfinance.api.config;

import net.javacrumbs.shedlock.core.LockProvider;
import net.javacrumbs.shedlock.provider.mongo.MongoLockProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.MongoDatabaseFactory;
import org.springframework.scheduling.annotation.EnableScheduling;

import com.mongodb.client.MongoDatabase;

@Configuration
@EnableScheduling
public class ShedLockConfig {

  @Bean
  public LockProvider lockProvider(MongoDatabaseFactory mongoDatabaseFactory) {
    // Use whatever database is configured via MONGODB_URI (spring.data.mongodb.uri)
    // instead of hardcoding a name, so the lock collection always lives
    // alongside the app's own data.
    MongoDatabase db = mongoDatabaseFactory.getMongoDatabase();
    return new MongoLockProvider(db);
  }
}

