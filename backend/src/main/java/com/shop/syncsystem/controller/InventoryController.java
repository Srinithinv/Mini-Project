package com.shop.syncsystem.controller;

import com.shop.syncsystem.model.Inventory;
import com.shop.syncsystem.model.Sale;
import com.shop.syncsystem.service.InventoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/inventory")
@CrossOrigin(origins = "*")
public class InventoryController {

    @Autowired
    private InventoryService inventoryService;

    @GetMapping
    public List<Inventory> getAllInventory() {
        return inventoryService.getAllInventory();
    }

    @GetMapping("/branch/{branchId}")
    public List<Inventory> getInventoryByBranch(@PathVariable Long branchId) {
        return inventoryService.getInventoryByBranch(branchId);
    }

    @PostMapping("/add")
    public Inventory addStock(@RequestBody Map<String, Object> payload) {
        Long productId = Long.valueOf(payload.get("productId").toString());
        Long branchId = Long.valueOf(payload.get("branchId").toString());
        Integer quantity = Integer.valueOf(payload.get("quantity").toString());
        return inventoryService.addStock(productId, branchId, quantity);
    }

    @PostMapping("/sale")
    public ResponseEntity<?> processSale(@RequestBody Map<String, Object> payload) {
        try {
            Long productId = Long.valueOf(payload.get("productId").toString());
            Long branchId = Long.valueOf(payload.get("branchId").toString());
            Integer quantity = Integer.valueOf(payload.get("quantity").toString());
            Sale sale = inventoryService.processSale(productId, branchId, quantity);
            return ResponseEntity.ok(sale);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/transfer/request")
    public ResponseEntity<?> requestTransfer(@RequestBody Map<String, Object> payload) {
        try {
            Long productId = Long.valueOf(payload.get("productId").toString());
            Long fromBranchId = Long.valueOf(payload.get("fromBranchId").toString());
            Long toBranchId = Long.valueOf(payload.get("toBranchId").toString());
            Integer quantity = Integer.valueOf(payload.get("quantity").toString());
            return ResponseEntity.ok(inventoryService.createTransferRequest(productId, fromBranchId, toBranchId, quantity));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/transfer/approve/{id}")
    public ResponseEntity<?> approveTransfer(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(inventoryService.approveTransfer(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/transfer/reject/{id}")
    public ResponseEntity<?> rejectTransfer(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(inventoryService.rejectTransfer(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/transfers")
    public ResponseEntity<?> getAllTransfers() {
        return ResponseEntity.ok(inventoryService.getAllTransfers());
    }

    @GetMapping("/sales")
    public List<Sale> getAllSales() {
        return inventoryService.getAllSales();
    }
}
