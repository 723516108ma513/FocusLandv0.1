package com.focusland.service;

import com.focusland.common.BizException;
import com.focusland.dto.Requests;
import com.focusland.dto.Responses;
import com.focusland.entity.IslandDecoration;
import com.focusland.entity.UserProfile;
import com.focusland.enums.DecorationType;
import com.focusland.repository.IslandDecorationRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;

@Service
public class IslandService {
    private final IslandDecorationRepository decorations;
    private final UserService users;

    @Value("${focusland.island.width:20}")
    private int width;
    @Value("${focusland.island.height:20}")
    private int height;
    @Value("${focusland.island.max-trees:100}")
    private int maxTrees;

    public IslandService(IslandDecorationRepository decorations, UserService users) {
        this.decorations = decorations;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public Responses.IslandState state(Long userId) {
        UserProfile user = users.get(userId);
        return new Responses.IslandState(width, height, maxTrees, user, decorations.findByUserIdOrderByPlacedAtAsc(userId), level(user.totalFocusMinutes));
    }

    @Transactional
    public IslandDecoration place(Long userId, Requests.PlaceDecoration req) {
        validatePosition(userId, req.positionX(), req.positionY());
        if (req.type() == DecorationType.TREE && decorations.countByUserIdAndType(userId, DecorationType.TREE) >= maxTrees) {
            throw new BizException("tree capacity reached: max " + maxTrees);
        }
        Cost cost = cost(req.type(), req.name());
        UserProfile user = users.get(userId);
        if (user.islandWood < cost.wood || user.islandStone < cost.stone || user.islandCoins < cost.coins) {
            throw new BizException("not enough island resources");
        }
        user.islandWood -= cost.wood;
        user.islandStone -= cost.stone;
        user.islandCoins -= cost.coins;

        IslandDecoration decoration = new IslandDecoration();
        decoration.userId = userId;
        decoration.name = req.name();
        decoration.description = req.description();
        decoration.type = req.type();
        decoration.positionX = req.positionX();
        decoration.positionY = req.positionY();
        decoration.costWood = cost.wood;
        decoration.costStone = cost.stone;
        decoration.costCoins = cost.coins;
        return decorations.save(decoration);
    }

    @Transactional(readOnly = true)
    public List<IslandDecoration> decorations(Long userId) {
        return decorations.findByUserIdOrderByPlacedAtAsc(userId);
    }

    @Transactional
    public void remove(Long userId, Long decorationId) {
        IslandDecoration decoration = decorations.findByDecorationIdAndUserId(decorationId, userId)
                .orElseThrow(() -> new BizException("decoration not found"));
        decorations.delete(decoration);
    }

    public Map<String, Object> level(int totalFocusMinutes) {
        if (totalFocusMinutes >= 10000) return Map.of("level", 8, "name", "知识殿堂");
        if (totalFocusMinutes >= 5000) return Map.of("level", 7, "name", "美丽花园");
        if (totalFocusMinutes >= 2000) return Map.of("level", 6, "name", "活力社区");
        if (totalFocusMinutes >= 1000) return Map.of("level", 5, "name", "繁荣小镇");
        if (totalFocusMinutes >= 500) return Map.of("level", 4, "name", "绿意盎然");
        if (totalFocusMinutes >= 200) return Map.of("level", 3, "name", "小有规模");
        if (totalFocusMinutes >= 50) return Map.of("level", 2, "name", "初露生机");
        return Map.of("level", 1, "name", "荒芜之地");
    }

    private void validatePosition(Long userId, int x, int y) {
        if (x < 0 || x >= width || y < 0 || y >= height) {
            throw new BizException("position out of island bounds");
        }
        if (decorations.existsByUserIdAndPositionXAndPositionY(userId, x, y)) {
            throw new BizException("position already occupied");
        }
    }

    private Cost cost(DecorationType type, String name) {
        String key = name == null ? "" : name.toLowerCase();
        if (key.contains("oak")) return new Cost(10, 0, 0);
        if (key.contains("pine")) return new Cost(20, 0, 0);
        if (key.contains("cherry")) return new Cost(0, 0, 30);
        if (type == DecorationType.BUILDING) return new Cost(50, 30, 20);
        if (type == DecorationType.GARDEN) return new Cost(5, 0, 10);
        if (type == DecorationType.ORNAMENT) return new Cost(0, 10, 0);
        if (type == DecorationType.TREE) return new Cost(10, 0, 0);
        return new Cost(30, 30, 50);
    }

    private record Cost(int wood, int stone, int coins) {}
}
