
package com.expenseflow.expenseflow.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expenseflow.expenseflow.entity.BudgetSettlement;

public interface BudgetSettlementRepository
        extends JpaRepository<BudgetSettlement, Long> {

    List<BudgetSettlement> findBySourceAllocationId(Long allocationId);

    List<BudgetSettlement> findAllBySourceAllocation_MonthlyBudget_User_Id(
            Long userId);
}
