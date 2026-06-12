package com.shop.syncsystem.controller;

import com.shop.syncsystem.model.Product;
import com.shop.syncsystem.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AiController {

    @Autowired
    private AiService aiService;

    @GetMapping("/restock-predictions")
    public ResponseEntity<List<Map<String, Object>>> getRestockPredictions() {
        return ResponseEntity.ok(aiService.getRestockPredictions());
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<Product>> getRecommendations() {
        return ResponseEntity.ok(aiService.getRecommendations());
    }

    @GetMapping("/price-optimizations")
    public ResponseEntity<List<Map<String, Object>>> getPriceOptimizations() {
        return ResponseEntity.ok(aiService.getPriceOptimizations());
    }

    @GetMapping("/fraud-alerts")
    public ResponseEntity<List<Map<String, Object>>> getFraudAlerts() {
        return ResponseEntity.ok(aiService.getFraudAlerts());
    }

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(@RequestBody Map<String, String> request) {
        String message = request.getOrDefault("message", "");
        return ResponseEntity.ok(aiService.chatWithAssistant(message));
    }
}
