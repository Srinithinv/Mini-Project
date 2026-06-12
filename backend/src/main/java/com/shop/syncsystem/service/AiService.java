package com.shop.syncsystem.service;

import com.shop.syncsystem.model.Inventory;
import com.shop.syncsystem.model.Product;
import com.shop.syncsystem.model.Sale;
import com.shop.syncsystem.repository.InventoryRepository;
import com.shop.syncsystem.repository.ProductRepository;
import com.shop.syncsystem.repository.SaleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiService {

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private SaleRepository saleRepository;

    @Autowired
    private ProductRepository productRepository;

    // 1. Predictive Restocking (Time-Series Simulation)
    public List<Map<String, Object>> getRestockPredictions() {
        List<Inventory> inventories = inventoryRepository.findAll();
        List<Sale> sales = saleRepository.findAll();
        List<Map<String, Object>> predictions = new ArrayList<>();

        for (Inventory inv : inventories) {
            // Count total sold of this exact inventory item (same product & branch)
            long totalSold = sales.stream()
                    .filter(s -> s.getProduct().getId().equals(inv.getProduct().getId()) && 
                                 s.getBranch().getId().equals(inv.getBranch().getId()))
                    .mapToLong(Sale::getQuantity)
                    .sum();

            // Heuristic: Assume this total sold happened over the last 30 days
            double dailyDepletionRate = totalSold / 30.0;
            if (dailyDepletionRate < 0.1) dailyDepletionRate = 0.5; // Baseline minimum

            int daysUntilEmpty = (int) (inv.getQuantity() / dailyDepletionRate);

            if (daysUntilEmpty < 14) { // Only flag high risk
                Map<String, Object> insight = new HashMap<>();
                insight.put("branchName", inv.getBranch().getBranchName());
                insight.put("productName", inv.getProduct().getProductName());
                insight.put("currentStock", inv.getQuantity());
                insight.put("daysUntilEmpty", daysUntilEmpty);
                insight.put("riskLevel", daysUntilEmpty < 5 ? "CRITICAL" : "WARNING");
                predictions.add(insight);
            }
        }
        predictions.sort(Comparator.comparingInt(p -> (int) p.get("daysUntilEmpty")));
        return predictions;
    }

    // 2. Smart Recommendations (Collaborative Filtering / Category Match)
    public List<Product> getRecommendations() {
        // In a real CF, we'd analyze specific user carts. 
        // Here we simulate it by finding the top 4 highly rated accessories/flagship items
        List<Product> products = productRepository.findAll();
        return products.stream()
                .filter(p -> p.getCategory().equals("Accessories") || p.getPrice() > 100000)
                .limit(4)
                .collect(Collectors.toList());
    }

    // 3. Dynamic Price Optimization
    public List<Map<String, Object>> getPriceOptimizations() {
        List<Product> products = productRepository.findAll();
        List<Inventory> inventories = inventoryRepository.findAll();
        List<Map<String, Object>> optimizations = new ArrayList<>();

        for (Product p : products) {
            long totalGlobalStock = inventories.stream()
                    .filter(inv -> inv.getProduct().getId().equals(p.getId()))
                    .mapToLong(Inventory::getQuantity)
                    .sum();

            if (totalGlobalStock > 80) { // Overstocked
                Map<String, Object> opt = new HashMap<>();
                opt.put("productName", p.getProductName());
                opt.put("currentPrice", p.getPrice());
                opt.put("suggestedPrice", p.getPrice() * 0.90); // 10% discount
                opt.put("reason", "Overstocked (Global Stock: " + totalGlobalStock + ")");
                optimizations.add(opt);
            } else if (totalGlobalStock < 10) { // Understocked / High Demand
                Map<String, Object> opt = new HashMap<>();
                opt.put("productName", p.getProductName());
                opt.put("currentPrice", p.getPrice());
                opt.put("suggestedPrice", p.getPrice() * 1.05); // 5% markup
                opt.put("reason", "High Demand / Low Stock (Global Stock: " + totalGlobalStock + ")");
                optimizations.add(opt);
            }
        }
        return optimizations;
    }

    // 4. Anomaly & Fraud Detection
    public List<Map<String, Object>> getFraudAlerts() {
        List<Sale> sales = saleRepository.findAll();
        List<Map<String, Object>> alerts = new ArrayList<>();

        for (Sale s : sales) {
            if (s.getQuantity() > 10) { // Unusually high bulk sale
                Map<String, Object> alert = new HashMap<>();
                alert.put("transactionId", s.getId());
                alert.put("branchName", s.getBranch().getBranchName());
                alert.put("productName", s.getProduct().getProductName());
                alert.put("quantity", s.getQuantity());
                alert.put("anomalyType", "ABNORMAL_VOLUME");
                alert.put("severity", "HIGH");
                alerts.add(alert);
            }
        }
        return alerts;
    }

    // 5. NLP Shopping Assistant (Chatbot)
    public Map<String, String> chatWithAssistant(String userMessage) {
        String msg = userMessage.toLowerCase();
        Map<String, String> response = new HashMap<>();
        
        List<Product> products = productRepository.findAll();
        
        if (msg.contains("hello") || msg.contains("hi")) {
            response.put("reply", "Hello! I am your GadgetSync AI Assistant. I can help you check live inventory, find prices, or recommend products. What are you looking for?");
        } else if (msg.contains("recommend") || msg.contains("suggest")) {
            response.put("reply", "Based on current tech trends, I highly recommend checking out our Premium Accessories or the latest Flagship Mobiles in our store!");
        } else {
            // Basic NLP Keyword Matching
            Optional<Product> matchedProduct = products.stream()
                    .filter(p -> msg.contains(p.getProductName().toLowerCase().split(" ")[0]))
                    .findFirst();

            if (matchedProduct.isPresent()) {
                Product p = matchedProduct.get();
                response.put("reply", "Yes! We have the " + p.getProductName() + " available for ₹" + p.getPrice() + ". You can find it in the " + p.getCategory() + " section.");
            } else {
                response.put("reply", "I'm not completely sure about that. Try searching by the product brand (e.g., 'Apple' or 'Samsung') or ask me to recommend something!");
            }
        }
        return response;
    }
}
