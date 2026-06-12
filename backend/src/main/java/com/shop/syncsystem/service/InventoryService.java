package com.shop.syncsystem.service;

import com.shop.syncsystem.model.*;
import com.shop.syncsystem.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class InventoryService {

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private SaleRepository saleRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private BranchRepository branchRepository;

    @Autowired
    private StockTransferRepository stockTransferRepository;

    public List<Inventory> getAllInventory() {
        return inventoryRepository.findAll();
    }

    public List<Inventory> getInventoryByBranch(Long branchId) {
        return inventoryRepository.findByBranchId(branchId);
    }

    @Transactional
    public Inventory addStock(Long productId, Long branchId, Integer quantity) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        Branch branch = branchRepository.findById(branchId)
                .orElseThrow(() -> new RuntimeException("Branch not found"));

        Optional<Inventory> existing = inventoryRepository.findByProductAndBranch(product, branch);
        
        if (existing.isPresent()) {
            Inventory inv = existing.get();
            inv.setQuantity(inv.getQuantity() + quantity);
            return inventoryRepository.save(inv);
        } else {
            Inventory inv = new Inventory(null, product, branch, quantity);
            return inventoryRepository.save(inv);
        }
    }

    @Transactional
    public Sale processSale(Long productId, Long branchId, Integer quantity) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        Branch branch = branchRepository.findById(branchId)
                .orElseThrow(() -> new RuntimeException("Branch not found"));

        Inventory inv = inventoryRepository.findByProductAndBranch(product, branch)
                .orElseThrow(() -> new RuntimeException("No stock found for this product at this branch"));

        if (inv.getQuantity() < quantity) {
            throw new RuntimeException("Insufficient stock! Available: " + inv.getQuantity());
        }

        // Reduce stock
        inv.setQuantity(inv.getQuantity() - quantity);
        inventoryRepository.save(inv);

        // Record sale
        Sale sale = new Sale(null, product, branch, quantity, product.getPrice() * quantity, null);
        return saleRepository.save(sale);
    }

    @Transactional
    public StockTransfer createTransferRequest(Long productId, Long fromBranchId, Long toBranchId, Integer quantity) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        Branch fromBranch = branchRepository.findById(fromBranchId)
                .orElseThrow(() -> new RuntimeException("Source branch not found"));
        
        Branch toBranch = branchRepository.findById(toBranchId)
                .orElseThrow(() -> new RuntimeException("Destination branch not found"));

        // Just create a request, DO NOT deduct stock yet
        StockTransfer transfer = new StockTransfer(null, product, fromBranch, toBranch, quantity, "PENDING", null);
        return stockTransferRepository.save(transfer);
    }

    public StockTransfer approveTransfer(Long transferId) {
        StockTransfer transfer = stockTransferRepository.findById(transferId)
                .orElseThrow(() -> new RuntimeException("Transfer not found"));
        
        if (!"PENDING".equals(transfer.getStatus())) {
            throw new RuntimeException("Transfer is not in PENDING status");
        }

        // Deduct from source
        Inventory sourceInv = inventoryRepository.findByProductAndBranch(transfer.getProduct(), transfer.getFromBranch())
                .orElseThrow(() -> new RuntimeException("Source stock not found"));
        
        if (sourceInv.getQuantity() < transfer.getQuantity()) {
            throw new RuntimeException("Insufficient source stock");
        }
        
        sourceInv.setQuantity(sourceInv.getQuantity() - transfer.getQuantity());
        inventoryRepository.save(sourceInv);

        // Add to destination
        Optional<Inventory> destInvOpt = inventoryRepository.findByProductAndBranch(transfer.getProduct(), transfer.getToBranch());
        if (destInvOpt.isPresent()) {
            Inventory destInv = destInvOpt.get();
            destInv.setQuantity(destInv.getQuantity() + transfer.getQuantity());
            inventoryRepository.save(destInv);
        } else {
            Inventory destInv = new Inventory(null, transfer.getProduct(), transfer.getToBranch(), transfer.getQuantity());
            inventoryRepository.save(destInv);
        }

        transfer.setStatus("APPROVED");
        return stockTransferRepository.save(transfer);
    }

    public StockTransfer rejectTransfer(Long transferId) {
        StockTransfer transfer = stockTransferRepository.findById(transferId)
                .orElseThrow(() -> new RuntimeException("Transfer not found"));
        
        if (!"PENDING".equals(transfer.getStatus())) {
            throw new RuntimeException("Transfer is not in PENDING status");
        }

        transfer.setStatus("REJECTED");
        return stockTransferRepository.save(transfer);
    }

    public List<StockTransfer> getAllTransfers() {
        return stockTransferRepository.findAll();
    }

    public List<Sale> getAllSales() {
        return saleRepository.findAll();
    }
}
