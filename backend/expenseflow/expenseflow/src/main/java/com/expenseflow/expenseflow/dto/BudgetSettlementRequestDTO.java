
package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class BudgetSettlementRequestDTO {

    @NotNull
    private Long sourceAllocationId;

    private Long destinationAllocationId;

    @NotNull
    @Positive
    private BigDecimal amount;

    @NotBlank
    private String action;

    @NotNull
    private LocalDate settlementDate;

    private String description;
}
