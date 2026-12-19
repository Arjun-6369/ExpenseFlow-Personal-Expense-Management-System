
package com.expenseflow.expenseflow.repository;

import com.expenseflow.expenseflow.entity.MonthlyBudget;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MonthlyBudgetRepository
        extends JpaRepository<MonthlyBudget, Long> {

    List<MonthlyBudget> findAllByUser_Id(Long userId);

    Optional<MonthlyBudget> findByIdAndUser_Id(
        Long id, Long userId
    );
    boolean existsByIdAndUser_Id(Long id, Long userId);
}
