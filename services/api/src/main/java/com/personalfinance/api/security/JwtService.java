package com.personalfinance.api.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.UUID;

@Service
public class JwtService {

  private final Key accessKey;
  private final Key refreshKey;

  private final long accessTokenTtlMillis;
  private final long refreshTokenTtlMillis;
  private final String issuer;

  public JwtService(
      @Value("${app.jwt.accessSecret}") String accessSecret,
      @Value("${app.jwt.refreshSecret}") String refreshSecret,
      @Value("${app.jwt.accessTokenTtlSeconds}") long accessTokenTtlSeconds,
      @Value("${app.jwt.refreshTokenTtlSeconds}") long refreshTokenTtlSeconds,
      @Value("${app.jwt.issuer}") String issuer
  ) {
    this.accessKey = Keys.hmacShaKeyFor(accessSecret.getBytes(StandardCharsets.UTF_8));
    this.refreshKey = Keys.hmacShaKeyFor(refreshSecret.getBytes(StandardCharsets.UTF_8));
    this.accessTokenTtlMillis = accessTokenTtlSeconds * 1000L;
    this.refreshTokenTtlMillis = refreshTokenTtlSeconds * 1000L;
    this.issuer = issuer;
  }

  public String generateAccessToken(String userId) {
    Date now = new Date();
    Date expiry = new Date(now.getTime() + accessTokenTtlMillis);
    return Jwts.builder()
        .setIssuer(issuer)
        .setSubject(userId)
        .setIssuedAt(now)
        .setExpiration(expiry)
        .signWith(accessKey, SignatureAlgorithm.HS256)
        .compact();
  }

  public String generateRefreshToken(String userId, String refreshTokenId) {
    Date now = new Date();
    Date expiry = new Date(now.getTime() + refreshTokenTtlMillis);
    return Jwts.builder()
        .setIssuer(issuer)
        .setSubject(userId)
        .setId(refreshTokenId)
        .setIssuedAt(now)
        .setExpiration(expiry)
        .signWith(refreshKey, SignatureAlgorithm.HS256)
        .compact();
  }

  public Claims validateAccessTokenAndGetClaims(String jwt) {
    return Jwts.parser()
        .setSigningKey(accessKey)
        .build()
        .parseClaimsJws(jwt)
        .getBody();
  }

  public Claims validateRefreshTokenAndGetClaims(String jwt) {
    return Jwts.parser()
        .setSigningKey(refreshKey)
        .build()
        .parseClaimsJws(jwt)
        .getBody();
  }

  public String newRefreshTokenId() {
    return UUID.randomUUID().toString();
  }
}

