package com.shop.syncsystem.repository;

import com.shop.syncsystem.model.Inventory;
import com.shop.syncsystem.model.Branch;
import com.shop.syncsystem.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, Long> {
    Optional<Inventory> findByProductAndBranch(Product product, Branch branch);
    List<Inventory> findByBranchId(Long branchId);
}
