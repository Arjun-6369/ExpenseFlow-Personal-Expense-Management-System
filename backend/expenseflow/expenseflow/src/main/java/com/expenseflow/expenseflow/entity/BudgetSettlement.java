
package com.expenseflow.expenseflow.entity;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "budget_settlements")
@Getter
@Setter
@NoArgsConstructor
public class BudgetSettlement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "source_allocation_id", nullable = false)
    private Allocation sourceAllocation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "destination_allocation_id")
    private Allocation destinationAllocation;

    @NotNull
    @Positive
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal amount;

    @NotNull
    @Column(nullable = false)
    private String action;

    @NotNull
    @Column(nullable = false)
    private LocalDate settlementDate;

    private String description;
}
