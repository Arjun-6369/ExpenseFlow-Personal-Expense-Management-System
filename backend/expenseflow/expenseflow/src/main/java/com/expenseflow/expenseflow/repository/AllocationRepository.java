
package com.expenseflow.expenseflow.repository;

import com.expenseflow.expenseflow.entity.Allocation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AllocationRepository extends JpaRepository<Allocation, Long> {

    List<Allocation> findByMonthlyBudgetId(Long monthlyBudgetId);

    List<Allocation> findAllByMonthlyBudget_User_Id(Long userId);

    Optional<Allocation> findByIdAndMonthlyBudget_User_Id(
            Long id, Long userId);

    List<Allocation> findByMonthlyBudget_IdAndMonthlyBudget_User_Id(
            Long monthlyBudgetId, Long userId);
}
