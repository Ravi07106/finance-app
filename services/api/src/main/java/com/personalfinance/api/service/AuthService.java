package com.personalfinance.api.service;

import com.personalfinance.api.dto.auth.*;
import com.personalfinance.api.model.RefreshToken;
import com.personalfinance.api.model.User;
import com.personalfinance.api.repo.RefreshTokenRepository;
import com.personalfinance.api.repo.UserRepository;
import com.personalfinance.api.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Date;

@Service
public class AuthService {

  private final UserRepository userRepository;
  private final RefreshTokenRepository refreshTokenRepository;
  private final PasswordEncoder passwordEncoder;
  private final JwtService jwtService;

  public AuthService(
      UserRepository userRepository,
      RefreshTokenRepository refreshTokenRepository,
      PasswordEncoder passwordEncoder,
      JwtService jwtService
  ) {
    this.userRepository = userRepository;
    this.refreshTokenRepository = refreshTokenRepository;
    this.passwordEncoder = passwordEncoder;
    this.jwtService = jwtService;
  }

  public AuthResponse signup(SignupRequest request) {
    Instant now = Instant.now();

    User user = new User();
    user.setName(request.name);
    user.setEmail(request.email.toLowerCase());
    user.setPasswordHash(passwordEncoder.encode(request.password));
    user.setCreatedAt(now);
    user.setUpdatedAt(now);

    user = userRepository.save(user);

    return issueTokens(user.getId());
  }

  public AuthResponse login(LoginRequest request) {
    User user = userRepository.findByEmail(request.email.toLowerCase())
        .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));

    if (!passwordEncoder.matches(request.password, user.getPasswordHash())) {
      throw new IllegalArgumentException("Invalid email or password");
    }

    return issueTokens(user.getId());
  }

  public AuthResponse refresh(RefreshRequest request) {
    var claims = jwtService.validateRefreshTokenAndGetClaims(request.refreshToken);

    String userId = claims.getSubject();
    String refreshTokenId = claims.getId();
    Date expiresAtDate = claims.getExpiration();

    if (userId == null || refreshTokenId == null || expiresAtDate == null) {
      throw new IllegalArgumentException("Invalid refresh token");
    }

    Instant now = Instant.now();
    RefreshToken token = refreshTokenRepository.findById(refreshTokenId)
        .orElseThrow(() -> new IllegalArgumentException("Invalid refresh token"));

    if (!token.getUserId().equals(userId)) {
      throw new IllegalArgumentException("Invalid refresh token");
    }
    if (token.getRevokedAt() != null) {
      throw new IllegalArgumentException("Refresh token revoked");
    }
    if (token.getExpiresAt() == null || token.getExpiresAt().isBefore(now)) {
      throw new IllegalArgumentException("Refresh token expired");
    }

    // Rotate
    token.setRevokedAt(now);
    refreshTokenRepository.save(token);

    return issueTokens(userId);
  }

  public void logout(LogoutRequest request) {
    var claims = jwtService.validateRefreshTokenAndGetClaims(request.refreshToken);
    String refreshTokenId = claims.getId();
    if (refreshTokenId == null) {
      return;
    }
    refreshTokenRepository.findById(refreshTokenId).ifPresent(rt -> {
      rt.setRevokedAt(Instant.now());
      refreshTokenRepository.save(rt);
    });
  }

  private AuthResponse issueTokens(String userId) {
    User user = userRepository.findById(userId).orElseThrow();

    String newRefreshId = jwtService.newRefreshTokenId();
    String refreshToken = jwtService.generateRefreshToken(userId, newRefreshId);

    // Persist refresh token metadata so we can revoke on logout/rotation
    RefreshToken rt = new RefreshToken();
    rt.setId(newRefreshId);
    rt.setUserId(userId);
    rt.setCreatedAt(Instant.now());
    rt.setRevokedAt(null);
    // Store expiry as now + configured TTL; avoids parsing JWT expiry
    // (We rely on JWT validate for expiry too.)
    // For simplicity we set it on refresh token issue:
    // expiresAt is derived from the JWT's expiration only when the endpoint is used.
    // We'll set it by decoding once:
    Instant expiresAt = jwtService.validateRefreshTokenAndGetClaims(refreshToken).getExpiration().toInstant();
    rt.setExpiresAt(expiresAt);
    refreshTokenRepository.save(rt);

    String accessToken = jwtService.generateAccessToken(userId);
    return new AuthResponse(
        accessToken,
        refreshToken,
        new UserDto(user.getId(), user.getName(), user.getEmail())
    );
  }
}

