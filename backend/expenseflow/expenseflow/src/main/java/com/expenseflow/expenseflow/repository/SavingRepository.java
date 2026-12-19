
package com.expenseflow.expenseflow.repository;

import com.expenseflow.expenseflow.entity.Saving;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SavingRepository extends JpaRepository<Saving, Long> {

    List<Saving> findAllByUser_Id(Long userId);

    Optional<Saving> findByIdAndUser_Id(Long id, Long userId);
}
