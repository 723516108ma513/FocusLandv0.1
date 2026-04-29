package com.focusland.service;

import com.focusland.common.BizException;
import com.focusland.dto.Requests;
import com.focusland.dto.Responses;
import com.focusland.entity.UserProfile;
import com.focusland.repository.UserProfileRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class UserService {
    private final UserProfileRepository users;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public UserService(UserProfileRepository users) {
        this.users = users;
    }

    @Transactional
    public Responses.LoginResult register(Requests.Register req) {
        if (users.existsByUsername(req.username())) {
            throw new BizException("username already exists");
        }
        UserProfile user = new UserProfile();
        user.username = req.username();
        user.passwordHash = encoder.encode(req.password());
        user.nickname = req.nickname();
        user.lastLoginAt = LocalDateTime.now();
        users.save(user);
        return new Responses.LoginResult(user.userId, token(user.userId), user);
    }

    @Transactional
    public Responses.LoginResult login(Requests.Login req) {
        UserProfile user = users.findByUsername(req.username()).orElseThrow(() -> new BizException("invalid username or password"));
        if (!encoder.matches(req.password(), user.passwordHash)) {
            throw new BizException("invalid username or password");
        }
        user.lastLoginAt = LocalDateTime.now();
        return new Responses.LoginResult(user.userId, token(user.userId), user);
    }

    @Transactional(readOnly = true)
    public UserProfile get(Long userId) {
        return users.findById(userId).orElseThrow(() -> new BizException("user not found"));
    }

    @Transactional
    public UserProfile updatePersonality(Long userId, Requests.PersonalityTest req) {
        UserProfile user = get(userId);
        user.aiPartnerName = req.aiPartnerName();
        user.aiStrictness = req.strictness();
        user.aiRationality = req.rationality();
        user.aiTalkativeness = req.talkativeness();
        user.aiHumor = req.humor();
        return user;
    }

    @Transactional
    public UserProfile updateProfile(Long userId, Requests.UpdateProfile req) {
        UserProfile user = get(userId);
        if (req.nickname() != null && !req.nickname().isBlank()) user.nickname = req.nickname();
        if (req.avatar() != null) user.avatar = req.avatar();
        return user;
    }

    private String token(Long userId) {
        return "mvp-" + userId + "-" + UUID.randomUUID();
    }
}
