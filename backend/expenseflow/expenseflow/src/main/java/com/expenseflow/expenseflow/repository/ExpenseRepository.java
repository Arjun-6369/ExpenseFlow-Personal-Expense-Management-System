
package com.expenseflow.expenseflow.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.expenseflow.expenseflow.entity.Expense;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByAllocationId(Long allocationId);

    List<Expense> findAllByAllocation_MonthlyBudget_User_Id(Long userId);

    Optional<Expense> findByIdAndAllocation_MonthlyBudget_User_Id(
            Long id, Long userId);
}
