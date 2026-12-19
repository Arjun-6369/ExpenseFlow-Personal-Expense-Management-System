
package com.expenseflow.expenseflow.repository;

import com.expenseflow.expenseflow.entity.Income;

import java.util.List;
import java.time.LocalDate;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface IncomeRepository extends JpaRepository<Income, Long> {

    List<Income> findAllByUser_Id(Long userId);

    Optional<Income> findByIdAndUser_Id(Long id, Long userId);

    List<Income> findByUser_IdAndDateBetween(
        Long userId,
        LocalDate startDate,
        LocalDate endDate
    );

    // Retained temporarily for existing service references.
    // Do not use this unscoped method for user-facing operations.
    List<Income> findByDateBetween(
        LocalDate startDate,
        LocalDate endDate
    );
}
