
package com.expenseflow.expenseflow.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class BudgetSettlementResponseDTO {

    private Long id;

    private Long sourceAllocationId;
    private String sourceCategory;

    private Long destinationAllocationId;
    private String destinationCategory;

    private BigDecimal amount;

    private String action;

    private LocalDate settlementDate;

    private String description;
}
